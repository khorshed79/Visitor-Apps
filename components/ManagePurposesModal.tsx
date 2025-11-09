import React, { useState } from 'react';
import { TrashIcon } from './icons/IconComponents';

interface ManagePurposesModalProps {
  purposes: string[];
  onClose: () => void;
  onAddPurpose: (purpose: string) => void;
  onDeletePurpose: (purpose: string) => void;
}

const ManagePurposesModal: React.FC<ManagePurposesModalProps> = ({ purposes, onClose, onAddPurpose, onDeletePurpose }) => {
    const [newPurpose, setNewPurpose] = useState('');

    const handleAdd = () => {
        if (!newPurpose.trim()) {
            alert('Please enter a purpose name.');
            return;
        }
        onAddPurpose(newPurpose.trim());
        setNewPurpose('');
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 transition-opacity" onClick={onClose}>
            <div className="bg-base-100 dark:bg-base-200-dark p-8 rounded-xl shadow-2xl w-full max-w-lg relative" onClick={e => e.stopPropagation()}>
                <h2 className="text-2xl font-bold mb-6 text-primary dark:text-primary-light">Manage Visit Purposes</h2>

                <div className="max-h-[50vh] overflow-y-auto mb-6 pr-2">
                    <ul className="space-y-2">
                        {purposes.map(purpose => (
                            <li key={purpose} className="flex justify-between items-center bg-base-200 dark:bg-base-100-dark p-3 rounded-lg">
                                <span className="font-medium">{purpose}</span>
                                <button onClick={() => onDeletePurpose(purpose)} className="p-2 rounded-full hover:bg-red-100 dark:hover:bg-red-500/20 text-red-500"><TrashIcon /></button>
                            </li>
                        ))}
                    </ul>
                </div>
                
                <div className="border-t pt-6">
                    <h3 className="text-lg font-semibold mb-2">Add New Purpose</h3>
                    <div className="flex gap-2">
                        <input 
                            type="text" 
                            value={newPurpose} 
                            onChange={e => setNewPurpose(e.target.value)} 
                            placeholder="e.g., Audit" 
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

export default ManagePurposesModal;