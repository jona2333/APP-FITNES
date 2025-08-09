import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { WeeklyPlan, UserProfile } from './types';
import useLocalStorage from './hooks/useLocalStorage';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import WeeklyRoutineGenerator from './components/RoutineGenerator';
import WeeklyPlanDisplay from './components/RoutineDisplay';
import ProgressTracker from './components/ProgressTracker';
import Learn from './components/Learn';
import Profile from './components/Profile';

const App: React.FC = () => {
    const [weeklyPlan, setWeeklyPlan] = useLocalStorage<WeeklyPlan | null>('fitness-weekly-plan', null);
    const [profile, setProfile] = useLocalStorage<UserProfile | null>('fitness-profile', null);

    const handleWeeklyPlanGenerated = (newPlan: WeeklyPlan) => {
        setWeeklyPlan(newPlan);
    };

    const handleProfileSave = (newProfile: UserProfile) => {
        setProfile(newProfile);
    };

    return (
        <Layout profile={profile}>
            <Routes>
                <Route path="/" element={<Dashboard weeklyPlan={weeklyPlan} profile={profile} />} />
                <Route 
                    path="/new-weekly-plan" 
                    element={<WeeklyRoutineGenerator profile={profile} onWeeklyPlanGenerated={handleWeeklyPlanGenerated} />} 
                />
                <Route path="/weekly-plan" element={<WeeklyPlanDisplay />} />
                <Route path="/profile" element={<Profile profile={profile} onSave={handleProfileSave} />} />
                <Route path="/progress" element={<ProgressTracker profile={profile} />} />
                <Route path="/learn" element={<Learn />} />
                
                {/* Deprecated routes, redirecting */}
                <Route path="/new-routine" element={<Navigate to="/new-weekly-plan" />} />
                <Route path="/routine" element={<Navigate to="/weekly-plan" />} />

                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
        </Layout>
    );
};

export default App;