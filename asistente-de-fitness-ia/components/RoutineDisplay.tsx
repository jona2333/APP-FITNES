import React, { useState } from 'react';
import { useLocation, Navigate, useNavigate } from 'react-router-dom';
import { WeeklyPlan, Exercise, DailyPlan } from '../types';
import Card from './common/Card';
import Icon from './common/Icon';
import Button from './common/Button';

const ExerciseItem: React.FC<{ exercise: Exercise }> = ({ exercise }) => {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <div className="border-b border-gray-700 last:border-b-0">
            <button onClick={() => setIsOpen(!isOpen)} className="w-full text-left p-4 hover:bg-gray-700/50 transition-colors duration-200">
                <div className="flex justify-between items-center">
                    <div>
                        <h4 className="font-bold text-lg text-cyan-400">{exercise.name}</h4>
                        <p className="text-sm text-gray-300">{exercise.sets} series x {exercise.reps} - Descanso: {exercise.rest}</p>
                    </div>
                    <svg className={`w-6 h-6 text-gray-400 transform transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                </div>
            </button>
            {isOpen && (
                <div className="p-4 bg-gray-800">
                    <p className="text-gray-300 prose prose-invert">{exercise.description}</p>
                </div>
            )}
        </div>
    );
};

const RoutineSection: React.FC<{ title: string; exercises: Exercise[] }> = ({ title, exercises }) => {
    if(!exercises || exercises.length === 0) return null;
    return (
        <div>
            <h3 className="text-xl font-bold mb-3 text-white border-b-2 border-cyan-500 pb-2">{title}</h3>
            <div className="space-y-1">
                {exercises.map((ex, index) => <ExerciseItem key={`${ex.name}-${index}`} exercise={ex} />)}
            </div>
        </div>
    );
}

const DailyPlanCard: React.FC<{ dailyPlan: DailyPlan }> = ({ dailyPlan }) => {
    const [isExpanded, setIsExpanded] = useState(false);

    return (
        <Card className={`transition-all duration-300 ${dailyPlan.isRestDay ? 'bg-gray-800/70' : ''}`}>
             <div className="flex justify-between items-center cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
                <div>
                    <span className={`text-sm font-bold ${dailyPlan.isRestDay ? 'text-gray-400' : 'text-cyan-400'}`}>{dailyPlan.day}</span>
                    <h2 className="text-xl md:text-2xl font-bold text-white">{dailyPlan.title}</h2>
                </div>
                 <button className="p-2 rounded-full hover:bg-gray-700">
                    <Icon name={isExpanded ? 'plus' : 'arrow-right'} className={`w-6 h-6 text-gray-300 transform transition-transform ${isExpanded ? 'rotate-45' : ''}`} />
                 </button>
            </div>
            
            {isExpanded && (
                <div className="mt-6 space-y-6">
                    {dailyPlan.isRestDay ? (
                        <p className="text-gray-300">{dailyPlan.routine?.description || 'Tómate un descanso. Tu cuerpo te lo agradecerá.'}</p>
                    ) : (
                        dailyPlan.routine && (
                            <>
                                <p className="text-gray-300 pb-4 border-b border-gray-700">{dailyPlan.routine.description}</p>
                                <RoutineSection title="Calentamiento" exercises={dailyPlan.routine.warmup} />
                                <RoutineSection title="Entrenamiento Principal" exercises={dailyPlan.routine.mainWorkout} />
                                <RoutineSection title="Enfriamiento" exercises={dailyPlan.routine.cooldown} />
                            </>
                        )
                    )}
                </div>
            )}
        </Card>
    )
}


const WeeklyPlanDisplay: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const plan = location.state?.plan as WeeklyPlan;

    if (!plan) {
        // This can happen if the user refreshes the page. 
        // A better implementation might use a global state or retrieve from local storage here.
        // For now, we navigate them to generate a new one.
        return <Navigate to="/new-weekly-plan" />;
    }

    return (
        <div className="space-y-8">
            <header className="text-center">
                <h1 className="text-4xl font-extrabold text-white tracking-tight">Tu Plan de Entrenamiento Semanal</h1>
                <p className="text-lg text-gray-400 mt-2 max-w-3xl mx-auto">Sigue este plan día a día para alcanzar tus objetivos. ¡La constancia es la clave!</p>
            </header>
            
            <div className="space-y-4">
                {plan.map((dailyPlan) => (
                   <DailyPlanCard key={dailyPlan.day} dailyPlan={dailyPlan} />
                ))}
            </div>

            <div className="text-center mt-8">
                <Button variant="secondary" onClick={() => navigate('/new-weekly-plan')}>
                    <Icon name="plus" className="w-5 h-5 mr-2"/>
                    Generar un Nuevo Plan
                </Button>
            </div>
        </div>
    );
};

export default WeeklyPlanDisplay;