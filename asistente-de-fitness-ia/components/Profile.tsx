import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserProfile, Gender, ProfileGoal, BandResistance, UserEquipment, DumbbellType, UnitSystem, FitnessLevel } from '../types';
import { bandResistanceOptions, fitnessLevelOptions } from '../constants';
import Card from './common/Card';
import Button from './common/Button';

interface ProfileProps {
    profile: UserProfile | null;
    onSave: (profile: UserProfile) => void;
}

const defaultEquipment: UserEquipment = {
    dumbbellType: DumbbellType.None,
    singleDumbbellMode: false,
    fixedDumbbellWeights: [],
    barbell: false,
    plateWeights: [],
    kettlebellWeights: [],
    bands: [],
    pullUpBar: false,
    chair: false,
    jumpRope: false,
    foamRoller: false,
};

// Componente para manejar la entrada de pesos como etiquetas interactivas
const WeightTagInput: React.FC<{
    weights: number[];
    onWeightsChange: (weights: number[]) => void;
    unit: UnitSystem;
    placeholder: string;
}> = ({ weights, onWeightsChange, unit, placeholder }) => {
    const [currentValue, setCurrentValue] = useState('');

    const handleAdd = () => {
        const weight = parseFloat(currentValue);
        if (weight > 0 && !weights.includes(weight)) {
            onWeightsChange([...weights, weight].sort((a, b) => a - b));
            setCurrentValue('');
        } else {
            setCurrentValue('');
        }
    };

    const handleRemove = (weightToRemove: number) => {
        onWeightsChange(weights.filter(w => w !== weightToRemove));
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleAdd();
        }
    };

    return (
        <div>
            <div className="flex gap-2">
                <input
                    type="number"
                    step="0.1"
                    value={currentValue}
                    onChange={e => setCurrentValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder}
                    className="w-full bg-gray-700 border-gray-600 rounded-lg p-3 text-white focus:ring-cyan-500 focus:border-cyan-500"
                />
                <Button type="button" variant="secondary" onClick={handleAdd} className="!px-4 !py-2 shrink-0">
                    Añadir
                </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-3 min-h-[2.25rem] items-center">
                {weights.length === 0 ? (
                    <span className="text-xs text-gray-500 italic px-2">No hay pesos añadidos.</span>
                ) : (
                    weights.map(w => (
                        <span key={w} className="flex items-center gap-2 bg-gray-700 text-gray-100 text-sm font-medium pl-3 pr-2 py-1 rounded-full">
                            {w} {unit}
                            <button
                                type="button"
                                onClick={() => handleRemove(w)}
                                className="bg-gray-500 hover:bg-red-500 text-white rounded-full h-5 w-5 flex items-center justify-center text-xs transition-colors"
                                aria-label={`Quitar ${w} ${unit}`}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </span>
                    ))
                )}
            </div>
        </div>
    );
};


const Profile: React.FC<ProfileProps> = ({ profile, onSave }) => {
    const [formData, setFormData] = useState<Partial<UserProfile>>({
        unitSystem: UnitSystem.KG,
        gender: Gender.Female,
        mainGoal: ProfileGoal.Health,
        fitnessLevel: FitnessLevel.Beginner,
    });
    const [equipment, setEquipment] = useState<UserEquipment>(defaultEquipment);
    const [isSaved, setIsSaved] = useState(false);

    const navigate = useNavigate();
    
    useEffect(() => {
        if (profile) {
            setFormData({
                name: profile.name,
                gender: profile.gender,
                age: profile.age,
                weight: profile.weight,
                height: profile.height,
                mainGoal: profile.mainGoal,
                fitnessLevel: profile.fitnessLevel || FitnessLevel.Beginner,
                unitSystem: profile.unitSystem || UnitSystem.KG,
                sportFocus: profile.sportFocus || '',
            });
            setEquipment(profile.equipment || defaultEquipment);
        }
    }, [profile]);
    
    const handleFormChange = (field: keyof UserProfile, value: any) => {
        setFormData(prev => ({...prev, [field]: value}));
    }
    
    const handleEquipmentChange = (field: keyof UserEquipment, value: any) => {
        setEquipment(prev => ({...prev, [field]: value}));
    }

    const handleBandChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { value, checked } = e.target;
        const selectedBand = value as BandResistance;
        const newBands = checked 
            ? [...equipment.bands, selectedBand] 
            : equipment.bands.filter(b => b !== selectedBand);
        handleEquipmentChange('bands', newBands);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const newProfile: UserProfile = {
            name: formData.name!,
            gender: formData.gender!,
            age: Number(formData.age!),
            weight: Number(formData.weight!),
            height: Number(formData.height!),
            mainGoal: formData.mainGoal!,
            fitnessLevel: formData.fitnessLevel!,
            unitSystem: formData.unitSystem!,
            sportFocus: formData.mainGoal === ProfileGoal.Performance ? formData.sportFocus : undefined,
            equipment,
        };
        onSave(newProfile);
        setIsSaved(true);
        window.scrollTo(0, document.body.scrollHeight);
        setTimeout(() => {
            setIsSaved(false);
            if (!profile) { 
                navigate('/');
            }
        }, 2000);
    };
    
    const unit = formData.unitSystem || UnitSystem.KG;

    return (
        <div className="max-w-3xl mx-auto">
            <h1 className="text-3xl font-bold text-white mb-2">{profile ? 'Edita tu Perfil' : 'Configura tu Perfil'}</h1>
            <p className="text-gray-400 mb-6">
                {profile ? 'Mantén tus datos actualizados para obtener las mejores recomendaciones.' : 'Completa tu perfil para que la IA pueda crear rutinas personalizadas para ti.'}
            </p>

            <Card>
                <form onSubmit={handleSubmit} className="space-y-10">
                    {/* --- Units and Personal Info Section --- */}
                    <fieldset className="space-y-6">
                        <legend className="text-xl font-bold text-cyan-400 border-b border-gray-700 pb-2 mb-4">1. Información Personal y Unidades</legend>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Sistema de Unidades para Peso</label>
                            <div className="flex gap-2 sm:gap-4 bg-gray-900/50 p-2 rounded-lg w-fit">
                                <Button type="button" variant={unit === UnitSystem.KG ? 'primary' : 'secondary'} onClick={() => handleFormChange('unitSystem', UnitSystem.KG)} className="!px-4 !py-2 sm:!px-6 sm:!py-3">Kilogramos (kg)</Button>
                                <Button type="button" variant={unit === UnitSystem.LBS ? 'primary' : 'secondary'} onClick={() => handleFormChange('unitSystem', UnitSystem.LBS)} className="!px-4 !py-2 sm:!px-6 sm:!py-3">Libras (lbs)</Button>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Nombre</label>
                                <input type="text" value={formData.name || ''} onChange={e => handleFormChange('name', e.target.value)} required className="w-full bg-gray-700 border-gray-600 rounded-lg p-3 text-white focus:ring-cyan-500 focus:border-cyan-500" placeholder="Tu nombre" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Edad</label>
                                <input type="number" value={formData.age || ''} onChange={e => handleFormChange('age', e.target.value)} required min="12" max="100" className="w-full bg-gray-700 border-gray-600 rounded-lg p-3 text-white focus:ring-cyan-500 focus:border-cyan-500" placeholder="Ej. 28" />
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">{`Peso (${unit})`}</label>
                                <input type="number" step="0.1" value={formData.weight || ''} onChange={e => handleFormChange('weight', e.target.value)} required className="w-full bg-gray-700 border-gray-600 rounded-lg p-3 text-white focus:ring-cyan-500 focus:border-cyan-500" placeholder={`Ej. ${unit === 'kg' ? '70.5' : '155.5'}`} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Altura (cm)</label>
                                <input type="number" value={formData.height || ''} onChange={e => handleFormChange('height', e.target.value)} required className="w-full bg-gray-700 border-gray-600 rounded-lg p-3 text-white focus:ring-cyan-500 focus:border-cyan-500" placeholder="Ej. 175" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Sexo</label>
                                <select value={formData.gender} onChange={e => handleFormChange('gender', e.target.value as Gender)} className="w-full bg-gray-700 border-gray-600 rounded-lg p-3 text-white focus:ring-cyan-500 focus:border-cyan-500">
                                    {Object.values(Gender).map(g => <option key={g} value={g}>{g}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Objetivo Principal</label>
                                <select value={formData.mainGoal} onChange={e => handleFormChange('mainGoal', e.target.value as ProfileGoal)} className="w-full bg-gray-700 border-gray-600 rounded-lg p-3 text-white focus:ring-cyan-500 focus:border-cyan-500">
                                    {Object.values(ProfileGoal).map(g => <option key={g} value={g}>{g}</option>)}
                                </select>
                            </div>
                        </div>

                         <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Nivel de Condición Física</label>
                            <select value={formData.fitnessLevel} onChange={e => handleFormChange('fitnessLevel', e.target.value as FitnessLevel)} className="w-full bg-gray-700 border-gray-600 rounded-lg p-3 text-white focus:ring-cyan-500 focus:border-cyan-500">
                                {fitnessLevelOptions.map(level => <option key={level} value={level}>{level}</option>)}
                            </select>
                        </div>

                         {formData.mainGoal === ProfileGoal.Performance && (
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">¿Qué deporte o competencia es tu enfoque?</label>
                                <input type="text" value={formData.sportFocus || ''} onChange={e => handleFormChange('sportFocus', e.target.value)} className="w-full bg-gray-700 border-gray-600 rounded-lg p-3 text-white focus:ring-cyan-500 focus:border-cyan-500" placeholder="Ej. Fútbol, maratón, powerlifting" />
                            </div>
                        )}
                    </fieldset>

                     {/* --- Equipment Section --- */}
                    <fieldset className="space-y-6">
                        <legend className="text-xl font-bold text-cyan-400 border-b border-gray-700 pb-2 mb-4">2. Equipamiento en Casa</legend>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Mancuernas</label>
                             <div className="space-y-2 bg-gray-900/50 p-4 rounded-lg">
                                {Object.values(DumbbellType).map(type => (
                                    <label key={type} className="flex items-center space-x-3 cursor-pointer">
                                        <input type="radio" name="dumbbellType" value={type} checked={equipment.dumbbellType === type} onChange={() => handleEquipmentChange('dumbbellType', type)} className="form-radio h-5 w-5 bg-gray-600 border-gray-500 text-cyan-600 focus:ring-cyan-500"/>
                                        <span className="text-gray-200 font-medium">{type}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                        
                        {equipment.dumbbellType === DumbbellType.Fixed && (
                             <div className="bg-gray-900/50 p-4 rounded-lg space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Pesos de tus Mancuernas Fijas (en {unit})</label>
                                    <WeightTagInput
                                        weights={equipment.fixedDumbbellWeights}
                                        onWeightsChange={(weights) => handleEquipmentChange('fixedDumbbellWeights', weights)}
                                        unit={unit}
                                        placeholder="Ej: 10"
                                    />
                                </div>
                                <label className="flex items-center space-x-3 cursor-pointer">
                                   <input type="checkbox" checked={equipment.singleDumbbellMode} onChange={e => handleEquipmentChange('singleDumbbellMode', e.target.checked)} className="form-checkbox h-5 w-5 rounded bg-gray-600 border-gray-500 text-cyan-600 focus:ring-cyan-500" />
                                   <span className="text-gray-200 font-medium">Tengo solo UNA mancuerna de cada peso (no un par)</span>
                                </label>
                            </div>
                        )}
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                             <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Discos (en {unit})</label>
                                <WeightTagInput
                                    weights={equipment.plateWeights}
                                    onWeightsChange={(weights) => handleEquipmentChange('plateWeights', weights)}
                                    unit={unit}
                                    placeholder="Ej: 5"
                                />
                                <p className="text-xs text-gray-400 mt-2">Introdúcelos aunque no tengas barra. La IA los usará como lastre.</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Kettlebells (en {unit})</label>
                                 <WeightTagInput
                                    weights={equipment.kettlebellWeights}
                                    onWeightsChange={(weights) => handleEquipmentChange('kettlebellWeights', weights)}
                                    unit={unit}
                                    placeholder="Ej: 16"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Bandas de Resistencia</label>
                            <div className="flex flex-wrap gap-4 bg-gray-900/50 p-4 rounded-lg">
                               {bandResistanceOptions.map(opt => (
                                   <label key={opt} className="flex items-center space-x-2 cursor-pointer">
                                       <input type="checkbox" value={opt} checked={equipment.bands.includes(opt)} onChange={handleBandChange} className="form-checkbox h-5 w-5 rounded bg-gray-600 border-gray-500 text-cyan-600 focus:ring-cyan-500" />
                                       <span className="text-gray-200">{opt}</span>
                                   </label>
                               ))}
                            </div>
                        </div>

                         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t border-gray-700">
                           <label className="flex items-center space-x-3 cursor-pointer p-3 bg-gray-900/50 rounded-lg hover:bg-gray-700 transition-colors">
                               <input type="checkbox" checked={equipment.barbell} onChange={e => handleEquipmentChange('barbell', e.target.checked)} className="form-checkbox h-5 w-5 rounded bg-gray-600 border-gray-500 text-cyan-600 focus:ring-cyan-500" />
                               <span className="text-gray-200 font-medium">Barra</span>
                           </label>
                           <label className="flex items-center space-x-3 cursor-pointer p-3 bg-gray-900/50 rounded-lg hover:bg-gray-700 transition-colors">
                               <input type="checkbox" checked={equipment.pullUpBar} onChange={e => handleEquipmentChange('pullUpBar', e.target.checked)} className="form-checkbox h-5 w-5 rounded bg-gray-600 border-gray-500 text-cyan-600 focus:ring-cyan-500" />
                               <span className="text-gray-200 font-medium">Barra de Dominadas</span>
                           </label>
                           <label className="flex items-center space-x-3 cursor-pointer p-3 bg-gray-900/50 rounded-lg hover:bg-gray-700 transition-colors">
                               <input type="checkbox" checked={equipment.chair} onChange={e => handleEquipmentChange('chair', e.target.checked)} className="form-checkbox h-5 w-5 rounded bg-gray-600 border-gray-500 text-cyan-600 focus:ring-cyan-500" />
                               <span className="text-gray-200 font-medium">Silla o Banco</span>
                           </label>
                           <label className="flex items-center space-x-3 cursor-pointer p-3 bg-gray-900/50 rounded-lg hover:bg-gray-700 transition-colors">
                               <input type="checkbox" checked={equipment.jumpRope} onChange={e => handleEquipmentChange('jumpRope', e.target.checked)} className="form-checkbox h-5 w-5 rounded bg-gray-600 border-gray-500 text-cyan-600 focus:ring-cyan-500" />
                               <span className="text-gray-200 font-medium">Cuerda para Saltar</span>
                           </label>
                           <label className="flex items-center space-x-3 cursor-pointer p-3 bg-gray-900/50 rounded-lg hover:bg-gray-700 transition-colors">
                               <input type="checkbox" checked={equipment.foamRoller} onChange={e => handleEquipmentChange('foamRoller', e.target.checked)} className="form-checkbox h-5 w-5 rounded bg-gray-600 border-gray-500 text-cyan-600 focus:ring-cyan-500" />
                               <span className="text-gray-200 font-medium">Rodillo de Espuma</span>
                           </label>
                        </div>
                    </fieldset>

                    {isSaved && <p className="text-green-400 text-center font-bold animate-pulse">¡Perfil guardado con éxito!</p>}

                    <div className="pt-4">
                        <Button type="submit" className="w-full text-lg">
                            Guardar Perfil
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
};

export default Profile;