import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface VisitorChartProps {
    data: any[];
    theme: 'light' | 'dark';
}

const VisitorChart: React.FC<VisitorChartProps> = ({ data, theme }) => {
    const tickColor = theme === 'dark' ? '#a0aec0' : '#4a5568';

    return (
        <div className="bg-base-100 dark:bg-base-200-dark p-6 rounded-xl shadow-lg h-96">
            <h3 className="text-lg font-semibold mb-4 text-base-content dark:text-base-content-dark">Weekly Visitor Traffic</h3>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#4A5568' : '#E2E8F0'}/>
                    <XAxis dataKey="name" tick={{ fill: tickColor }} />
                    <YAxis tick={{ fill: tickColor }}/>
                    <Tooltip 
                        contentStyle={{ 
                            backgroundColor: theme === 'dark' ? '#2D3748' : '#FFFFFF',
                            borderColor: theme === 'dark' ? '#4A5568' : '#E2E8F0'
                        }}
                    />
                    <Legend wrapperStyle={{ color: tickColor }}/>
                    <Bar dataKey="meetings" stackId="a" fill="#16a34a" name="Meetings"/>
                    <Bar dataKey="deliveries" stackId="a" fill="#0ea5e9" name="Deliveries" />
                    <Bar dataKey="other" stackId="a" fill="#6b7280" name="Other" />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export default VisitorChart;
