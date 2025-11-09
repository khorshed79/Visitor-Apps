import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import AddVisitorForm from './components/AddVisitorForm';
import VisitorList from './components/VisitorList';
import ManageCategories from './components/ManageCategories';
import VisitorTimeCard from './components/VisitorTimeCard';
import TimeEditModal from './components/TimeEditModal';
import VisitorEditModal from './components/VisitorEditModal';
import VisitorHistoryDetailModal from './components/VisitorHistoryDetailModal';
import QRCodeModal from './components/QRCodeModal';
import CardModal from './components/CardModal';
import Settings from './components/Settings';
import EmployeeDirectory from './components/EmployeeDirectory';
import Reports from './components/Reports';
import { View, Visitor, VisitorStatus, VisitorCategory, CategoryVisitor, Employee, AppSettings, AttendanceRecord, AttendanceEntry } from './types';
import { INITIAL_VISITORS, INITIAL_CATEGORIES, INITIAL_EMPLOYEES, INITIAL_VISIT_PURPOSES, INITIAL_SHIFTS } from './constants';

interface ToastMessage {
  id: number;
  message: string;
  type: 'success' | 'error';
  exiting: boolean;
}

const App: React.FC = () => {
    const [theme, setTheme] = useState<'light' | 'dark'>(() => (localStorage.getItem('theme') as 'light' | 'dark') || 'light');
    const [currentView, setCurrentView] = useState<View>('dashboard');
    const [visitors, setVisitors] = useState<Visitor[]>([]);
    const [categories, setCategories] = useState<VisitorCategory[]>([]);
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [visitPurposes, setVisitPurposes] = useState<string[]>([]);
    const [shifts, setShifts] = useState<string[]>([]);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isTimeEditModalOpen, setIsTimeEditModalOpen] = useState(false);
    const [editingVisitor, setEditingVisitor] = useState<Visitor | null>(null);
    const [isVisitorEditModalOpen, setIsVisitorEditModalOpen] = useState(false);
    const [editingVisitorForPunch, setEditingVisitorForPunch] = useState<Visitor | null>(null);
    const [isVisitorHistoryDetailModalOpen, setIsVisitorHistoryDetailModalOpen] = useState(false);
    const [selectedVisitorForHistory, setSelectedVisitorForHistory] = useState<Visitor | null>(null);
    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const [qrCodeVisitor, setQrCodeVisitor] = useState<Visitor | null>(null);
    const [generatedCardInfo, setGeneratedCardInfo] = useState<{ visitor: Visitor, cardImage: string } | null>(null);
    const [viewingCardVisitor, setViewingCardVisitor] = useState<Visitor | null>(null);
    const [attendance, setAttendance] = useState<AttendanceRecord>({});

    
    const [settings, setSettings] = useState<AppSettings>({
      googleSheetUrl: '',
      isSheetsEnabled: false,
    });

    const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message, type, exiting: false }]);
        setTimeout(() => {
            setToasts(prev => prev.map(t => t.id === id ? { ...t, exiting: true } : t));
            setTimeout(() => {
                setToasts(prev => prev.filter(toast => toast.id !== id));
            }, 500);
        }, 3000);
    }, []);

    const updateVisitors = useCallback((newVisitors: Visitor[] | ((prev: Visitor[]) => Visitor[])) => {
        setVisitors(prev => {
            const updated = typeof newVisitors === 'function' ? newVisitors(prev) : newVisitors;
            localStorage.setItem('visitors', JSON.stringify(updated));
            return updated;
        });
    }, []);

    const updateCategories = useCallback((newCategories: VisitorCategory[] | ((prev: VisitorCategory[]) => VisitorCategory[])) => {
        setCategories(prev => {
            const updated = typeof newCategories === 'function' ? newCategories(prev) : newCategories;
            localStorage.setItem('categories', JSON.stringify(updated));
            return updated;
        });
    }, []);

    const updateEmployees = useCallback((newEmployees: Employee[] | ((prev: Employee[]) => Employee[])) => {
        setEmployees(prev => {
            const updated = typeof newEmployees === 'function' ? newEmployees(prev) : newEmployees;
            localStorage.setItem('employees', JSON.stringify(updated));
            return updated;
        });
    }, []);

    const updateVisitPurposes = useCallback((newPurposes: string[] | ((prev: string[]) => string[])) => {
        setVisitPurposes(prev => {
            const updated = typeof newPurposes === 'function' ? newPurposes(prev) : newPurposes;
            localStorage.setItem('visitPurposes', JSON.stringify(updated));
            return updated;
        });
    }, []);

    const updateShifts = useCallback((newShifts: string[] | ((prev: string[]) => string[])) => {
        setShifts(prev => {
            const updated = typeof newShifts === 'function' ? newShifts(prev) : newShifts;
            localStorage.setItem('shifts', JSON.stringify(updated));
            return updated;
        });
    }, []);
    
    const updateSettings = useCallback((newSettings: AppSettings | ((prev: AppSettings) => AppSettings)) => {
        setSettings(prev => {
            const updated = typeof newSettings === 'function' ? newSettings(prev) : newSettings;
            localStorage.setItem('appSettings', JSON.stringify(updated));
            return updated;
        });
        showToast('Settings saved successfully!');
    }, [showToast]);

    const updateAttendance = useCallback((date: Date, employeeId: number, entry: AttendanceEntry) => {
        const dateKey = date.toISOString().split('T')[0];
        setAttendance(prev => {
            // Create a new object for the day's attendance records to avoid mutation
            const newAttendanceRecordForDate = { ...(prev[dateKey] || {}), [employeeId]: entry };
            // Create a new top-level attendance object
            const newAttendance = { ...prev, [dateKey]: newAttendanceRecordForDate };
            localStorage.setItem('attendance', JSON.stringify(newAttendance));
            return newAttendance;
        });
    }, []);

    useEffect(() => {
        const loadData = () => {
            try {
                const savedVisitors = localStorage.getItem('visitors');
                if (savedVisitors) {
                    setVisitors(JSON.parse(savedVisitors).map((v: any) => ({
                        ...v,
                        entryTime: new Date(v.entryTime),
                        exitTime: v.exitTime ? new Date(v.exitTime) : undefined,
                        expectedExitTime: v.expectedExitTime ? new Date(v.expectedExitTime) : new Date(),
                    })));
                } else {
                    setVisitors(INITIAL_VISITORS);
                }

                const savedCategories = localStorage.getItem('categories');
                if (savedCategories) {
                    setCategories(JSON.parse(savedCategories));
                } else {
                    setCategories(INITIAL_CATEGORIES);
                }

                const savedEmployees = localStorage.getItem('employees');
                if (savedEmployees) {
                    setEmployees(JSON.parse(savedEmployees));
                } else {
                    setEmployees(INITIAL_EMPLOYEES);
                }
                
                const savedPurposes = localStorage.getItem('visitPurposes');
                if (savedPurposes) {
                    setVisitPurposes(JSON.parse(savedPurposes));
                } else {
                    setVisitPurposes(INITIAL_VISIT_PURPOSES);
                }

                const savedShifts = localStorage.getItem('shifts');
                if (savedShifts) {
                    setShifts(JSON.parse(savedShifts));
                } else {
                    setShifts(INITIAL_SHIFTS);
                }

                const savedSettings = localStorage.getItem('appSettings');
                if (savedSettings) {
                    setSettings(JSON.parse(savedSettings));
                }
                
                const savedAttendance = localStorage.getItem('attendance');
                if (savedAttendance) {
                    setAttendance(JSON.parse(savedAttendance));
                }

            } catch (error) {
                console.error("Error loading data from localStorage:", error);
                // Fallback to initial data if parsing fails
                setVisitors(INITIAL_VISITORS);
                setCategories(INITIAL_CATEGORIES);
                setEmployees(INITIAL_EMPLOYEES);
                setVisitPurposes(INITIAL_VISIT_PURPOSES);
                setShifts(INITIAL_SHIFTS);
            }
        };
        loadData();
    }, []);

    useEffect(() => {
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light');
    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
    const setView = (view: View) => {
        setCurrentView(view);
        if (window.innerWidth < 1024) {
             setIsSidebarOpen(false);
        }
    };

    const generateVisitorCard = useCallback(async (visitor: Visitor): Promise<string> => {
        return new Promise<string>((resolve, reject) => {
            const canvas = document.createElement('canvas');
            canvas.width = 500;
            canvas.height = 300;
            const ctx = canvas.getContext('2d');
            if (!ctx) return reject('Could not get canvas context');

            // Background
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            const primaryColor = '#16a34a';

            // Header band
            ctx.fillStyle = primaryColor;
            ctx.fillRect(0, 0, canvas.width, 50);

            // Header text
            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 24px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('VISITOR PASS', canvas.width / 2, 35);

            // Photo area
            const photoX = 20;
            const photoY = 70;
            const photoSize = 120;
            ctx.strokeStyle = '#DDDDDD';
            ctx.lineWidth = 1;
            ctx.strokeRect(photoX, photoY, photoSize, photoSize);
            
            const img = new Image();
            img.crossOrigin = 'Anonymous'; 
            
            const drawPlaceholderAndResolve = () => {
                const placeholderSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#cccccc"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>`;
                const placeholderUrl = `data:image/svg+xml;base64,${btoa(placeholderSvg)}`;
                const placeholderImg = new Image();
                placeholderImg.onload = () => {
                    ctx.drawImage(placeholderImg, photoX + 10, photoY + 10, photoSize - 20, photoSize - 20);
                    finishDrawing();
                    resolve(canvas.toDataURL('image/png'));
                };
                placeholderImg.onerror = () => {
                    ctx.fillStyle = '#E0E0E0';
                    ctx.fillRect(photoX, photoY, photoSize, photoSize);
                    finishDrawing();
                    resolve(canvas.toDataURL('image/png'));
                };
                placeholderImg.src = placeholderUrl;
            };

            img.onload = () => {
                ctx.drawImage(img, photoX, photoY, photoSize, photoSize);
                finishDrawing();
                resolve(canvas.toDataURL('image/png'));
            };
            
            img.onerror = () => {
                console.warn("Failed to load visitor image for card. Using placeholder.");
                drawPlaceholderAndResolve();
            };
            
            img.src = visitor.photo || 'invalid-url';

            function finishDrawing() {
                // Details
                const detailsX = photoX + photoSize + 20;
                let currentY = 85;
                ctx.textAlign = 'left';

                // Name
                ctx.fillStyle = '#000000';
                ctx.font = 'bold 26px Arial';
                ctx.fillText(visitor.fullName, detailsX, currentY, 300);
                currentY += 40;

                // Company
                ctx.fillStyle = '#555555';
                ctx.font = '16px Arial';
                ctx.fillText(visitor.companyName, detailsX, currentY, 300);
                currentY += 30;

                const employee = employees.find(e => e.id === visitor.personToMeetId);
                
                const renderDetailLine = (label: string, value: string) => {
                    ctx.fillStyle = '#000000';
                    ctx.font = 'bold 15px Arial';
                    ctx.fillText(label, detailsX, currentY);
                    ctx.fillStyle = '#555555';
                    ctx.font = '15px Arial';
                    ctx.fillText(value, detailsX + 90, currentY, 200);
                    currentY += 25;
                }

                renderDetailLine('Visitor ID:', String(visitor.visitorId || 'N/A'));
                renderDetailLine('To Meet:', employee?.name || 'N/A');
                renderDetailLine('Purpose:', visitor.purpose);
                
                // Footer band
                ctx.fillStyle = primaryColor;
                ctx.fillRect(0, canvas.height - 20, canvas.width, 20);
                
                // Date
                ctx.fillStyle = '#FFFFFF';
                ctx.font = '12px Arial';
                ctx.textAlign = 'left';
                ctx.fillText(visitor.entryTime.toLocaleDateString('en-GB'), 10, canvas.height - 6);

                // Company Name in footer
                ctx.textAlign = 'right';
                ctx.fillText('Jabed Agro Food Processing Ltd.', canvas.width - 10, canvas.height - 6);
            }
        });
    }, [employees]);


    const sendToGoogleSheets = async (visitor: Visitor) => {
        if (!settings.isSheetsEnabled || !settings.googleSheetUrl) return;

        const employee = employees.find(e => e.id === visitor.personToMeetId);
        const category = categories.find(c => c.id === visitor.categoryId);

        const durationMs = visitor.exitTime ? visitor.exitTime.getTime() - visitor.entryTime.getTime() : 0;
        const hours = Math.floor(durationMs / 3600000);
        const minutes = Math.floor((durationMs % 3600000) / 60000);
        const durationStr = visitor.exitTime ? `${hours}h ${minutes}m` : 'N/A';

        const payload = {
            'Timestamp': new Date().toLocaleString('en-US', { timeZone: 'Asia/Dhaka' }),
            'Visitor ID': visitor.visitorId || 'N/A',
            'Full Name': visitor.fullName,
            'Mobile Number': visitor.mobileNumber,
            'Company': visitor.companyName,
            'Vehicle Number': visitor.vehicleNumber || 'N/A',
            'Meeting With': employee?.name || 'N/A',
            'Department': employee?.department || 'N/A',
            'Department Contact': visitor.departmentContact || employee?.contact || 'N/A',
            'Purpose': visitor.purpose,
            'Category': category?.name || 'N/A',
            'Entry Time': visitor.entryTime.toLocaleString('en-US', { timeZone: 'Asia/Dhaka' }),
            'Exit Time': visitor.exitTime ? visitor.exitTime.toLocaleString('en-US', { timeZone: 'Asia/Dhaka' }) : 'N/A',
            'Duration': durationStr,
            'Status': visitor.status,
            'Items Carried': visitor.itemsCarried || 'N/A',
            'Voucher Details': visitor.voucherDetails || 'N/A',
            'Other Info': visitor.otherInfo || 'N/A',
            'Photo': visitor.photo ? visitor.photo.split(',')[1] : '',
        };
        
        try {
            await fetch(settings.googleSheetUrl, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        } catch (error) {
            console.error("Failed to send data to Google Sheets:", error);
            showToast("Failed to sync with Google Sheets.", "error");
        }
    };
    
    const handleAddVisitor = async (visitor: Visitor): Promise<boolean> => {
        const categoryVisitorId = `cv-${visitor.id}`;
        const visitorWithIds = { ...visitor, categoryVisitorId };
        
        // Add visitor first to make UI responsive
        updateVisitors(prev => [visitorWithIds, ...prev]);

        // Add to category list
        const newCategoryVisitor: CategoryVisitor = {
            id: categoryVisitorId, name: visitor.fullName,
            photo: visitor.photo || '', dateAdded: visitor.entryTime,
        };
        updateCategories(prev => prev.map(cat => {
            if (cat.id === visitor.categoryId && !cat.visitors.some(v => v.id === categoryVisitorId)) {
                return { ...cat, visitors: [newCategoryVisitor, ...cat.visitors] };
            }
            return cat;
        }));
        
        // Generate card and update record
        let cardImage = '';
        try {
            cardImage = await generateVisitorCard(visitorWithIds);
        } catch (error) {
            console.error("Error generating visitor card:", error);
            showToast("Visitor added, but failed to generate ID card.", "error");
            // The process continues even if card generation fails
        }
        
        const finalVisitor = { ...visitorWithIds, visitorCardImage: cardImage || undefined };
        updateVisitors(prev => prev.map(v => v.id === visitor.id ? finalVisitor : v));
        
        if (cardImage) {
            setGeneratedCardInfo({ visitor: finalVisitor, cardImage });
        }
        
        await sendToGoogleSheets(finalVisitor);
        
        showToast('Visitor added successfully!');
        return true;
    };

    const handleUpdateVisitor = async (updatedVisitor: Visitor): Promise<boolean> => {
        let finalVisitor = { ...updatedVisitor };
        try {
            const originalVisitor = visitors.find(v => v.id === updatedVisitor.id);
            let newCardImage = originalVisitor?.visitorCardImage;

            const needsNewCard = originalVisitor && (
                originalVisitor.photo !== updatedVisitor.photo || 
                originalVisitor.fullName !== updatedVisitor.fullName || 
                originalVisitor.companyName !== updatedVisitor.companyName || 
                originalVisitor.visitorId !== updatedVisitor.visitorId
            );

            if (needsNewCard) {
                newCardImage = await generateVisitorCard(updatedVisitor);
            }
            finalVisitor.visitorCardImage = newCardImage;
        } catch (error) {
            console.error("Failed to regenerate visitor card on update:", error);
            showToast("Details updated, but failed to regenerate ID card.", "error");
        }

        updateVisitors(prev => prev.map(v => v.id === finalVisitor.id ? finalVisitor : v));
        
        updateCategories(prev => prev.map(cat => {
            const visitorInCategory = cat.visitors.find(cv => cv.id === finalVisitor.categoryVisitorId);
            if(visitorInCategory) {
                const updatedVisitors = cat.visitors.map(cv => 
                    cv.id === finalVisitor.categoryVisitorId ? { ...cv, name: finalVisitor.fullName, photo: finalVisitor.photo || '' } : cv
                );
                return { ...cat, visitors: updatedVisitors };
            }
            return cat;
        }));

        showToast('Visitor details updated successfully!');
        setIsVisitorEditModalOpen(false);
        return true;
    };
    
    const handleDeleteVisitor = (visitorId: string) => {
        if (window.confirm("Are you sure you want to delete this visitor record? This action cannot be undone.")) {
            const visitorToDelete = visitors.find(v => v.id === visitorId);
            if (!visitorToDelete) return;
            
            updateVisitors(prev => prev.filter(v => v.id !== visitorId));
            updateCategories(prev => prev.map(cat => (cat.id === visitorToDelete.categoryId) ? { ...cat, visitors: cat.visitors.filter(v => v.id !== visitorToDelete.categoryVisitorId) } : cat));

            showToast('Visitor deleted.');
            setIsVisitorEditModalOpen(false);
            if (editingVisitor?.id === visitorId) setEditingVisitor(null);
        }
    };
    
    const handleCheckout = (visitorId: string) => {
        updateVisitors(prev => prev.map(v => {
            if (v.id === visitorId) {
                const checkedOutVisitor = { ...v, exitTime: new Date(), status: VisitorStatus.Exited };
                sendToGoogleSheets(checkedOutVisitor);
                return checkedOutVisitor;
            }
            return v;
        }));
        showToast('Visitor checked out successfully.');
    };

    const handleQuickCheckIn = (visitor: Visitor) => {
        const nextId = visitors.reduce((max, v) => (v.visitorId && v.visitorId > max) ? v.visitorId : max, 0) + 1;
        const newVisitorRecord: Visitor = {
            ...visitor, id: `V${Date.now()}`, visitorId: nextId,
            entryTime: new Date(), expectedExitTime: new Date(Date.now() + 8 * 60 * 60 * 1000),
            exitTime: undefined, status: VisitorStatus.Inside,
        };
        handleAddVisitor(newVisitorRecord);
        showToast(`${visitor.fullName} checked in successfully.`);
    };
    
    const getWhatsAppDetails = (visitor: Visitor) => {
        const employee = employees.find(e => e.id === visitor.personToMeetId);
        if (!employee) {
            showToast('Could not find employee to notify.', 'error');
            return null;
        }
        const contact = visitor.departmentContact || employee.contact;
        if (!contact) {
            showToast(`No contact number for ${employee.name}.`, 'error');
            return null;
        }
        
        const cleanContact = contact.replace(/\D/g, '');
        const whatsappNumber = cleanContact.startsWith('880') ? cleanContact : `880${cleanContact.substring(cleanContact.length - 10)}`;
        
        const message = `Dear ${employee.name},\n\nA visitor has arrived to meet you.\n\n*Visitor Details:*\n- *Name:* ${visitor.fullName}\n- *Company:* ${visitor.companyName}\n- *Purpose:* ${visitor.purpose}\n\nPlease come to the reception to receive your guest.\n\nThank you,\nFront Desk - Jabed Agro`;
        
        return { whatsappNumber, message };
    };

    const handleSaveTime = (visitorId: string, entryTime: Date, exitTime: Date | undefined) => {
        updateVisitors(prev => prev.map(v => v.id === visitorId ? { ...v, entryTime, exitTime, status: exitTime ? VisitorStatus.Exited : VisitorStatus.Inside } : v));
        showToast('Visitor time updated.');
        setIsTimeEditModalOpen(false);
        setEditingVisitorForPunch(null);
    };

    // Category handlers
    const handleAddCategory = (name: string) => {
        updateCategories(prev => [...prev, { id: `cat${Date.now()}`, name, visitors: [] }]);
        showToast('Category added.');
    };
    const handleDeleteCategory = (id: string) => {
        if(visitors.some(v => v.categoryId === id)) {
            showToast("Cannot delete category with associated visitors.", 'error');
            return;
        }
        updateCategories(prev => prev.filter(c => c.id !== id));
        showToast('Category deleted.');
    };
    const handleAddVisitorToCategory = (categoryId: string, visitor: { name: string; photo: string; }) => {
        updateCategories(prev => prev.map(c => c.id === categoryId ? { ...c, visitors: [...c.visitors, { ...visitor, id: `cv${Date.now()}`, dateAdded: new Date() }] } : c));
        showToast('Visitor added to category.');
    };
    const handleDeleteVisitorFromCategory = (categoryId: string, visitorId: string) => {
        updateCategories(prev => prev.map(c => c.id === categoryId ? { ...c, visitors: c.visitors.filter(v => v.id !== visitorId) } : c));
        showToast('Visitor removed from category.');
    };
    const handleUpdateVisitorInCategory = (categoryId: string, updatedVisitor: CategoryVisitor) => {
        updateCategories(prev => prev.map(c => c.id === categoryId ? { ...c, visitors: c.visitors.map(v => v.id === updatedVisitor.id ? updatedVisitor : v) } : c));
        showToast('Visitor updated in category.');
    };
    const handleReorderVisitorInCategory = (categoryId: string, visitorId: string, direction: 'up' | 'down') => {
        updateCategories(prev => prev.map(cat => {
            if (cat.id !== categoryId) return cat;
            const index = cat.visitors.findIndex(v => v.id === visitorId);
            if (index === -1) return cat;
            const newIndex = direction === 'up' ? index - 1 : index + 1;
            if (newIndex < 0 || newIndex >= cat.visitors.length) return cat;
            const newVisitors = [...cat.visitors];
            [newVisitors[index], newVisitors[newIndex]] = [newVisitors[newIndex], newVisitors[index]];
            return { ...cat, visitors: newVisitors };
        }));
    };
    const handleReorderCategory = (categoryId: string, direction: 'up' | 'down') => {
        setCategories(prev => {
            const index = prev.findIndex(c => c.id === categoryId);
            if ((direction === 'up' && index === 0) || (direction === 'down' && index === prev.length - 1)) return prev;
            const newIndex = direction === 'up' ? index - 1 : index + 1;
            const newCategories = [...prev];
            [newCategories[index], newCategories[newIndex]] = [newCategories[newIndex], newCategories[index]];
            localStorage.setItem('categories', JSON.stringify(newCategories));
            return newCategories;
        });
    };

    // Employee handlers
    const handleAddEmployee = (employeeData: Omit<Employee, 'id' | 'isAvailable'>) => {
        const newEmployee: Employee = { ...employeeData, id: Date.now(), isAvailable: true };
        updateEmployees(prev => [newEmployee, ...prev]);
        showToast('Employee added.');
    };
    const handleUpdateEmployee = (updatedEmployee: Employee) => {
        updateEmployees(prev => prev.map(e => e.id === updatedEmployee.id ? updatedEmployee : e));
        showToast('Employee updated.');
    };
    const handleDeleteEmployee = (employeeId: number) => {
        if(visitors.some(v => v.personToMeetId === employeeId)) {
            showToast("Cannot delete employee who has visitor records.", 'error');
            return;
        }
        updateEmployees(prev => prev.filter(e => e.id !== employeeId));
        showToast('Employee deleted.');
    };
    const handleImportEmployees = (importedEmployees: Omit<Employee, 'id' | 'isAvailable'>[]) => {
        if (!importedEmployees.length) {
            showToast('No new employees found in the file.', 'error');
            return;
        }

        const newEmployeesWithIds: Employee[] = importedEmployees.map((emp, index) => ({
            ...emp,
            id: Date.now() + index,
            isAvailable: true,
        }));

        // Filter out duplicates based on email (if present) or name+department combo
        const uniqueNewEmployees = newEmployeesWithIds.filter(newEmp => 
            !employees.some(existingEmp => {
                const sameEmail = newEmp.email && existingEmp.email && newEmp.email.toLowerCase() === existingEmp.email.toLowerCase();
                const sameNameAndDept = newEmp.name.toLowerCase() === existingEmp.name.toLowerCase() && newEmp.department.toLowerCase() === existingEmp.department.toLowerCase();
                return sameEmail || sameNameAndDept;
            })
        );
        
        const skippedCount = newEmployeesWithIds.length - uniqueNewEmployees.length;

        if (uniqueNewEmployees.length > 0) {
            updateEmployees(prev => [...uniqueNewEmployees, ...prev]);
            showToast(`${uniqueNewEmployees.length} employees imported successfully.`, 'success');
            if (skippedCount > 0) {
                setTimeout(() => showToast(`${skippedCount} duplicate employee(s) were skipped.`), 500);
            }
        } else if (skippedCount > 0) {
            showToast(`Import finished. ${skippedCount} duplicate employee(s) were skipped.`, 'success');
        } else {
            showToast('No new employees to import.', 'success');
        }
    };
    
    const handleSaveAttendanceToSheet = async (date: Date) => {
        if (!settings.isSheetsEnabled || !settings.googleSheetUrl) {
            showToast('Please set and enable the Google Sheet URL in Settings first.', 'error');
            return;
        }
        
        const dateKey = date.toISOString().split('T')[0];
        const attendanceForDay = attendance[dateKey] || {};

        const dataToSend = employees.map((emp, index) => {
            const attendanceStatus = attendanceForDay[emp.id] || { status: 'present', remarks: '' };
            return {
                sl: index + 1,
                date: date.toLocaleDateString('en-CA'), // YYYY-MM-DD
                employeeName: emp.name,
                department: emp.department,
                designation: emp.designation,
                shift: emp.shift || 'N/A',
                mobile: emp.contact,
                email: emp.email,
                status: attendanceStatus.status.charAt(0).toUpperCase() + attendanceStatus.status.slice(1),
                remarks: attendanceStatus.remarks || '',
            };
        });

        if (dataToSend.length === 0) {
            showToast('No attendance data to save for this date.', 'error');
            return;
        }

        showToast('Saving to Google Sheets...');

        try {
            await fetch(settings.googleSheetUrl, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(dataToSend)
            });
            // no-cors means we can't read the response, but we can assume success if no network error
            showToast('Attendance data saved to Google Sheets successfully!', 'success');
        } catch (error) {
            console.error("Failed to send attendance data to Google Sheets:", error);
            showToast("Failed to save attendance data. Check console for details.", "error");
        }
    };


    // Purpose handlers
    const handleAddPurpose = (purpose: string) => {
        updateVisitPurposes(prev => [...prev, purpose]);
        showToast('Visit purpose added.');
    };
    const handleDeletePurpose = (purpose: string) => {
        if(visitors.some(v => v.purpose === purpose)) {
            showToast("Cannot delete purpose that is in use.", 'error');
            return;
        }
        updateVisitPurposes(prev => prev.filter(p => p !== purpose));
        showToast('Visit purpose deleted.');
    };

    // Shift handlers
    const handleAddShift = (shift: string) => {
        if (shifts.some(s => s.toLowerCase() === shift.toLowerCase())) {
            showToast(`Shift '${shift}' already exists.`, 'error');
            return;
        }
        updateShifts(prev => [...prev, shift]);
        showToast('Shift added.');
    };
    const handleDeleteShift = (shift: string) => {
        if(employees.some(e => e.shift === shift)) {
            showToast("Cannot delete a shift that is currently assigned to an employee.", 'error');
            return;
        }
        updateShifts(prev => prev.filter(s => s !== shift));
        showToast('Shift deleted.');
    };
    
    // Data Management
    const handleExportData = () => {
        const data = { visitors, categories, employees, visitPurposes, settings, attendance, shifts };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `jabed-agro-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('Data exported successfully.');
    };

    const handleImportData = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target?.result as string);
                if (data.visitors && data.categories) {
                    updateVisitors(data.visitors);
                    updateCategories(data.categories);
                    if (data.employees) updateEmployees(data.employees);
                    if (data.visitPurposes) updateVisitPurposes(data.visitPurposes);
                    if (data.settings) updateSettings(data.settings);
                    if (data.attendance) setAttendance(data.attendance);
                    if (data.shifts) updateShifts(data.shifts);
                    showToast('Data imported successfully!');
                    setCurrentView('dashboard');
                } else {
                    throw new Error("Invalid data file.");
                }
            } catch (error) {
                showToast("Failed to import data. Please check the file.", 'error');
            }
        };
        reader.readAsText(file);
    };

    const handleResetData = () => {
        if (window.confirm("Are you sure you want to reset all data? This will delete everything and restore the initial demo data.")) {
            localStorage.clear();
            setVisitors(INITIAL_VISITORS);
            setCategories(INITIAL_CATEGORIES);
            setEmployees(INITIAL_EMPLOYEES);
            setVisitPurposes(INITIAL_VISIT_PURPOSES);
            setShifts(INITIAL_SHIFTS);
            setSettings({ googleSheetUrl: '', isSheetsEnabled: false });
            setAttendance({});
            showToast('Application data has been reset.');
            setCurrentView('dashboard');
        }
    };


    const renderView = () => {
        switch (currentView) {
            case 'dashboard': return <Dashboard visitors={visitors} onCheckout={handleCheckout} theme={theme} />;
            case 'addVisitor': return <AddVisitorForm onAddVisitor={handleAddVisitor} onUpdateVisitor={handleUpdateVisitor} onCancel={() => setView('dashboard')} categories={categories} employees={employees} visitPurposes={visitPurposes} onAddEmployee={handleAddEmployee} onDeleteEmployee={handleDeleteEmployee} onAddPurpose={handleAddPurpose} onDeletePurpose={handleDeletePurpose} visitors={visitors} showToast={(msg) => showToast(msg)} />;
            case 'history': return <VisitorList visitors={visitors} allVisitorsForSearch={visitors} onCheckout={handleCheckout} title="Visitor History" showCheckout={false} isHistoryView onEdit={(v) => { setEditingVisitor(v); setIsVisitorEditModalOpen(true); }} onDelete={handleDeleteVisitor} onViewDetails={(v) => { setSelectedVisitorForHistory(v); setIsVisitorHistoryDetailModalOpen(true); }} onQuickCheckIn={handleQuickCheckIn} onShowQrCode={setQrCodeVisitor} onShowIdCard={setViewingCardVisitor} />;
            case 'reports': return <Reports visitors={visitors} categories={categories} employees={employees} attendance={attendance} theme={theme} />;
            case 'employees': return <EmployeeDirectory employees={employees} attendance={attendance} onUpdateAttendance={updateAttendance} onSaveAttendanceToSheet={handleSaveAttendanceToSheet} onAddEmployee={handleAddEmployee} onUpdateEmployee={handleUpdateEmployee} onDeleteEmployee={handleDeleteEmployee} onImportEmployees={handleImportEmployees} showToast={showToast} shifts={shifts} onAddShift={handleAddShift} onDeleteShift={handleDeleteShift} />;
            case 'settings': return <Settings currentSettings={settings} onSaveSettings={updateSettings} onExportData={handleExportData} onImportData={handleImportData} onResetData={handleResetData} />;
            case 'visitorTimeCard': return <VisitorTimeCard visitors={visitors} categories={categories} onEdit={(v) => { setEditingVisitorForPunch(v); setIsTimeEditModalOpen(true); }} onDelete={handleDeleteVisitor} onVisitorClick={(v) => console.log(v)} onReorderCategory={handleReorderCategory} onShowQrCode={setQrCodeVisitor} onShowIdCard={setViewingCardVisitor} />;
            case 'manageCategories': return <ManageCategories visitors={visitors} categories={categories} onAddCategory={handleAddCategory} onDeleteCategory={handleDeleteCategory} onAddVisitorToCategory={handleAddVisitorToCategory} onDeleteVisitorFromCategory={handleDeleteVisitorFromCategory} onUpdateVisitorInCategory={handleUpdateVisitorInCategory} onReorderVisitorInCategory={handleReorderVisitorInCategory} />;
            default: return <Dashboard visitors={visitors} onCheckout={handleCheckout} theme={theme} />;
        }
    };

    return (
        <div className={`flex h-screen bg-base-200 dark:bg-base-300-dark text-base-content dark:text-base-content-dark font-sans`}>
            <Sidebar currentView={currentView} setView={setView} isSidebarOpen={isSidebarOpen} />
            {isSidebarOpen && <div onClick={toggleSidebar} className="fixed inset-0 bg-black/30 z-30 lg:hidden"></div>}
            <div className="flex-1 flex flex-col overflow-hidden">
                <Header theme={theme} toggleTheme={toggleTheme} toggleSidebar={toggleSidebar} currentView={currentView} />
                <main className="flex-1 overflow-y-auto">{renderView()}</main>
            </div>
            {isTimeEditModalOpen && editingVisitorForPunch && (
                <TimeEditModal visitor={editingVisitorForPunch} onClose={() => setIsTimeEditModalOpen(false)} onSave={handleSaveTime} theme={theme} />
            )}
            {isVisitorEditModalOpen && editingVisitor && (
                <VisitorEditModal visitor={editingVisitor} categories={categories} employees={employees} visitPurposes={visitPurposes} onClose={() => setIsVisitorEditModalOpen(false)} onSave={handleUpdateVisitor} onDelete={handleDeleteVisitor} onCheckout={handleCheckout} onCheckInAndNotify={handleAddVisitor} />
            )}
             {isVisitorHistoryDetailModalOpen && selectedVisitorForHistory && (
                <VisitorHistoryDetailModal visitor={selectedVisitorForHistory} allVisitors={visitors} onClose={() => setIsVisitorHistoryDetailModalOpen(false)} onEditVisitor={(v) => { setEditingVisitor(v); setIsVisitorEditModalOpen(true); }} />
            )}
            {qrCodeVisitor && <QRCodeModal visitor={qrCodeVisitor} onClose={() => setQrCodeVisitor(null)} />}
            {generatedCardInfo && (
                <CardModal 
                    visitor={generatedCardInfo.visitor} 
                    cardImage={generatedCardInfo.cardImage} 
                    onClose={() => setGeneratedCardInfo(null)} 
                    getWhatsAppDetails={getWhatsAppDetails}
                />
            )}
            {viewingCardVisitor && viewingCardVisitor.visitorCardImage && (
                <CardModal visitor={viewingCardVisitor} cardImage={viewingCardVisitor.visitorCardImage} onClose={() => setViewingCardVisitor(null)} />
            )}
            <div className="fixed top-4 right-4 z-50 space-y-2">
                {toasts.map(toast => (
                    <div key={toast.id} className={`${toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'} text-white py-2 px-4 rounded-lg shadow-lg transition-all duration-500 ${toast.exiting ? 'opacity-0 translate-x-full' : 'opacity-100 translate-x-0'}`}>
                        {toast.message}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default App;