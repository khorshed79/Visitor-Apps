import React from 'react';
import { View } from '../types';
import { AddVisitorIcon, DashboardIcon, EmployeesIcon, HistoryIcon, LogoutIcon, SettingsIcon, TimeCardIcon, CategoryIcon, ChartPieIcon } from './icons/IconComponents';

interface SidebarProps {
  currentView: View;
  setView: (view: View) => void;
  isSidebarOpen: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, isSidebarOpen }) => {
  const navItems = [
    { view: 'dashboard', icon: <DashboardIcon />, label: 'Dashboard' },
    { view: 'addVisitor', icon: <AddVisitorIcon />, label: 'Register Visitor' },
    { view: 'visitorTimeCard', icon: <TimeCardIcon />, label: 'Visitor Time Card' },
    { view: 'manageCategories', icon: <CategoryIcon />, label: 'Manage Categories' },
    { view: 'history', icon: <HistoryIcon />, label: 'Visitor History' },
    { view: 'reports', icon: <ChartPieIcon />, label: 'Reports' },
    { view: 'employees', icon: <EmployeesIcon />, label: 'Employees' },
    { view: 'settings', icon: <SettingsIcon />, label: 'Settings' },
  ];

  const baseItemClass = "flex items-center space-x-3 px-3 py-2 rounded-lg cursor-pointer transition-all duration-200 text-sm";
  const activeItemClass = "bg-primary/20 text-primary-dark dark:text-primary-light font-semibold";
  const inactiveItemClass = "hover:bg-base-200 dark:hover:bg-base-200-dark";

  return (
    <aside className={`bg-base-100 dark:bg-base-300-dark h-screen shadow-lg fixed lg:relative transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 z-40 lg:z-auto w-64`}>
      <div className="flex items-center justify-center p-4 border-b border-base-300 dark:border-base-200-dark h-16">
        <img src="https://picsum.photos/seed/jabed-agro/40/40" alt="Logo" className="w-8 h-8 rounded-full" />
        <h1 className="text-lg font-bold ml-2 text-primary dark:text-primary-light">Jabed Agro</h1>
      </div>
      <nav className="p-4 flex flex-col justify-between h-[calc(100vh-64px)]">
        <div>
          <ul className="space-y-1">
            {navItems.map(item => (
              <li key={item.view}>
                <a
                  onClick={() => setView(item.view as View)}
                  className={`${baseItemClass} ${currentView === item.view ? activeItemClass : inactiveItemClass}`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
            <a href="#" className={`${baseItemClass} ${inactiveItemClass}`}>
                <LogoutIcon />
                <span>Logout</span>
            </a>
        </div>
      </nav>
    </aside>
  );
};

export default Sidebar;