import React, { useState } from 'react';
import { Visitor } from '../types';

interface TimeEditModalProps {
  visitor: Visitor;
  onClose: () => void;
  onSave: (visitorId: string, entryTime: Date, exitTime: Date | undefined) => void;
  theme: 'light' | 'dark';
}

const TimeEditModal: React.FC<TimeEditModalProps> = ({ visitor, onClose, onSave }) => {
  const toDateString = (date?: Date) => date ? date.toISOString().split('T')[0] : '';
  const toTimeString = (date?: Date) => {
    if (!date) return '';
    return ('0' + date.getHours()).slice(-2) + ':' + ('0' + date.getMinutes()).slice(-2);
  };

  const [entryDateStr, setEntryDateStr] = useState(toDateString(visitor.entryTime));
  const [entryTimeStr, setEntryTimeStr] = useState(toTimeString(visitor.entryTime));
  const [exitDateStr, setExitDateStr] = useState(toDateString(visitor.exitTime));
  const [exitTimeStr, setExitTimeStr] = useState(toTimeString(visitor.exitTime));

  const handleSave = () => {
    if (!entryDateStr || !entryTimeStr) {
      alert("Entry date and time are required.");
      return;
    }
    const entryDate = new Date(`${entryDateStr}T${entryTimeStr}`);

    let exitDate: Date | undefined = undefined;
    if (exitDateStr && exitTimeStr) {
      exitDate = new Date(`${exitDateStr}T${exitTimeStr}`);
      if (exitDate < entryDate) {
        alert("Exit date/time cannot be before entry date/time.");
        return;
      }
    } else if (exitDateStr || exitTimeStr) {
      alert("To set an exit time, both date and time are required.");
      return;
    }
    
    onSave(visitor.id, entryDate, exitDate);
  };

  const handleClearExit = () => {
      setExitDateStr('');
      setExitTimeStr('');
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 transition-opacity p-4" onClick={onClose}>
      <div className="bg-base-100 dark:bg-base-200-dark p-6 rounded-xl shadow-2xl w-full max-w-md relative" onClick={e => e.stopPropagation()}>
        <h2 className="text-xl font-bold mb-1 text-primary dark:text-primary-light">Edit Time for</h2>
        <p className="text-lg font-semibold mb-6 text-base-content dark:text-base-content-dark">{visitor.fullName}</p>

        <div className="space-y-4">
            {/* Entry Time */}
            <div className="space-y-2">
                <label className="font-semibold text-base text-gray-700 dark:text-gray-300">Entry</label>
                <div className="flex gap-2">
                    <input 
                        type="date" 
                        value={entryDateStr}
                        onChange={(e) => setEntryDateStr(e.target.value)}
                        className="w-full p-2 border rounded-lg text-sm bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <input 
                        type="time" 
                        value={entryTimeStr}
                        onChange={(e) => setEntryTimeStr(e.target.value)}
                        className="w-full p-2 border rounded-lg text-sm bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                </div>
            </div>
            
            {/* Exit Time */}
            <div className="space-y-2">
                <div className="flex justify-between items-center">
                    <label className="font-semibold text-base text-gray-700 dark:text-gray-300">Exit</label>
                    <button onClick={handleClearExit} className="text-xs text-red-500 hover:underline">Clear Exit</button>
                </div>
                <div className="flex gap-2">
                    <input 
                        type="date" 
                        value={exitDateStr}
                        onChange={(e) => setExitDateStr(e.target.value)}
                        className="w-full p-2 border rounded-lg text-sm bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <input 
                        type="time" 
                        value={exitTimeStr}
                        onChange={(e) => setExitTimeStr(e.target.value)}
                        className="w-full p-2 border rounded-lg text-sm bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                </div>
            </div>
        </div>

        <div className="flex justify-end space-x-4 mt-6 pt-4 border-t border-base-200 dark:border-base-300-dark">
          <button onClick={onClose} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg transition-colors text-sm">Cancel</button>
          <button onClick={handleSave} className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded-lg transition-colors text-sm">Save Changes</button>
        </div>
      </div>
    </div>
  );
};

export default TimeEditModal;