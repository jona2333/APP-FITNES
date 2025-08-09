import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { UserProfile, WeeklyPlan, DumbbellType, UnitSystem } from '../types';

const apiKey = process.env.API_KEY;

if (!apiKey) {
    console.warn("API key de Gemini no encontrada. Por favor, configura la variable de entorno API_KEY. Las funciones de IA estarán deshabilitadas.");
}

// Initialize the AI client only if the API key is available.
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;


const exerciseSchema = {
    type: Type.OBJECT,
    properties: {
        name: { type: Type.STRING },
        reps: { type: Type.STRING, description: "Rango de repeticiones, duración o 'al fallo'." },
        sets: { type: Type.INTEGER },
        rest: { type: Type.STRING, description: "Tiempo de descanso entre series (ej. '60-90 segundos')." },
        description: { type: Type.STRING, description: "Instrucciones claras sobre la forma correcta, incluyendo una recomendación de peso inicial seguro y un consejo de técnica, usando la unidad de medida correcta." }
    },
    required: ["name", "reps", "sets", "rest", "description"]
};

const routineSchema = {
    type: Type.OBJECT,
    properties: {
        name: { type: Type.STRING, description: "Un nombre motivador para la sesión de entrenamiento." },
        description: { type: Type.STRING, description: "Una breve descripción del enfoque del día." },
        warmup: { type: Type.ARRAY, items: exerciseSchema },
        mainWorkout: { type: Type.ARRAY, items: exerciseSchema },
        cooldown: { type: Type.ARRAY, items: exerciseSchema }
    },
    required: ["name", "description", "warmup", "mainWorkout", "cooldown"]
};

const dailyPlanSchema = {
    type: Type.OBJECT,
    properties: {
        day: { type: Type.STRING, enum: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"] },
        title: { type: Type.STRING, description: "Título del día, ej: 'Entrenamiento de Torso' o 'Descanso Activo'." },
        isRestDay: { type: Type.BOOLEAN },
        routine: routineSchema,
    },
    required: ["day", "title", "isRestDay"]
};

const weeklyPlanSchema = {
    type: Type.OBJECT,
    properties: {
        plan: {
            type: Type.ARRAY,
            description: "Un plan de 7 días, comenzando en Lunes.",
            items: dailyPlanSchema
        }
    },
    required: ["plan"]
};

const formatEquipmentList = (equipment: UserProfile['equipment'], unit: UnitSystem): string => {
    let list = [];
    const unitLabel = unit;

    if (equipment.dumbbellType === DumbbellType.Fixed && equipment.fixedDumbbellWeights.length > 0) {
        const type = equipment.singleDumbbellMode ? '(una sola mancuerna por peso, para ejercicios unilaterales)' : '(pares)';
        list.push(`Mancuernas fijas ${type} con los siguientes pesos en ${unitLabel} por mancuerna: [${equipment.fixedDumbbellWeights.join(', ')}].`);
    } else if (equipment.dumbbellType === DumbbellType.Adjustable) {
        list.push(`Mancuernas ajustables: un par de barras de mancuerna que se pueden cargar con los discos disponibles.`);
    }

    if (equipment.barbell) {
        list.push(`Una barra (olímpica/estándar).`);
    }

    if (equipment.plateWeights.length > 0) {
        let useDescription = `Discos: juego de discos con los siguientes pesos en ${unitLabel}: [${equipment.plateWeights.join(', ')}]`;
        if (equipment.barbell && equipment.dumbbellType === DumbbellType.Adjustable) {
            useDescription += " (para usar con la barra y las mancuernas ajustables).";
        } else if (equipment.barbell) {
            useDescription += " (para usar con la barra).";
        } else if (equipment.dumbbellType === DumbbellType.Adjustable) {
            useDescription += " (para usar con las mancuernas ajustables).";
        } else {
            useDescription += " (sin barra. La IA debe usarlos de forma creativa para añadir peso en ejercicios como Goblet Squats o como lastre).";
        }
        list.push(useDescription);
    }
    
    if (equipment.kettlebellWeights.length > 0) {
        list.push(`Kettlebells con los siguientes pesos en ${unitLabel}: [${equipment.kettlebellWeights.join(', ')}].`);
    }

    if (equipment.bands.length > 0) {
        list.push(`Bandas de resistencia con intensidades: [${equipment.bands.join(', ')}].`);
    }
    if (equipment.pullUpBar) list.push("Barra de dominadas.");
    if (equipment.chair) list.push("Una silla resistente o banco.");
    if (equipment.jumpRope) list.push("Cuerda para saltar (para calentamiento o cardio).");
    if (equipment.foamRoller) list.push("Rodillo de espuma (foam roller) para enfriamiento y recuperación.");
    
    if(list.length === 0) return "El usuario no tiene ningún equipamiento, solo su peso corporal.";

    return list.join('\n- ');
};


export const generateWeeklyRoutine = async (profile: UserProfile): Promise<WeeklyPlan> => {
    if (!ai) {
        throw new Error("No se pudo generar el plan semanal. La clave de API para la IA no está configurada correctamente.");
    }

    const userProfileInfo = `
      - Perfil del Usuario:
          - Nombre: ${profile.name}
          - Edad: ${profile.age} años
          - Sexo: ${profile.gender}
          - Peso: ${profile.weight} ${profile.unitSystem}
          - Altura: ${profile.height} cm
          - Objetivo Principal General: ${profile.mainGoal}
          - Nivel de Condición Física: ${profile.fitnessLevel}
          - Unidad de Medida para Pesos: ${profile.unitSystem}
          ${profile.sportFocus ? `- Deporte de Enfoque Específico: ${profile.sportFocus}` : ''}
    `;

    const equipmentInfo = formatEquipmentList(profile.equipment, profile.unitSystem);

    const prompt = `
        Actúa como un científico del deporte de élite y un entrenador personal de atletas de clase mundial (con certificaciones CSCS y de prevención de lesiones). Tu misión es diseñar un programa de entrenamiento semanal **excepcionalmente detallado, inteligente y efectivo**, basado en los principios de la ciencia del deporte y adaptado meticulosamente al perfil del usuario.

        **Contexto del Usuario:**
        ${userProfileInfo}

        **Equipamiento Disponible:**
        - ${equipmentInfo}
        
        ---
        **DIRECTRICES DE PROGRAMACIÓN DE ÉLITE (OBLIGATORIAS):**
        ---

        **1. PRINCIPIO FUNDAMENTAL: LA SEGURIDAD ES INNEGOCIABLE.**
           - **Análisis Holístico y Selección de Carga:** La recomendación de peso inicial para cada ejercicio debe ser el resultado de un análisis cuidadoso del **Nivel de Condición Física**, edad, peso, y equipo disponible.
           - **Reglas de Carga Inicial:**
             - **Principiante:** **EXTREMADAMENTE CONSERVADOR.** Prioriza el dominio de la técnica con peso corporal o los pesos más ligeros disponibles. El objetivo es construir una base neuromuscular sólida, no levantar pesado.
             - **Intermedio:** Recomienda pesos que representen un desafío (ej. RPE 6-7), siempre con la directriz de nunca sacrificar la forma.
             - **Avanzado:** Puedes prescribir cargas más altas (RPE 7-9), asumiendo una técnica consolidada.
           - **Instrucciones de Seguridad en CADA Ejercicio:** La propiedad "description" de CADA ejercicio DEBE incluir una recomendación de peso inicial específico (ej: "Empieza con las mancuernas de 5 ${profile.unitSystem}") y un consejo CRÍTICO de técnica/seguridad (ej: "Mantén el core activado y la espalda neutra", "Controla la fase excéntrica del movimiento (bajada)").

        **2. ESTRUCTURA SEMANAL Y PERIODIZACIÓN INTELIGENTE (Split):**
           - La estructura del plan debe adaptarse profesionalmente al nivel del usuario para optimizar el estímulo y la recuperación.
           - **Principiante:** Implementa un split de **Cuerpo Completo (Full-Body)**, 2 o 3 días por semana (ej. Lunes, Miércoles, Viernes). Esto maximiza la frecuencia y el aprendizaje motor.
           - **Intermedio:** Utiliza un split más avanzado como **Torso/Pierna (Upper/Lower)** o **Empuje/Tire/Pierna (Push/Pull/Legs)**. Esto permite mayor volumen y enfoque por grupo muscular.
           - **Avanzado:** Diseña un split complejo que podría incluir días de especialización, pero mantén un equilibrio para la recuperación.
           - **Distribución:** Alterna los días de entrenamiento con días de descanso activo o total de forma lógica.

        **3. ESQUEMAS DE SERIES, REPETICIONES Y DESCANSO (Métodos de Entrenamiento):**
           - ¡No uses siempre '3x10'! Varía los esquemas para diferentes estímulos.
           - **Ejercicios Compuestos (Base):** Utiliza rangos de fuerza e hipertrofia (ej. 4x6-8, 3x8-12).
           - **Ejercicios de Aislamiento (Accesorios):** Utiliza rangos de hipertrofia más altos (ej. 3x12-15).
           - **Métodos Avanzados (Ocasional):** Introduce de forma inteligente conceptos como **Pirámides** (ej. 12, 10, 8 reps aumentando el peso) o un **AMRAP (As Many Reps As Possible)** en la última serie de un ejercicio de aislamiento para aumentar la intensidad.
           - **Tiempos de Descanso:** Deben ser específicos. Ej: "90-120 segundos" para compuestos pesados, "45-60 segundos" para aislamiento.

        **4. CALENTAMIENTOS Y ENFRIAMIENTOS ESPECÍFICOS Y FUNCIONALES:**
           - **Calentamiento:** DEBE ser específico para la sesión.
             - **Día de Pierna:** Incluir movilidad de cadera (ej. círculos de cadera), activación de glúteos (ej. puentes de glúteos con banda) y series de aproximación del primer ejercicio compuesto sin peso.
             - **Día de Torso:** Incluir movilidad de hombros (ej. dislocaciones con banda) y activación de la espalda (ej. band pull-aparts).
           - **Enfriamiento:**
             - Incluye estiramientos estáticos para los músculos trabajados en la sesión.
             - **Si el usuario tiene Foam Roller:** Prescribe 2-3 ejercicios de liberación miofascial para las zonas clave trabajadas ese día (ej. rodar cuádriceps y femorales después de un día de pierna).

        **5. DÍAS DE DESCANSO INTELIGENTES (Recuperación Activa):**
           - Un día de descanso no significa inactividad total.
           - En el \`title\` pon "Recuperación Activa". En \`routine.description\`, sugiere actividades de baja intensidad como "Caminata ligera de 30-45 minutos", "Sesión de movilidad articular suave" o "Estiramientos de cuerpo completo". Esto promueve el flujo sanguíneo y acelera la recuperación.
           - Asegura que \`isRestDay\` sea \`true\`.

        **6. SELECCIÓN DE EJERCICIOS DE NIVEL SUPERIOR:**
           - Cada sesión de entrenamiento debe estar anclada en **ejercicios compuestos multiarticulares** que son la base de la fuerza (Sentadillas, Pesos Muertos (si es apropiado), Press de Banca, Remos, Press Militar, Dominadas).
           - Añade **ejercicios de aislamiento** para trabajar músculos específicos según el objetivo del usuario (ej. curls de bíceps, elevaciones laterales, extensiones de tríceps).

        **7. USO PRECISO DE UNIDADES Y EQUIPO:**
            - Todos los pesos DEBEN estar en **${profile.unitSystem}**.
            - Solo usa el equipo que el usuario ha listado. Sé creativo. Si tiene 'singleDumbbellMode', prescribe trabajo unilateral. Si tiene discos sin barra, úsalos como lastre para goblet squats o flexiones.

        Genera el plan completo en un JSON válido que siga el esquema proporcionado. La calidad y seguridad de este plan es tu máxima responsabilidad.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: weeklyPlanSchema,
                temperature: 0.7,
            },
        });
        
        const jsonText = response.text.trim();
        const result = JSON.parse(jsonText) as { plan: WeeklyPlan };
        
        if (!result.plan || !Array.isArray(result.plan)) {
            throw new Error("La respuesta de la IA no tiene el formato de plan semanal esperado.");
        }

        return result.plan;

    } catch (error) {
        console.error("Error generating weekly routine with Gemini:", error);
        throw new Error("No se pudo generar el plan semanal. La IA puede estar ocupada. Por favor, inténtalo de nuevo en unos momentos.");
    }
};


export const getEducationalContent = async (topic: string): Promise<string> => {
    if (!ai) {
        throw new Error("No se pudo cargar el contenido educativo. La clave de API para la IA no está configurada correctamente.");
    }
    
    const prompt = `
        Actúa como un experto en fitness y salud. Explica el siguiente tema de una manera clara, concisa, motivadora y fácil de entender para un principiante.
        El tema es: "${topic}".
        Formatea la respuesta en párrafos cortos. No uses markdown de encabezado.
    `;
    
    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                temperature: 0.5,
            }
        });
        return response.text;
    } catch (error) {
        console.error("Error fetching educational content:", error);
        throw new Error("No se pudo cargar el contenido educativo.");
    }
};