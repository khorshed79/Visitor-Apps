import React from 'react';
import { SunIcon, MoonIcon, UserCircleIcon, MenuIcon } from './icons/IconComponents';

interface HeaderProps {
    theme: 'light' | 'dark';
    toggleTheme: () => void;
    toggleSidebar: () => void;
    currentView: string;
}

const Header: React.FC<HeaderProps> = ({ theme, toggleTheme, toggleSidebar, currentView }) => {
    
    const viewTitles: { [key: string]: string } = {
        dashboard: 'Dashboard',
        addVisitor: 'Register New Visitor',
        history: 'Visitor History',
        employees: 'Employee Directory',
        settings: 'Application Settings',
        visitorTimeCard: 'Visitor Time Card',
        manageCategories: 'Manage Visitor Categories',
        reports: 'Reports & Analytics',
    };
    
    return (
        <header className="bg-base-100 dark:bg-base-300-dark shadow-md p-3 flex items-center justify-between h-16 sticky top-0 z-30">
            <div className="flex items-center">
                 <button onClick={toggleSidebar} className="lg:hidden mr-3 text-base-content dark:text-base-content-dark">
                    <MenuIcon />
                </button>
                <h1 className="text-xl font-bold text-base-content dark:text-base-content-dark capitalize">{viewTitles[currentView] || 'Dashboard'}</h1>
            </div>
            <div className="flex items-center space-x-3">
                <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-base-200 dark:hover:bg-base-200-dark transition-colors">
                    {theme === 'light' ? <MoonIcon className="w-5 h-5 text-slate-700" /> : <SunIcon className="w-5 h-5 text-yellow-400" />}
                </button>
                <div className="flex items-center space-x-2">
                    <UserCircleIcon className="w-9 h-9 text-slate-500" />
                    <div className='hidden md:block'>
                        <p className="font-medium text-sm text-base-content dark:text-base-content-dark">Reception Desk</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Front Office</p>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;