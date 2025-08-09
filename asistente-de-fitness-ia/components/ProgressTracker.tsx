
import React, { useState } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { ProgressEntry, UserProfile, UnitSystem } from '../types';
import useLocalStorage from '../hooks/useLocalStorage';
import Card from './common/Card';
import Button from './common/Button';

interface ProgressTrackerProps {
    profile: UserProfile | null;
}

const ProgressTracker: React.FC<ProgressTrackerProps> = ({ profile }) => {
    const [progress, setProgress] = useLocalStorage<ProgressEntry[]>('fitness-progress', []);
    const [weight, setWeight] = useState('');
    const [waist, setWaist] = useState('');
    
    const unit = profile?.unitSystem || UnitSystem.KG;

    const handleAddEntry = (e: React.FormEvent) => {
        e.preventDefault();
        const newEntry: ProgressEntry = {
            date: new Date().toISOString().split('T')[0],
            ...(weight && { weight: parseFloat(weight) }),
            ...(waist && { waist: parseFloat(waist) }),
        };
        if (!weight && !waist) return;
        setProgress([...progress, newEntry].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
        setWeight('');
        setWaist('');
    };
    
    const formattedData = progress.map(p => ({
        ...p,
        date: new Date(p.date).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' }),
    }));
    
    const weightLabel = `Peso (${unit})`;
    const waistLabel = `Cintura (cm)`;

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-white">Seguimiento de Progreso</h1>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <Card>
                        <h2 className="text-xl font-bold text-white mb-4">Tu Avance Visual</h2>
                        {progress.length > 1 ? (
                            <div style={{ width: '100%', height: 300 }}>
                                <ResponsiveContainer>
                                    <LineChart data={formattedData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                                        <XAxis dataKey="date" stroke="#9ca3af" />
                                        <YAxis yAxisId="left" stroke="#34d399" label={{ value: weightLabel, angle: -90, position: 'insideLeft', fill: '#9ca3af', offset: 10 }}/>
                                        <YAxis yAxisId="right" orientation="right" stroke="#fb923c" label={{ value: waistLabel, angle: -90, position: 'insideRight', fill: '#9ca3af', offset: -10 }} />
                                        <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }} />
                                        <Legend />
                                        <Line yAxisId="left" type="monotone" dataKey="weight" name={weightLabel} stroke="#34d399" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 8 }} />
                                        <Line yAxisId="right" type="monotone" dataKey="waist" name={waistLabel} stroke="#fb923c" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 8 }}/>
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="h-[300px] flex items-center justify-center text-center text-gray-400">
                                <p>Registra al menos dos entradas para ver tu progreso en el gráfico.</p>
                            </div>
                        )}
                    </Card>
                </div>
                <div>
                    <Card>
                        <h2 className="text-xl font-bold text-white mb-4">Registrar Nuevo Avance</h2>
                        <form onSubmit={handleAddEntry} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">{weightLabel}</label>
                                <input type="number" step="0.1" value={weight} onChange={e => setWeight(e.target.value)} placeholder={`Ej. ${unit === 'kg' ? '75.5' : '165.5'}`} className="w-full bg-gray-700 border-gray-600 rounded-lg p-3 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">{waistLabel}</label>
                                <input type="number" step="0.1" value={waist} onChange={e => setWaist(e.target.value)} placeholder="Ej. 80" className="w-full bg-gray-700 border-gray-600 rounded-lg p-3 text-white focus:ring-cyan-500 focus:border-cyan-500" />
                            </div>
                            <Button type="submit" className="w-full">
                                Guardar Registro
                            </Button>
                        </form>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default ProgressTracker;