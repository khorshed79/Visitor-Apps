import React from 'react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, icon, color }) => {
  return (
    <div className="bg-base-100 dark:bg-base-200-dark p-4 rounded-xl shadow-lg flex items-center space-x-4 transition-transform hover:scale-105">
      <div className={`p-2 rounded-full`} style={{ backgroundColor: `${color}20`, color }}>
        {icon}
      </div>
      <div>
        <p className="text-xs text-gray-500 dark:text-gray-400">{title}</p>
        <p className="text-xl font-bold text-base-content dark:text-base-content-dark">{value}</p>
      </div>
    </div>
  );
};

export default StatsCard;