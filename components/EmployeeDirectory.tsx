import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Employee, AttendanceRecord, AttendanceEntry, AttendanceStatus, PrintHeader } from '../types';
import { PencilIcon, TrashIcon, DocumentArrowDownIcon, DocumentArrowUpIcon, UserPlusIcon, UserMinusIcon, CalendarDaysIcon, ArrowUpIcon, ArrowDownIcon, PrinterIcon, Cog6ToothIcon } from './icons/IconComponents';
import EmployeeEditModal from './EmployeeEditModal';
import StatsCard from './StatsCard';
import PrintSetupModal from './PrintSetupModal';
import ManageShiftsModal from './ManageShiftsModal';

interface EmployeeDirectoryProps {
  employees: Employee[];
  attendance: AttendanceRecord;
  shifts: string[];
  onUpdateAttendance: (date: Date, employeeId: number, entry: AttendanceEntry) => void;
  onSaveAttendanceToSheet: (date: Date) => Promise<void>;
  onAddEmployee: (employee: Omit<Employee, 'id' | 'isAvailable'>) => void;
  onUpdateEmployee: (employee: Employee) => void;
  onDeleteEmployee: (employeeId: number) => void;
  onImportEmployees: (employees: Omit<Employee, 'id' | 'isAvailable'>[]) => void;
  onAddShift: (shift: string) => void;
  onDeleteShift: (shift: string) => void;
  showToast: (message: string, type?: 'success' | 'error') => void;
}

const EmployeeDirectory: React.FC<EmployeeDirectoryProps> = (props) => {
    const { employees, attendance, shifts, onUpdateAttendance, onSaveAttendanceToSheet, onAddEmployee, onUpdateEmployee, onDeleteEmployee, onImportEmployees, onAddShift, onDeleteShift, showToast } = props;

    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<AttendanceStatus | 'all'>('all');
    const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isPrintSetupModalOpen, setIsPrintSetupModalOpen] = useState(false);
    const [isManageShiftsModalOpen, setIsManageShiftsModalOpen] = useState(false);
    const importInputRef = useRef<HTMLInputElement>(null);
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [isSummaryVisible, setIsSummaryVisible] = useState(true);
    const [printHeaders, setPrintHeaders] = useState<PrintHeader[]>([
        { id: 'h1', text: 'Jabed Agro Food Processing Ltd.', fontSize: 18, bold: true, center: true },
        { id: 'h2', text: 'Daily Employee Attendance Summary', fontSize: 16, bold: false, center: true },
    ]);


    const dateKey = selectedDate.toISOString().split('T')[0];
    const attendanceForDate = attendance[dateKey] || {};
    
    // Effect to initialize attendance for the selected day if it doesn't exist
    useEffect(() => {
        const todayKey = selectedDate.toISOString().split('T')[0];
        if (!attendance[todayKey] && employees.length > 0) {
            employees.forEach(emp => {
                onUpdateAttendance(selectedDate, emp.id, { status: 'present', remarks: '' });
            });
        }
    }, [selectedDate, employees, attendance, onUpdateAttendance]);
    

    const filteredEmployees = useMemo(() => {
        return employees.filter(emp => {
            const searchMatch =
                emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                emp.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
                emp.designation.toLowerCase().includes(searchTerm.toLowerCase());
            
            if (statusFilter === 'all') {
                return searchMatch;
            }
            
            const attendanceStatus = attendanceForDate[emp.id]?.status || 'present';
            return searchMatch && attendanceStatus === statusFilter;
        });
    }, [employees, searchTerm, statusFilter, attendanceForDate]);

    const { presentCount, absentCount, leaveCount, departmentSummary } = useMemo(() => {
        let present = 0;
        let absent = 0;
        let leave = 0;
        const deptSummary: { [key: string]: { present: number, absent: number, leave: number, total: number } } = {};

        employees.forEach(emp => {
            const status = attendanceForDate[emp.id]?.status || 'present';
            if (!deptSummary[emp.department]) {
                deptSummary[emp.department] = { present: 0, absent: 0, leave: 0, total: 0 };
            }
            deptSummary[emp.department][status]++;
            deptSummary[emp.department].total++;
            
            if (status === 'present') present++;
            else if (status === 'absent') absent++;
            else if (status === 'leave') leave++;
        });

        return { presentCount: present, absentCount: absent, leaveCount: leave, departmentSummary: deptSummary };
    }, [employees, attendanceForDate]);

    const handleOpenModal = (employee: Employee | null) => {
        setEditingEmployee(employee);
        setIsEditModalOpen(true);
    };

    const handleCloseModal = () => {
        setEditingEmployee(null);
        setIsEditModalOpen(false);
    };

    const handleSave = (employeeData: Omit<Employee, 'id'> | Employee) => {
        if ('id' in employeeData) {
            onUpdateEmployee(employeeData);
        } else {
            onAddEmployee(employeeData as Omit<Employee, 'id' | 'isAvailable'>);
        }
        handleCloseModal();
    };

    const handleExport = () => {
        const headers = ['name', 'department', 'designation', 'contact', 'email', 'shift', 'photo'];
        const csvRows = [headers.join(',')];

        const escapeCsvCell = (cell: any) => {
            if (cell === null || cell === undefined) return '';
            const str = String(cell);
            if (str.includes(',') || str.includes('"') || str.includes('\n')) {
                return `"${str.replace(/"/g, '""')}"`;
            }
            return str;
        };

        employees.forEach((emp) => {
            const row = headers.map(header => escapeCsvCell(emp[header as keyof Employee]));
            csvRows.push(row.join(','));
        });

        const csvString = csvRows.join('\n');
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `jabed-agro-employees-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast('Employees exported successfully.');
    };

    const handleImportClick = () => {
        importInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const fileExtension = file.name.split('.').pop()?.toLowerCase();
        
        const resetFileInput = () => {
            if (event.target) {
                event.target.value = '';
            }
        };

        if (fileExtension !== 'csv') {
            showToast("দয়া করে আপনার এক্সেল ফাইলটিকে CSV ফরম্যাটে সেভ করে আবার চেষ্টা করুন।", 'error');
            resetFileInput();
            return;
        }


        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const text = e.target?.result as string;
                const lines = text.split(/\r\n|\n/).filter(line => line.trim() !== '');

                if (lines.length < 2) {
                    throw new Error("CSV file is empty or has only a header.");
                }

                const headerLine = lines.shift()!;
                const headers = headerLine.split(',').map(h => h.trim().replace(/"/g, ''));

                const requiredHeaders = ['name', 'department', 'designation'];
                if (!requiredHeaders.every(h => headers.includes(h))) {
                    throw new Error(`CSV must contain at least headers: ${requiredHeaders.join(', ')}.`);
                }
                
                const parseCsvLine = (line: string): string[] => {
                    const result: string[] = [];
                    let current = '';
                    let inQuote = false;
                    for (let i = 0; i < line.length; i++) {
                        const char = line[i];
                        if (char === '"' && (i === 0 || line[i-1] !== '"')) {
                           inQuote = !inQuote;
                        } else if (char === ',' && !inQuote) {
                            result.push(current.replace(/^"|"$/g, '').replace(/""/g, '"'));
                            current = '';
                        } else {
                            current += char;
                        }
                    }
                    result.push(current.replace(/^"|"$/g, '').replace(/""/g, '"'));
                    return result;
                };

                const importedEmployees: Omit<Employee, 'id' | 'isAvailable'>[] = lines.map((line): Omit<Employee, 'id' | 'isAvailable'> | null => {
                    const values = parseCsvLine(line);
                    const employeeData: any = {};
                    headers.forEach((header, index) => {
                        if (header) {
                            employeeData[header] = values[index] || '';
                        }
                    });

                    if (!employeeData.name || !employeeData.department || !employeeData.designation) {
                        return null;
                    }

                    return {
                        name: employeeData.name,
                        department: employeeData.department,
                        designation: employeeData.designation,
                        contact: employeeData.contact || '',
                        email: employeeData.email || '',
                        shift: employeeData.shift || 'Day',
                        photo: employeeData.photo || '',
                    };
                }).filter((emp): emp is Omit<Employee, 'id' | 'isAvailable'> => emp !== null);

                onImportEmployees(importedEmployees);

            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : "An unknown error occurred during import.";
                showToast(`Import failed: ${errorMessage}`, 'error');
            } finally {
                resetFileInput();
            }
        };
        reader.readAsText(file);
    };

    const summaryTable = (
      <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
              <thead className="bg-base-200 dark:bg-base-100-dark text-xs text-gray-500 dark:text-gray-400 uppercase">
                  <tr>
                      <th className="p-2">Department</th>
                      <th className="p-2 text-center">Present</th>
                      <th className="p-2 text-center">Absent</th>
                      <th className="p-2 text-center">Leave</th>
                      <th className="p-2 text-center">Total</th>
                  </tr>
              </thead>
              <tbody className="divide-y divide-base-200 dark:divide-base-100-dark">
                  {Object.entries(departmentSummary).sort(([deptA], [deptB]) => deptA.localeCompare(deptB)).map(([dept, counts]) => {
                      const summary = counts as { present: number; absent: number; leave: number; total: number; };
                      return (
                          <tr key={dept} className="text-base-content dark:text-base-content-dark">
                              <td className="p-2 font-medium">{dept}</td>
                              <td className="p-2 text-center text-green-600 font-semibold">{summary.present}</td>
                              <td className="p-2 text-center text-red-600 font-semibold">{summary.absent}</td>
                              <td className="p-2 text-center text-orange-600 font-semibold">{summary.leave}</td>
                              <td className="p-2 text-center font-bold">{summary.total}</td>
                          </tr>
                      );
                  })}
              </tbody>
              <tfoot className="border-t-2 border-base-300 dark:border-base-100-dark text-base-content dark:text-base-content-dark">
                  <tr className="font-bold">
                      <td className="p-2">Grand Total</td>
                      <td className="p-2 text-center text-green-600">{presentCount}</td>
                      <td className="p-2 text-center text-red-600">{absentCount}</td>
                      <td className="p-2 text-center text-orange-600">{leaveCount}</td>
                      <td className="p-2 text-center">{employees.length}</td>
                  </tr>
              </tfoot>
          </table>
      </div>
    );

    return (
        <div className="p-4 space-y-4">
            <div className="bg-base-100 dark:bg-base-200-dark p-4 rounded-xl shadow-lg space-y-4">
                <div className="flex flex-wrap justify-between items-center gap-4">
                    <div>
                        <label htmlFor="attendanceDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Attendance Date</label>
                        <input
                            type="date"
                            id="attendanceDate"
                            value={selectedDate.toISOString().split('T')[0]}
                            onChange={e => setSelectedDate(new Date(e.target.value + 'T00:00:00'))}
                            className="mt-1 px-3 py-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark text-sm"
                        />
                    </div>
                     <button onClick={() => onSaveAttendanceToSheet(selectedDate)} className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded-lg text-sm flex items-center gap-2">
                        <DocumentArrowDownIcon className="w-5 h-5"/> Save Attendance to Sheet
                    </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <StatsCard title="Present" value={presentCount} icon={<UserPlusIcon className="w-5 h-5" />} color="#16a34a" />
                    <StatsCard title="Absent" value={absentCount} icon={<UserMinusIcon className="w-5 h-5" />} color="#ef4444" />
                    <StatsCard title="On Leave" value={leaveCount} icon={<CalendarDaysIcon className="w-5 h-5" />} color="#f97316" />
                </div>
                <div>
                    <div className="flex justify-between items-center mb-2 flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <h3 className="text-md font-semibold text-base-content dark:text-base-content-dark">Department Summary for {selectedDate.toLocaleDateString()}</h3>
                          <button onClick={() => setIsSummaryVisible(!isSummaryVisible)} className="p-1 rounded-full hover:bg-base-200 dark:hover:bg-base-100-dark">
                              {isSummaryVisible ? <ArrowUpIcon className="w-5 h-5" /> : <ArrowDownIcon className="w-5 h-5" />}
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                            <button onClick={() => setIsPrintSetupModalOpen(true)} className="flex items-center gap-1.5 bg-gray-500 hover:bg-gray-600 text-white font-bold py-1 px-3 rounded-lg text-xs"><Cog6ToothIcon className="w-4 h-4" /> Print Setup</button>
                            <button onClick={() => window.print()} className="flex items-center gap-1.5 bg-secondary hover:bg-secondary-dark text-white font-bold py-1 px-3 rounded-lg text-xs"><PrinterIcon className="w-4 h-4" /> Print Summary</button>
                        </div>
                    </div>
                    {isSummaryVisible && (
                        <div id="printable-summary">
                             <div className="hidden print:block text-center mb-4">
                                {printHeaders.map(h => (
                                    <p key={h.id} style={{
                                        fontSize: `${h.fontSize}px`,
                                        fontWeight: h.bold ? 'bold' : 'normal',
                                        textAlign: h.center ? 'center' : 'left',
                                    }}>
                                        {h.text}
                                    </p>
                                ))}
                                <p className="mt-2 font-semibold">Date: {selectedDate.toLocaleDateString('en-GB')}</p>
                            </div>
                            {summaryTable}
                        </div>
                    )}
                </div>
            </div>

            <div className="bg-base-100 dark:bg-base-200-dark p-4 rounded-xl shadow-lg flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex-grow w-full sm:w-auto">
                    <input
                        type="text"
                        placeholder="Search by name, department, designation..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-3 py-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark text-sm"
                    />
                </div>
                <div className="flex items-center gap-2 flex-wrap justify-end">
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value as any)}
                        className="px-3 py-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark text-sm"
                    >
                        <option value="all">All Statuses</option>
                        <option value="present">Present</option>
                        <option value="absent">Absent</option>
                        <option value="leave">On Leave</option>
                    </select>
                    <input type="file" ref={importInputRef} onChange={handleFileChange} accept=".csv" className="hidden" />
                    <button onClick={handleImportClick} className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg text-sm flex items-center gap-2">
                        <DocumentArrowUpIcon className="w-5 h-5"/> Import
                    </button>
                    <button onClick={handleExport} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg text-sm flex items-center gap-2">
                        <DocumentArrowDownIcon className="w-5 h-5"/> Export
                    </button>
                    <button
                        onClick={() => handleOpenModal(null)}
                        className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded-lg text-sm"
                    >
                        Add Employee
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredEmployees.map(emp => {
                    const currentStatus = attendanceForDate[emp.id]?.status || 'present';
                    const currentRemarks = attendanceForDate[emp.id]?.remarks || '';

                    return (
                    <div key={emp.id} className="bg-base-100 dark:bg-base-200-dark p-4 rounded-xl shadow-lg flex flex-col justify-between transition-shadow hover:shadow-xl">
                        <div>
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-4 mb-3">
                                    <img src={emp.photo || `https://i.pravatar.cc/150?u=emp${emp.id}`} alt={emp.name} className="w-16 h-16 rounded-full object-cover ring-2 ring-primary/50" />
                                    <div>
                                        <h3 className="font-bold text-base-content dark:text-base-content-dark">{emp.name}</h3>
                                        <p className="text-sm text-gray-500">{emp.designation}</p>
                                        <p className="text-xs text-gray-400">{emp.department}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1">
                                    <button onClick={() => handleOpenModal(emp)} className="p-2 rounded-full hover:bg-yellow-100 dark:hover:bg-yellow-500/20 text-yellow-500"><PencilIcon className="w-4 h-4" /></button>
                                    <button onClick={() => onDeleteEmployee(emp.id)} className="p-2 rounded-full hover:bg-red-100 dark:hover:bg-red-500/20 text-red-500"><TrashIcon className="w-4 h-4" /></button>
                                </div>
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">{emp.contact}</p>
                        </div>
                        <div className="border-t border-base-200 dark:border-base-100-dark pt-3 mt-auto space-y-2">
                            <div className="flex items-center justify-between gap-1">
                                <button onClick={() => onUpdateAttendance(selectedDate, emp.id, { status: 'present', remarks: currentRemarks })} className={`flex-1 text-xs py-1.5 rounded-md font-semibold transition-colors ${currentStatus === 'present' ? 'bg-green-600 text-white shadow' : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300'}`}>Present</button>
                                <button onClick={() => onUpdateAttendance(selectedDate, emp.id, { status: 'absent', remarks: currentRemarks })} className={`flex-1 text-xs py-1.5 rounded-md font-semibold transition-colors ${currentStatus === 'absent' ? 'bg-red-600 text-white shadow' : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300'}`}>Absent</button>
                                <button onClick={() => onUpdateAttendance(selectedDate, emp.id, { status: 'leave', remarks: currentRemarks })} className={`flex-1 text-xs py-1.5 rounded-md font-semibold transition-colors ${currentStatus === 'leave' ? 'bg-yellow-500 text-white shadow' : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300'}`}>Leave</button>
                            </div>
                             <input
                                type="text"
                                placeholder="Remarks..."
                                value={currentRemarks}
                                onChange={(e) => onUpdateAttendance(selectedDate, emp.id, { status: currentStatus, remarks: e.target.value })}
                                className="w-full text-xs p-1.5 rounded-md border bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-300-dark focus:ring-1 focus:ring-primary focus:outline-none"
                            />
                        </div>
                    </div>
                )})}
            </div>

            {isEditModalOpen && (
                <EmployeeEditModal
                    employee={editingEmployee}
                    onClose={handleCloseModal}
                    onSave={handleSave}
                    shifts={shifts}
                    onManageShifts={() => setIsManageShiftsModalOpen(true)}
                />
            )}
            {isPrintSetupModalOpen && (
                <PrintSetupModal
                    headers={printHeaders}
                    setHeaders={setPrintHeaders}
                    onClose={() => setIsPrintSetupModalOpen(false)}
                />
            )}
            {isManageShiftsModalOpen && (
                <ManageShiftsModal
                    shifts={shifts}
                    onClose={() => setIsManageShiftsModalOpen(false)}
                    onAddShift={onAddShift}
                    onDeleteShift={onDeleteShift}
                />
            )}
        </div>
    );
};

export default EmployeeDirectory;