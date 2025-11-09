import React from 'react';
import { PrintHeader } from '../types';
import { TrashIcon } from './icons/IconComponents';

interface PrintSetupModalProps {
  headers: PrintHeader[];
  setHeaders: React.Dispatch<React.SetStateAction<PrintHeader[]>>;
  onClose: () => void;
}

const PrintSetupModal: React.FC<PrintSetupModalProps> = ({ headers, setHeaders, onClose }) => {

    const addHeader = () => {
        setHeaders(prev => [...prev, {
            id: Date.now().toString(),
            text: 'New Header',
            fontSize: 14,
            bold: false,
            center: true
        }]);
    };

    const updateHeader = (id: string, field: keyof Omit<PrintHeader, 'id'>, value: string | number | boolean) => {
        setHeaders(prev => prev.map(h => h.id === id ? { ...h, [field]: value } : h));
    };

    const deleteHeader = (id: string) => {
        setHeaders(prev => prev.filter(h => h.id !== id));
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-base-100 dark:bg-base-200-dark p-6 rounded-xl shadow-2xl w-full max-w-2xl" onClick={e => e.stopPropagation()}>
                <h2 className="text-xl font-bold mb-4 text-primary dark:text-primary-light">
                    Print Header Setup
                </h2>
                <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
                    {headers.map((header) => (
                        <div key={header.id} className="flex items-center gap-2 p-2 bg-base-200 dark:bg-base-100-dark rounded-lg">
                            <input
                                type="text"
                                value={header.text}
                                onChange={(e) => updateHeader(header.id, 'text', e.target.value)}
                                className="flex-grow p-2 border rounded-lg bg-base-100 dark:bg-base-300-dark border-base-300 dark:border-base-200-dark text-sm"
                                placeholder="Header Text"
                            />
                            <input
                                type="number"
                                value={header.fontSize}
                                onChange={(e) => updateHeader(header.id, 'fontSize', parseInt(e.target.value, 10) || 12)}
                                className="w-20 p-2 border rounded-lg bg-base-100 dark:bg-base-300-dark border-base-300 dark:border-base-200-dark text-sm"
                                title="Font Size"
                            />
                             <label className="flex items-center gap-1.5 cursor-pointer text-sm">
                                <input
                                    type="checkbox"
                                    checked={header.bold}
                                    onChange={(e) => updateHeader(header.id, 'bold', e.target.checked)}
                                    className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                                />
                                Bold
                            </label>
                            <label className="flex items-center gap-1.5 cursor-pointer text-sm">
                                <input
                                    type="checkbox"
                                    checked={header.center}
                                    onChange={(e) => updateHeader(header.id, 'center', e.target.checked)}
                                    className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                                />
                                Center
                            </label>
                            <button onClick={() => deleteHeader(header.id)} className="p-2 rounded-full hover:bg-red-100 dark:hover:bg-red-500/20 text-red-500">
                                <TrashIcon className="w-4 h-4"/>
                            </button>
                        </div>
                    ))}
                </div>
                <button onClick={addHeader} className="mt-4 text-sm bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg">
                    Add Header Line
                </button>
                <div className="flex justify-end gap-4 pt-4 mt-4 border-t border-base-200 dark:border-base-300-dark">
                    <button type="button" onClick={onClose} className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-5 rounded-lg text-sm">Done</button>
                </div>
            </div>
        </div>
    );
};

export default PrintSetupModal;
