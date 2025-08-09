import React, { useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import Icon from './common/Icon';
import { UserProfile } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  profile: UserProfile | null;
}

const navItems = [
    { path: '/', label: 'Panel', icon: <Icon name="dumbbell" className="w-5 h-5"/> },
    { path: '/new-weekly-plan', label: 'Plan Semanal', icon: <Icon name="plus" className="w-5 h-5"/> },
    { path: '/progress', label: 'Progreso', icon: <Icon name="chart" className="w-5 h-5"/> },
    { path: '/learn', label: 'Aprender', icon: <Icon name="book" className="w-5 h-5"/> },
    { path: '/profile', label: 'Perfil', icon: <Icon name="user" className="w-5 h-5"/> },
];

const Layout: React.FC<LayoutProps> = ({ children, profile }) => {
    const location = useLocation();
    const navigate = useNavigate();
    
    useEffect(() => {
        // If profile is not set, or equipment is not set, force user to the profile page.
        if (!profile && location.pathname !== '/profile') {
            navigate('/profile', { replace: true });
        }
    }, [profile, location, navigate]);


  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-gray-800/80 backdrop-blur-sm sticky top-0 z-50 border-b border-gray-700">
        <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <Icon name="brain" className="h-8 w-8 text-cyan-400" />
              <span className="text-white font-bold text-xl ml-2">Fitness IA</span>
            </div>
            <div className="hidden md:block">
                <div className="ml-10 flex items-baseline space-x-4">
                    {navItems.map(item => (
                         <NavLink
                            key={item.label}
                            to={item.path}
                            className={({ isActive }) => 
                                `flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
                                    isActive 
                                    ? 'bg-cyan-500 text-gray-900' 
                                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                                }`
                            }
                        >
                            {item.icon}
                            {item.label}
                        </NavLink>
                    ))}
                </div>
            </div>
          </div>
        </nav>
      </header>
      
      <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      {/* Mobile Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-gray-800 border-t border-gray-700 p-2 flex justify-around">
         {navItems.map(item => (
             <NavLink
                key={item.label}
                to={item.path}
                className={({ isActive }) => 
                    `flex flex-col items-center justify-center text-xs p-2 rounded-md w-full transition-colors duration-200 ${
                        isActive 
                        ? 'text-cyan-400' 
                        : 'text-gray-400 hover:text-cyan-400'
                    }`
                }
            >
                {item.icon}
                <span className="mt-1 text-center">{item.label}</span>
            </NavLink>
        ))}
      </nav>
       {/* Padding at the bottom to prevent content from being obscured by the mobile nav */}
      <div className="pb-20 md:pb-0"></div>
    </div>
  );
};

export default Layout;