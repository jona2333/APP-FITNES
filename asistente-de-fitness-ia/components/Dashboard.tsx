import React from 'react';
import { useNavigate } from 'react-router-dom';
import Card from './common/Card';
import Button from './common/Button';
import Icon from './common/Icon';
import { WeeklyPlan, UserProfile } from '../types';

interface DashboardProps {
    weeklyPlan: WeeklyPlan | null;
    profile: UserProfile | null;
}

const Dashboard: React.FC<DashboardProps> = ({ weeklyPlan, profile }) => {
    const navigate = useNavigate();

    const today = new Date().toLocaleString('es-ES', { weekday: 'long' });
    const todayTitle = weeklyPlan?.find(day => day.day.toLowerCase() === today.toLowerCase())?.title || "Día de Descanso";

    return (
        <div className="space-y-8">
            <header>
                <h1 className="text-4xl font-extrabold text-white tracking-tight">Bienvenido de nuevo{profile ? `, ${profile.name}` : ''}</h1>
                <p className="text-lg text-gray-400 mt-2">Listo para superar tus límites hoy? El plan de hoy es: <span className="font-bold text-cyan-400">{todayTitle}</span></p>
            </header>

            {weeklyPlan ? (
                <Card>
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                        <div>
                            <h2 className="text-2xl font-bold text-white">Tu Plan de la Semana está Activo</h2>
                            <p className="text-gray-300 mt-1">Sigue tu plan para conseguir los mejores resultados.</p>
                        </div>
                        <Button onClick={() => navigate('/weekly-plan', { state: { plan: weeklyPlan } })}>
                            <Icon name="arrow-right" className="w-5 h-5 mr-2" />
                            Ver mi Plan Completo
                        </Button>
                    </div>
                     <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-7 gap-2 text-center">
                        {weeklyPlan.map(day => (
                            <div key={day.day} className={`p-2 rounded-lg ${day.isRestDay ? 'bg-gray-700' : 'bg-cyan-900/50'}`}>
                                <p className="font-bold text-sm text-white">{day.day}</p>
                                <p className="text-xs text-gray-300 truncate">{day.title}</p>
                            </div>
                        ))}
                    </div>
                </Card>
            ) : (
                <Card className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                        <div>
                            <h2 className="text-2xl font-bold">Crea tu Primer Plan Semanal</h2>
                            <p className="mt-1 opacity-90">Usa la IA para diseñar una semana de entrenamientos a tu medida.</p>
                        </div>
                        <Button variant="secondary" className="bg-white/20 hover:bg-white/30 text-white w-full md:w-auto" onClick={() => navigate('/new-weekly-plan')}>
                            <Icon name="plus" className="w-5 h-5 mr-2" />
                            Generar Plan Semanal
                        </Button>
                    </div>
                </Card>
            )}

             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="flex items-center p-4 border-l-4 border-cyan-500">
                    <Icon name="chart" className="w-8 h-8 text-cyan-400"/>
                    <div className="ml-4">
                        <p className="text-sm text-gray-400">Tu Progreso</p>
                        <p className="text-lg font-bold text-white hover:underline cursor-pointer" onClick={() => navigate('/progress')}>Ver Gráficos</p>
                    </div>
                </Card>
                <Card className="flex items-center p-4 border-l-4 border-orange-500">
                    <Icon name="book" className="w-8 h-8 text-orange-400"/>
                    <div className="ml-4">
                        <p className="text-sm text-gray-400">Aprender</p>
                        <p className="text-lg font-bold text-white hover:underline cursor-pointer" onClick={() => navigate('/learn')}>Explorar Temas</p>
                    </div>
                </Card>
                <Card className="flex items-center p-4 border-l-4 border-rose-500">
                    <Icon name="user" className="w-8 h-8 text-rose-400"/>
                    <div className="ml-4">
                        <p className="text-sm text-gray-400">Tu Perfil</p>
                        <p className="text-lg font-bold text-white hover:underline cursor-pointer" onClick={() => navigate('/profile')}>Editar Datos</p>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default Dashboard;