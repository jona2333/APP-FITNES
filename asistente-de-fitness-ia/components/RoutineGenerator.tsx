import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { WeeklyPlan, UserProfile, UserEquipment, DumbbellType } from '../types';
import { generateWeeklyRoutine } from '../services/geminiService';
import Card from './common/Card';
import Button from './common/Button';
import Spinner from './common/Spinner';
import Icon from './common/Icon';

interface WeeklyRoutineGeneratorProps {
  profile: UserProfile | null;
  onWeeklyPlanGenerated: (plan: WeeklyPlan) => void;
}

const getEquipmentSummary = (equipment: UserEquipment): string => {
    if (!equipment) return 'Peso corporal';
    const parts = [];
    if (equipment.dumbbellType === DumbbellType.Fixed && equipment.fixedDumbbellWeights.length > 0) {
        parts.push(`Mancuernas Fijas (${equipment.fixedDumbbellWeights.join(', ')}kg)`);
    } else if (equipment.dumbbellType === DumbbellType.Adjustable) {
        parts.push('Mancuernas Ajustables');
    }
    if (equipment.barbell) {
        parts.push('Barra');
    }
    if (equipment.plateWeights.length > 0 && (equipment.barbell || equipment.dumbbellType === DumbbellType.Adjustable)) {
        parts.push('Discos');
    }
    if (equipment.bands.length > 0) {
        parts.push('Bandas');
    }
    if (equipment.pullUpBar) {
        parts.push('Barra Dominadas');
    }
     if (equipment.chair) {
        parts.push('Silla/Banco');
    }
    if (parts.length === 0) {
        return 'Peso corporal';
    }
    return parts.join(', ');
}


const WeeklyRoutineGenerator: React.FC<WeeklyRoutineGeneratorProps> = ({ profile, onWeeklyPlanGenerated }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();

    const handleSubmit = async () => {
        if (!profile) {
            setError("Por favor, completa tu perfil antes de generar una rutina.");
            navigate('/profile');
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            const newPlan = await generateWeeklyRoutine(profile);
            onWeeklyPlanGenerated(newPlan);
            navigate('/weekly-plan', { state: { plan: newPlan } });
        } catch (err: any) {
            setError(err.message || 'Ocurrió un error inesperado.');
        } finally {
            setIsLoading(false);
        }
    };
    
    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center">
                <Spinner text="Tu entrenador IA está diseñando tu plan semanal..." />
                <p className="mt-4 text-gray-400 max-w-md">Esto puede tardar hasta un minuto. Estamos creando un plan completo y personalizado solo para ti. ¡Gracias por tu paciencia!</p>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto text-center">
            <Icon name="brain" className="h-20 w-20 text-cyan-400 mx-auto" />
            <h1 className="text-4xl font-extrabold text-white mt-4">Tu Plan Semanal Personalizado</h1>
            <p className="text-gray-300 mt-4 mb-8 text-lg">
                Deja que nuestra IA analice tu perfil, objetivos y el equipamiento que tienes en casa para construir el plan de entrenamiento perfecto para tu semana.
            </p>

            <Card className="text-left">
                <div className="space-y-6">
                    <div>
                        <h3 className="text-xl font-bold text-white">¿Cómo funciona?</h3>
                        <p className="text-gray-400 mt-2">
                            Al hacer clic en el botón, la IA considerará tu <span className="text-cyan-400 font-semibold">edad, peso, objetivos, nivel y equipamiento</span> para generar un plan de 7 días. Este plan alternará los entrenamientos y el descanso para maximizar tus resultados y prevenir lesiones.
                        </p>
                    </div>

                     {profile && (
                        <Card className="bg-gray-900/50">
                            <h4 className="font-bold text-lg text-white mb-2">Resumen de tu Perfil</h4>
                            <ul className="text-gray-300 text-sm space-y-1">
                                <li><strong>Objetivo:</strong> {profile.mainGoal}</li>
                                <li><strong>Nivel:</strong> {profile.fitnessLevel}</li>
                                <li><strong>Equipamiento:</strong> {getEquipmentSummary(profile.equipment)}</li>
                            </ul>
                             <button onClick={() => navigate('/profile')} className="text-cyan-400 hover:text-cyan-300 text-sm mt-3">Editar perfil &rarr;</button>
                        </Card>
                    )}
                    
                    {error && <p className="text-red-400 text-center bg-red-900/50 p-3 rounded-lg">{error}</p>}

                    <div className="pt-4">
                        <Button onClick={handleSubmit} className="w-full text-lg" isLoading={isLoading}>
                            {isLoading ? 'Generando Plan...' : 'Crear Mi Plan Semanal'}
                        </Button>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default WeeklyRoutineGenerator;