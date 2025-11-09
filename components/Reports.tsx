import React, { useState, useMemo } from 'react';
import { Visitor, VisitorCategory, Employee, AttendanceRecord } from '../types';
import { PieChart, Pie, Cell, Tooltip, Legend, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';

// Props interface
interface ReportsProps {
  visitors: Visitor[];
  categories: VisitorCategory[];
  employees: Employee[];
  attendance: AttendanceRecord;
  theme: 'light' | 'dark';
}

// Helper function to get date string in YYYY-MM-DD format
const toDateString = (date: Date): string => date.toISOString().split('T')[0];

const Reports: React.FC<ReportsProps> = ({ visitors, categories, employees, attendance, theme }) => {
  // State for date range filter
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 29); // Default to last 30 days
    return toDateString(d);
  });
  const [endDate, setEndDate] = useState(toDateString(new Date()));

  // Filtered data based on date range
  const filteredVisitors = useMemo(() => {
    const start = new Date(startDate + "T00:00:00");
    const end = new Date(endDate + "T23:59:59");
    return visitors.filter(v => {
      const entryTime = new Date(v.entryTime);
      return entryTime >= start && entryTime <= end;
    });
  }, [visitors, startDate, endDate]);

  // Data processing for charts
  const visitorByCategoryData = useMemo(() => {
    const counts: { [key: string]: number } = {};
    filteredVisitors.forEach(v => {
      counts[v.categoryId] = (counts[v.categoryId] || 0) + 1;
    });
    return categories
      .map(cat => ({ name: cat.name, value: counts[cat.id] || 0 }))
      .filter(d => d.value > 0);
  }, [filteredVisitors, categories]);

  const visitorByPurposeData = useMemo(() => {
    const counts: { [key: string]: number } = {};
    filteredVisitors.forEach(v => {
      counts[v.purpose] = (counts[v.purpose] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, visitors: value }));
  }, [filteredVisitors]);
  
  const dailyVisitorTrendData = useMemo(() => {
     const counts: { [key: string]: number } = {};
     let currentDate = new Date(startDate + "T00:00:00");
     const end = new Date(endDate + "T00:00:00");

     while (currentDate <= end) {
         counts[toDateString(currentDate)] = 0;
         currentDate.setDate(currentDate.getDate() + 1);
     }

     filteredVisitors.forEach(v => {
         const dateKey = toDateString(new Date(v.entryTime));
         if (counts.hasOwnProperty(dateKey)) {
             counts[dateKey]++;
         }
     });

     return Object.entries(counts).map(([date, count]) => ({
         date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
         visitors: count
     }));
  }, [filteredVisitors, startDate, endDate]);


  const dailyAttendanceData = useMemo(() => {
    const results: { date: string; present: number; absent: number; leave: number }[] = [];
    let currentDate = new Date(startDate + "T00:00:00");
    const end = new Date(endDate + "T23:59:59");

    while (currentDate <= end) {
        const dateKey = toDateString(currentDate);
        const dailyRecord = attendance[dateKey] || {};
        const summary = { present: 0, absent: 0, leave: 0 };
        
        employees.forEach(emp => {
          const status = dailyRecord[emp.id]?.status || 'present'; // Defaulting as per EmployeeDirectory logic
          if (status === 'present') summary.present++;
          else if (status === 'absent') summary.absent++;
          else if (status === 'leave') summary.leave++;
        });

        results.push({
            date: currentDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            ...summary
        });
        currentDate.setDate(currentDate.getDate() + 1);
    }
    return results;
  }, [attendance, employees, startDate, endDate]);

  const COLORS = ['#16a34a', '#0ea5e9', '#f97316', '#ef4444', '#6b7280', '#8b5cf6'];
  const tickColor = theme === 'dark' ? '#a0aec0' : '#4a5568';
  const tooltipStyle = { 
    backgroundColor: theme === 'dark' ? '#2D3748' : '#FFFFFF',
    borderColor: theme === 'dark' ? '#4A5568' : '#E2E8F0'
  };

  return (
    <div className="p-4 space-y-4">
      {/* Date Filter */}
      <div className="bg-base-100 dark:bg-base-200-dark p-4 rounded-xl shadow-lg flex flex-wrap items-center justify-center gap-4">
        <h3 className="font-semibold text-base-content dark:text-base-content-dark">Date Range:</h3>
        <input
            type="date"
            value={startDate}
            onChange={e => setStartDate(e.target.value)}
            className="px-3 py-1 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark focus:outline-none focus:ring-2 focus:ring-primary text-sm"
        />
        <span className="text-gray-500">to</span>
        <input
            type="date"
            value={endDate}
            onChange={e => setEndDate(e.target.value)}
            className="px-3 py-1 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark focus:outline-none focus:ring-2 focus:ring-primary text-sm"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Visitor by Category Pie Chart */}
        <div className="bg-base-100 dark:bg-base-200-dark p-6 rounded-xl shadow-lg h-96">
            <h3 className="text-lg font-semibold mb-4 text-base-content dark:text-base-content-dark">Visitors by Category</h3>
            <ResponsiveContainer width="100%" height="85%">
                <PieChart>
                    <Pie data={visitorByCategoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                        {visitorByCategoryData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend wrapperStyle={{ color: tickColor, fontSize: '12px' }} />
                </PieChart>
            </ResponsiveContainer>
        </div>

        {/* Visitor by Purpose Bar Chart */}
        <div className="bg-base-100 dark:bg-base-200-dark p-6 rounded-xl shadow-lg h-96">
            <h3 className="text-lg font-semibold mb-4 text-base-content dark:text-base-content-dark">Visitors by Purpose</h3>
            <ResponsiveContainer width="100%" height="85%">
                <BarChart data={visitorByPurposeData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#4A5568' : '#E2E8F0'} />
                    <XAxis type="number" tick={{ fill: tickColor }} />
                    <YAxis dataKey="name" type="category" width={80} tick={{ fill: tickColor, fontSize: 12 }} />
                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(128,128,128,0.1)' }} />
                    <Bar dataKey="visitors" fill="#16a34a" />
                </BarChart>
            </ResponsiveContainer>
        </div>

        {/* Daily Visitor Trend Line Chart */}
        <div className="bg-base-100 dark:bg-base-200-dark p-6 rounded-xl shadow-lg h-96 lg:col-span-2">
            <h3 className="text-lg font-semibold mb-4 text-base-content dark:text-base-content-dark">Daily Visitor Trend</h3>
             <ResponsiveContainer width="100%" height="85%">
                <LineChart data={dailyVisitorTrendData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#4A5568' : '#E2E8F0'}/>
                    <XAxis dataKey="date" tick={{ fill: tickColor, fontSize: 12 }} />
                    <YAxis tick={{ fill: tickColor }} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend wrapperStyle={{ color: tickColor }}/>
                    <Line type="monotone" dataKey="visitors" stroke="#0ea5e9" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
            </ResponsiveContainer>
        </div>
        
        {/* Daily Attendance Trend */}
        <div className="bg-base-100 dark:bg-base-200-dark p-6 rounded-xl shadow-lg h-96 lg:col-span-2">
            <h3 className="text-lg font-semibold mb-4 text-base-content dark:text-base-content-dark">Daily Attendance Trend</h3>
             <ResponsiveContainer width="100%" height="85%">
                <BarChart data={dailyAttendanceData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#4A5568' : '#E2E8F0'}/>
                    <XAxis dataKey="date" tick={{ fill: tickColor, fontSize: 12 }} />
                    <YAxis tick={{ fill: tickColor }} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend wrapperStyle={{ color: tickColor }}/>
                    <Bar dataKey="present" stackId="a" fill="#16a34a" name="Present"/>
                    <Bar dataKey="absent" stackId="a" fill="#ef4444" name="Absent" />
                    <Bar dataKey="leave" stackId="a" fill="#f97316" name="On Leave" />
                </BarChart>
            </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Reports;
