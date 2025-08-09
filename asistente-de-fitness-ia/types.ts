export interface Exercise {
  name: string;
  reps: string;
  sets: number;
  rest: string;
  description: string;
}

export interface Routine {
  name:string;
  description: string;
  warmup: Exercise[];
  mainWorkout: Exercise[];
  cooldown: Exercise[];
}

export interface DailyPlan {
    day: "Lunes" | "Martes" | "Miércoles" | "Jueves" | "Viernes" | "Sábado" | "Domingo";
    title: string;
    isRestDay: boolean;
    routine?: Routine;
}

export type WeeklyPlan = DailyPlan[];

export interface ProgressEntry {
  date: string; // ISO string
  weight?: number;
  waist?: number;
  photoUrl?: string; // For simplicity, we'll use a placeholder URL
}

export enum DumbbellType {
    None = "No tengo mancuernas",
    Fixed = "Fijas (peso único)",
    Adjustable = "Ajustables (con discos)",
}

export enum UnitSystem {
    KG = "kg",
    LBS = "lbs",
}

export interface UserEquipment {
    dumbbellType: DumbbellType;
    singleDumbbellMode: boolean; // For 'Fixed' type: true if user only has ONE of each weight, not a pair
    fixedDumbbellWeights: number[]; // For 'Fixed' type
    barbell: boolean;
    plateWeights: number[]; // For barbell, adjustable dumbbells, or standalone use
    kettlebellWeights: number[];
    bands: BandResistance[];
    pullUpBar: boolean;
    chair: boolean;
    jumpRope: boolean;
    foamRoller: boolean;
}

export interface UserProfile {
    name: string;
    gender: Gender;
    age: number;
    weight: number;
    height: number;
    mainGoal: ProfileGoal;
    fitnessLevel: FitnessLevel;
    unitSystem: UnitSystem;
    sportFocus?: string;
    equipment: UserEquipment;
}

export enum Gender {
    Female = "Femenino",
    Male = "Masculino",
    Other = "Otro",
}

export enum ProfileGoal {
    Aesthetics = "Estética (verse y sentirse bien)",
    Performance = "Rendimiento Deportivo",
    Health = "Salud y Bienestar General",
}

export enum FitnessLevel {
  Beginner = "Principiante",
  Intermediate = "Intermedio",
  Advanced = "Avanzado",
}

export enum Goal {
  BuildMuscle = "Ganar Músculo",
  LoseFat = "Perder Grasa",
  ImproveStamina = "Mejorar Resistencia",
  GeneralHealth = "Salud General",
}

export enum FocusArea {
    FullBody = "Cuerpo Completo",
    UpperBody = "Torso",
    LowerBody = "Piernas y Glúteos",
    Core = "Abdomen",
}

export enum BandResistance {
    Light = "Ligera",
    Medium = "Media",
    Heavy = "Fuerte",
}