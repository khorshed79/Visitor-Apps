import React, { useState, useEffect } from 'react';
import { Employee } from '../types';

interface EmployeeEditModalProps {
  employee: Employee | null; // null for adding new
  onClose: () => void;
  onSave: (employee: Omit<Employee, 'id'> | Employee) => void;
  shifts: string[];
  onManageShifts: () => void;
}

const EmployeeEditModal: React.FC<EmployeeEditModalProps> = ({ employee, onClose, onSave, shifts, onManageShifts }) => {
    const [formData, setFormData] = useState({
        name: '',
        department: '',
        designation: '',
        contact: '',
        email: '',
        photo: '',
        shift: shifts[0] || 'Day',
    });

    useEffect(() => {
        if (employee) {
            setFormData({
                name: employee.name,
                department: employee.department,
                designation: employee.designation,
                contact: employee.contact,
                email: employee.email,
                photo: employee.photo || '',
                shift: employee.shift || (shifts[0] || 'Day'),
            });
        } else {
             setFormData({ name: '', department: '', designation: '', contact: '', email: '', photo: '', shift: shifts[0] || 'Day' });
        }
    }, [employee, shifts]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name || !formData.department || !formData.designation) {
            alert("Name, Department, and Designation are required.");
            return;
        }

        if (employee) {
            onSave({ ...employee, ...formData });
        } else {
            onSave(formData);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-base-100 dark:bg-base-200-dark p-6 rounded-xl shadow-2xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
                <h2 className="text-xl font-bold mb-4 text-primary dark:text-primary-light">
                    {employee ? 'Edit Employee' : 'Add New Employee'}
                </h2>
                <form onSubmit={handleSubmit} className="space-y-4 text-sm">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="font-semibold text-xs">Full Name *</label>
                            <input type="text" name="name" value={formData.name} onChange={handleChange} required className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark" />
                        </div>
                         <div>
                            <label className="font-semibold text-xs">Department *</label>
                            <input type="text" name="department" value={formData.department} onChange={handleChange} required className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark" />
                        </div>
                    </div>
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                         <div>
                            <label className="font-semibold text-xs">Designation *</label>
                            <input type="text" name="designation" value={formData.designation} onChange={handleChange} required className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark" />
                        </div>
                        <div>
                             <label className="font-semibold text-xs flex justify-between">
                                <span>Shift</span>
                                <button type="button" onClick={onManageShifts} className="text-xs text-secondary hover:underline">Manage</button>
                            </label>
                             <select name="shift" value={formData.shift} onChange={handleChange} className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark">
                                {shifts.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                    </div>
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                         <div>
                            <label className="font-semibold text-xs">Contact Number</label>
                            <input type="text" name="contact" value={formData.contact} onChange={handleChange} className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark" />
                        </div>
                         <div>
                            <label className="font-semibold text-xs">Email Address</label>
                            <input type="email" name="email" value={formData.email} onChange={handleChange} className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark" />
                        </div>
                    </div>
                     <div>
                        <label className="font-semibold text-xs">Photo URL</label>
                        <input type="text" name="photo" value={formData.photo} onChange={handleChange} placeholder="https://..." className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark" />
                    </div>
                    <div className="flex justify-end gap-4 pt-4 border-t border-base-200 dark:border-base-300-dark">
                        <button type="button" onClick={onClose} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg text-sm">Cancel</button>
                        <button type="submit" className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded-lg text-sm">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EmployeeEditModal;