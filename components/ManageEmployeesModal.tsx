import React, { useState } from 'react';
import { Employee } from '../types';
import { TrashIcon } from './icons/IconComponents';

interface ManageEmployeesModalProps {
  employees: Employee[];
  onClose: () => void;
  onAddEmployee: (employee: Omit<Employee, 'id' | 'isAvailable'>) => void;
  onDeleteEmployee: (employeeId: number) => void;
}

const ManageEmployeesModal: React.FC<ManageEmployeesModalProps> = ({ employees, onClose, onAddEmployee, onDeleteEmployee }) => {
    const [newEmployee, setNewEmployee] = useState({
        name: '',
        department: '',
        designation: '',
        contact: '',
        email: '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setNewEmployee(prev => ({...prev, [name]: value}));
    };

    const handleAdd = () => {
        if (!newEmployee.name || !newEmployee.department || !newEmployee.designation) {
            alert('Please provide at least name, department, and designation.');
            return;
        }
        onAddEmployee(newEmployee);
        setNewEmployee({ name: '', department: '', designation: '', contact: '', email: '' });
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 transition-opacity" onClick={onClose}>
            <div className="bg-base-100 dark:bg-base-200-dark p-8 rounded-xl shadow-2xl w-full max-w-3xl relative" onClick={e => e.stopPropagation()}>
                <h2 className="text-2xl font-bold mb-6 text-primary dark:text-primary-light">Manage Employees</h2>

                <div className="max-h-[40vh] overflow-y-auto mb-6 pr-2">
                    <ul className="space-y-2">
                        {employees.map(emp => (
                            <li key={emp.id} className="flex justify-between items-center bg-base-200 dark:bg-base-100-dark p-3 rounded-lg">
                                <div>
                                    <p className="font-semibold">{emp.name}</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">{emp.designation}, {emp.department}</p>
                                </div>
                                <button onClick={() => onDeleteEmployee(emp.id)} className="p-2 rounded-full hover:bg-red-100 dark:hover:bg-red-500/20 text-red-500"><TrashIcon /></button>
                            </li>
                        ))}
                    </ul>
                </div>
                
                <div className="border-t pt-6">
                    <h3 className="text-lg font-semibold mb-4">Add New Employee</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input type="text" name="name" value={newEmployee.name} onChange={handleChange} placeholder="Full Name" className="p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark" />
                        <input type="text" name="department" value={newEmployee.department} onChange={handleChange} placeholder="Department" className="p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark" />
                        <input type="text" name="designation" value={newEmployee.designation} onChange={handleChange} placeholder="Designation" className="p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark" />
                        <input type="text" name="contact" value={newEmployee.contact} onChange={handleChange} placeholder="Contact No." className="p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark" />
                        <input type="email" name="email" value={newEmployee.email} onChange={handleChange} placeholder="Email" className="p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark md:col-span-2" />
                    </div>
                     <button onClick={handleAdd} className="mt-4 w-full bg-secondary hover:bg-secondary-dark text-white font-bold py-2 px-4 rounded-lg">Add Employee</button>
                </div>


                <div className="flex justify-end space-x-4 mt-8">
                    <button onClick={onClose} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-6 rounded-lg transition-colors">Close</button>
                </div>
            </div>
        </div>
    );
};

export default ManageEmployeesModal;