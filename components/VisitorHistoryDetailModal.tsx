import React from 'react';
import { Visitor } from '../types';
import { PencilIcon } from './icons/IconComponents';

interface VisitorHistoryDetailModalProps {
  visitor: Visitor;
  allVisitors: Visitor[];
  onClose: () => void;
  onEditVisitor: (visitor: Visitor) => void;
}

const VisitorHistoryDetailModal: React.FC<VisitorHistoryDetailModalProps> = ({ visitor, allVisitors, onClose, onEditVisitor }) => {
  const personVisits = allVisitors
    .filter(v => v.fullName === visitor.fullName)
    .sort((a, b) => b.entryTime.getTime() - a.entryTime.getTime());

  const calculateDuration = (entry: Date, exit?: Date) => {
    if (!exit) return 'N/A';
    const durationMs = exit.getTime() - entry.getTime();
    if (durationMs < 0) return 'Invalid';
    const hours = Math.floor(durationMs / 3600000);
    const minutes = Math.floor((durationMs % 3600000) / 60000);
    return `${hours}h ${minutes}m`;
  };

  const formatDateTime = (date: Date) => {
    return date.toLocaleString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit', hour12: true
    });
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 transition-opacity p-4" onClick={onClose}>
      <div className="bg-base-100 dark:bg-base-200-dark p-6 rounded-xl shadow-2xl w-full max-w-4xl relative" onClick={e => e.stopPropagation()}>
        <h2 className="text-xl font-bold mb-1 text-primary dark:text-primary-light">Complete Visit History for</h2>
        <p className="text-lg font-semibold mb-4 text-base-content dark:text-base-content-dark">{visitor.fullName}</p>
        
        <div className="max-h-[60vh] overflow-y-auto text-sm">
            <table className="w-full text-left">
                <thead className="sticky top-0 bg-base-200 dark:bg-base-100-dark border-b border-base-300 dark:border-base-200-dark text-xs text-gray-500 dark:text-gray-400 uppercase">
                    <tr>
                        <th className="p-2">Entry Time</th>
                        <th className="p-2">Exit Time</th>
                        <th className="p-2">Duration</th>
                        <th className="p-2">Company</th>
                        <th className="p-2">Purpose</th>
                        <th className="p-2 text-center">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {personVisits.map(visit => (
                        <tr key={visit.id} className="border-b border-base-200 dark:border-base-100-dark">
                            <td className="p-2 text-gray-700 dark:text-gray-200">{formatDateTime(visit.entryTime)}</td>
                            <td className="p-2 text-gray-700 dark:text-gray-200">{visit.exitTime ? formatDateTime(visit.exitTime) : 'Currently Inside'}</td>
                            <td className="p-2 font-medium text-gray-800 dark:text-gray-100">{calculateDuration(visit.entryTime, visit.exitTime)}</td>
                            <td className="p-2 text-gray-600 dark:text-gray-300">{visit.companyName}</td>
                            <td className="p-2 text-gray-600 dark:text-gray-300">{visit.purpose}</td>
                            <td className="p-2 text-center">
                                <button
                                    onClick={() => onEditVisitor(visit)}
                                    className="p-1.5 rounded-full hover:bg-yellow-100 dark:hover:bg-yellow-500/20 text-yellow-500"
                                    title="Edit Visit Details"
                                >
                                    <PencilIcon className="w-4 h-4" />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>

        <div className="flex justify-end mt-4 pt-4 border-t border-base-200 dark:border-base-300-dark">
          <button onClick={onClose} className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-5 rounded-lg transition-colors text-sm">Close</button>
        </div>
      </div>
    </div>
  );
};

export default VisitorHistoryDetailModal;