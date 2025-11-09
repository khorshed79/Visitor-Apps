import React from 'react';
// Fix: Removed non-existent and unused 'VisitPurpose' type from import.
import { Visitor, VisitorStatus } from '../types';
import StatsCard from './StatsCard';
import VisitorChart from './VisitorChart';
import VisitorList from './VisitorList';
import { UsersIcon, ClockIcon, ArrowRightOnRectangleIcon, ArrowLeftOnRectangleIcon } from '@heroicons/react/24/outline'; // Using heroicons for more variety

const Dashboard: React.FC<{ visitors: Visitor[]; onCheckout: (id: string) => void; theme: 'light' | 'dark' }> = ({ visitors, onCheckout, theme }) => {
  const todayVisitors = visitors.filter(v => v.entryTime.toDateString() === new Date().toDateString());
  const currentVisitors = visitors.filter(v => v.status === VisitorStatus.Inside);
  
  const exitedToday = todayVisitors.filter(v => v.status === VisitorStatus.Exited && v.exitTime);
  const totalStayMinutes = exitedToday.reduce((acc, v) => {
    const duration = v.exitTime!.getTime() - v.entryTime.getTime();
    return acc + (duration / (1000 * 60));
  }, 0);
  const avgStayMinutes = exitedToday.length > 0 ? (totalStayMinutes / exitedToday.length).toFixed(0) : 0;
  
  const chartData = [
    { name: 'Mon', meetings: 12, deliveries: 20, other: 5 },
    { name: 'Tue', meetings: 15, deliveries: 18, other: 8 },
    { name: 'Wed', meetings: 18, deliveries: 25, other: 10 },
    { name: 'Thu', meetings: 20, deliveries: 22, other: 7 },
    { name: 'Fri', meetings: 25, deliveries: 30, other: 12 },
    { name: 'Sat', meetings: 8, deliveries: 10, other: 3 },
    { name: 'Sun', meetings: 2, deliveries: 5, other: 1 },
  ];

  return (
    <div className="p-4 space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Visitors Today" value={todayVisitors.length} icon={<UsersIcon className="w-5 h-5" />} color="#16a34a" />
        <StatsCard title="Currently Inside" value={currentVisitors.length} icon={<ArrowRightOnRectangleIcon className="w-5 h-5" />} color="#0ea5e9" />
        <StatsCard title="Checked Out Today" value={exitedToday.length} icon={<ArrowLeftOnRectangleIcon className="w-5 h-5" />} color="#ef4444" />
        <StatsCard title="Avg. Stay Time" value={`${avgStayMinutes} min`} icon={<ClockIcon className="w-5 h-5" />} color="#f97316" />
      </div>

      <VisitorChart data={chartData} theme={theme} />

      <VisitorList 
        visitors={currentVisitors} 
        onCheckout={onCheckout}
        title="Current Visitors"
        showCheckout={true}
      />
    </div>
  );
};

export default Dashboard;