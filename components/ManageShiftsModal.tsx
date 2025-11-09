import React, { useState } from 'react';
import { TrashIcon } from './icons/IconComponents';

interface ManageShiftsModalProps {
  shifts: string[];
  onClose: () => void;
  onAddShift: (shift: string) => void;
  onDeleteShift: (shift: string) => void;
}

const ManageShiftsModal: React.FC<ManageShiftsModalProps> = ({ shifts, onClose, onAddShift, onDeleteShift }) => {
    const [newShift, setNewShift] = useState('');

    const handleAdd = () => {
        if (!newShift.trim()) {
            alert('Please enter a shift name.');
            return;
        }
        onAddShift(newShift.trim());
        setNewShift('');
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 transition-opacity" onClick={onClose}>
            <div className="bg-base-100 dark:bg-base-200-dark p-8 rounded-xl shadow-2xl w-full max-w-lg relative" onClick={e => e.stopPropagation()}>
                <h2 className="text-2xl font-bold mb-6 text-primary dark:text-primary-light">Manage Shifts</h2>

                <div className="max-h-[50vh] overflow-y-auto mb-6 pr-2">
                    <ul className="space-y-2">
                        {shifts.map(shift => (
                            <li key={shift} className="flex justify-between items-center bg-base-200 dark:bg-base-100-dark p-3 rounded-lg">
                                <span className="font-medium">{shift}</span>
                                <button onClick={() => onDeleteShift(shift)} className="p-2 rounded-full hover:bg-red-100 dark:hover:bg-red-500/20 text-red-500"><TrashIcon /></button>
                            </li>
                        ))}
                    </ul>
                </div>
                
                <div className="border-t pt-6">
                    <h3 className="text-lg font-semibold mb-2">Add New Shift</h3>
                    <div className="flex gap-2">
                        <input 
                            type="text" 
                            value={newShift} 
                            onChange={e => setNewShift(e.target.value)} 
                            placeholder="e.g., Morning" 
                            className="flex-grow p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark"
                            onKeyPress={(e) => e.key === 'Enter' && handleAdd()}
                        />
                         <button onClick={handleAdd} className="bg-secondary hover:bg-secondary-dark text-white font-bold py-2 px-4 rounded-lg">Add</button>
                    </div>
                </div>

                <div className="flex justify-end space-x-4 mt-8">
                    <button onClick={onClose} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-6 rounded-lg transition-colors">Close</button>
                </div>
            </div>
        </div>
    );
};

export default ManageShiftsModal;
