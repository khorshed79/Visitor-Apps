import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Visitor, Employee, VisitorCategory, VisitorStatus } from '../types';
import { CameraIcon, Cog6ToothIcon, WhatsappIcon, UserCircleIcon } from './icons/IconComponents';
import ManageEmployeesModal from './ManageEmployeesModal';
import ManagePurposesModal from './ManagePurposesModal';

interface AddVisitorFormProps {
  onAddVisitor: (visitor: Visitor) => Promise<boolean>;
  onUpdateVisitor: (visitor: Visitor) => Promise<boolean>;
  onCancel: () => void;
  categories: VisitorCategory[];
  employees: Employee[];
  visitPurposes: string[];
  onAddEmployee: (employee: Omit<Employee, 'id' | 'isAvailable'>) => void;
  onDeleteEmployee: (employeeId: number) => void;
  onAddPurpose: (purpose: string) => void;
  onDeletePurpose: (purpose: string) => void;
  visitors: Visitor[];
  showToast: (message: string) => void;
}

const AddVisitorForm: React.FC<AddVisitorFormProps> = (props) => {
  const { 
    onAddVisitor, 
    onUpdateVisitor,
    onCancel, 
    categories, 
    employees, 
    visitPurposes,
    onAddEmployee,
    onDeleteEmployee,
    onAddPurpose,
    onDeletePurpose,
    visitors,
    showToast,
  } = props;

  const [manualVisitorId, setManualVisitorId] = useState('');
  const [editingInternalId, setEditingInternalId] = useState<string | null>(null);

  const [entryDate, setEntryDate] = useState(new Date());
  const [exitDate, setExitDate] = useState<Date | null>(null);
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [personToMeetId, setPersonToMeetId] = useState<number | ''>('');
  const [purpose, setPurpose] = useState<string>(visitPurposes[0] || '');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [photo, setPhoto] = useState<string | undefined>(undefined);
  const [categoryId, setCategoryId] = useState<string>(categories[0]?.id || '');
  const [departmentContact, setDepartmentContact] = useState('');
  const [itemsCarried, setItemsCarried] = useState('');
  const [voucherDetails, setVoucherDetails] = useState('');
  const [otherInfo, setOtherInfo] = useState('');

  const [isManageEmployeesOpen, setIsManageEmployeesOpen] = useState(false);
  const [isManagePurposesOpen, setIsManagePurposesOpen] = useState(false);
  
  const [suggestions, setSuggestions] = useState<Visitor[]>([]);
  const [activeSuggestionBox, setActiveSuggestionBox] = useState<string | null>(null);
  
  const [isCameraOn, setIsCameraOn] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [globalSearchTerm, setGlobalSearchTerm] = useState('');
  const [globalSuggestions, setGlobalSuggestions] = useState<Visitor[]>([]);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const nextVisitorId = useMemo(() => {
    const maxId = visitors.reduce((max, v) => (v.visitorId && v.visitorId > max) ? v.visitorId : max, 0);
    return maxId + 1;
  }, [visitors]);

  // FIX: Define visitorToUpdate in component scope using useMemo so it can be accessed by the render method.
  const visitorToUpdate = useMemo(() => {
    const targetIdNumber = parseInt(manualVisitorId, 10);
    if (isNaN(targetIdNumber) || editingInternalId === null) {
        return null;
    }
    return visitors.find(v => v.id === editingInternalId && v.visitorId === targetIdNumber);
  }, [manualVisitorId, editingInternalId, visitors]);
  
  const clearForm = () => {
    setFullName('');
    setMobileNumber('');
    setCompanyName('');
    setPersonToMeetId('');
    setPurpose(visitPurposes[0] || '');
    setVehicleNumber('');
    setPhoto(undefined);
    setCategoryId(categories[0]?.id || '');
    setDepartmentContact('');
    setItemsCarried('');
    setVoucherDetails('');
    setOtherInfo('');
    setEntryDate(new Date());
    setExitDate(null);
    setEditingInternalId(null);
    setManualVisitorId(String(nextVisitorId));
  };

  useEffect(() => {
    if (!editingInternalId) {
        setManualVisitorId(String(nextVisitorId));
    }
  }, [visitors, nextVisitorId, editingInternalId]);
  
  const duration = useMemo(() => {
    if (!exitDate || !entryDate) return 'N/A';
    const durationMs = exitDate.getTime() - entryDate.getTime();
    if (durationMs < 0) return 'Invalid';
    const hours = Math.floor(durationMs / 3600000);
    const minutes = Math.floor((durationMs % 3600000) / 60000);
    return `${hours}h ${minutes}m`;
  }, [entryDate, exitDate]);


  useEffect(() => {
    if (personToMeetId) {
        const employee = employees.find(e => e.id === personToMeetId);
        setDepartmentContact(employee?.contact || '');
    } else {
        setDepartmentContact('');
    }
  }, [personToMeetId, employees]);

  const uniqueVisitors = useMemo(() => {
    const visitorMap = new Map<string, Visitor>();
    [...visitors].sort((a, b) => b.entryTime.getTime() - a.entryTime.getTime())
      .forEach(visitor => {
        const key = `${visitor.fullName?.toLowerCase()}|${visitor.mobileNumber}`;
        if (!visitorMap.has(key) && (visitor.fullName || visitor.mobileNumber)) {
          visitorMap.set(key, visitor);
        }
      });
    return Array.from(visitorMap.values());
  }, [visitors]);

  const handleSuggestionClick = (visitor: Visitor) => {
    // This function populates the form for a NEW visit based on a past visitor's data.
    setFullName(visitor.fullName);
    setMobileNumber(visitor.mobileNumber);
    setCompanyName(visitor.companyName);
    setVehicleNumber(visitor.vehicleNumber || '');
    setCategoryId(visitor.categoryId);
    setPersonToMeetId(visitor.personToMeetId);
    setDepartmentContact(visitor.departmentContact || '');
    setPhoto(visitor.photo);
    setItemsCarried(visitor.itemsCarried || '');
    setVoucherDetails(visitor.voucherDetails || '');
    setOtherInfo(visitor.otherInfo || '');
    
    setSuggestions([]);
    setActiveSuggestionBox(null);
    
    // By not setting editingInternalId or the old manualVisitorId,
    // we ensure the form submission will be treated as a NEW visitor,
    // which is the desired behavior for checking in a past visitor again.
    // The manualVisitorId field will retain the 'nextVisitorId' set during typing.
  };

  const handleGlobalSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setGlobalSearchTerm(value);

    if (value.length > 0) {
      const lowercasedValue = value.toLowerCase();
      const filtered = uniqueVisitors.filter(v => 
        (v.visitorId && String(v.visitorId).includes(value)) ||
        (v.fullName && v.fullName.toLowerCase().includes(lowercasedValue)) ||
        (v.mobileNumber && v.mobileNumber.includes(value))
      );
      setGlobalSuggestions(filtered.slice(0, 5));
    } else {
      setGlobalSuggestions([]);
    }
  };

  const handleGlobalSuggestionClick = (visitor: Visitor) => {
    handleSuggestionClick(visitor);
    setGlobalSearchTerm('');
    setGlobalSuggestions([]);
  };

  const handleInputChange = (fieldName: keyof Pick<Visitor, 'fullName' | 'mobileNumber' | 'companyName' | 'vehicleNumber'>, value: string) => {
    const stateSetters: { [key: string]: React.Dispatch<React.SetStateAction<any>> } = {
        fullName: setFullName,
        mobileNumber: setMobileNumber,
        companyName: setCompanyName,
        vehicleNumber: setVehicleNumber,
    };
    stateSetters[fieldName]?.(value);
    
    // When user types, assume it's a new entry until a suggestion is clicked
    setEditingInternalId(null);
    setManualVisitorId(String(nextVisitorId));

    if (value.length > 1) {
        const filtered = uniqueVisitors.filter(v =>
            v[fieldName] && String(v[fieldName]).toLowerCase().includes(value.toLowerCase())
        );
        setSuggestions(filtered.slice(0, 5));
        setActiveSuggestionBox(fieldName);
    } else {
        setSuggestions([]);
        setActiveSuggestionBox(null);
    }
  };
  
  const startCamera = async () => {
      try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 400, height: 300 } });
          if (videoRef.current) {
              videoRef.current.srcObject = stream;
          }
          setIsCameraOn(true);
      } catch (err) {
          console.error("Error accessing camera: ", err);
          alert("Could not access the camera. Please check permissions.");
      }
  };

  const takePhoto = () => {
      if (videoRef.current && canvasRef.current) {
          const context = canvasRef.current.getContext('2d');
          if (context) {
              canvasRef.current.width = videoRef.current.videoWidth;
              canvasRef.current.height = videoRef.current.videoHeight;
              context.drawImage(videoRef.current, 0, 0, videoRef.current.videoWidth, videoRef.current.videoHeight);
              const dataUrl = canvasRef.current.toDataURL('image/jpeg');
              setPhoto(dataUrl);
              stopCamera();
          }
      }
  };
  
  const stopCamera = () => {
      if (videoRef.current && videoRef.current.srcObject) {
          const stream = videoRef.current.srcObject as MediaStream;
          stream.getTracks().forEach(track => track.stop());
          videoRef.current.srcObject = null;
      }
      setIsCameraOn(false);
  };
  
  const handleExitDateChange = (dateStr: string) => {
    if (!dateStr) {
        setExitDate(null);
        return;
    }
    const [year, month, day] = dateStr.split('-').map(Number);
    const newDate = exitDate ? new Date(exitDate) : new Date();
    newDate.setFullYear(year, month - 1, day);
    if (!exitDate) { // Default time to 5 PM if setting date for the first time
        newDate.setHours(17, 0, 0, 0);
    }
    setExitDate(newDate);
  };

  const handleExitTimeChange = (timeStr: string) => {
    if (!timeStr || !exitDate) return;
    const [hours, minutes] = timeStr.split(':').map(Number);
    const newDate = new Date(exitDate);
    newDate.setHours(hours, minutes, 0, 0);
    setExitDate(newDate);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!fullName || !mobileNumber || !personToMeetId || !categoryId || !purpose || !manualVisitorId) {
      alert('Please fill all required fields marked with *.');
      return;
    }
    
    const targetIdNumber = parseInt(manualVisitorId, 10);
    if (isNaN(targetIdNumber)) {
        alert('Please enter a valid numeric Visitor ID.');
        return;
    }

    if (exitDate && exitDate < entryDate) {
      alert('Exit time cannot be before entry time.');
      return;
    }

    setIsSubmitting(true);
    const selectedEmployee = employees.find(emp => emp.id === personToMeetId);

    const commonVisitorData = {
      fullName,
      mobileNumber,
      idNumber: '', 
      companyName,
      personToMeetId: Number(personToMeetId),
      purpose,
      entryTime: entryDate,
      expectedExitTime: new Date(entryDate.getTime() + 8 * 60 * 60 * 1000), 
      exitTime: exitDate ?? undefined,
      status: exitDate ? VisitorStatus.Exited : VisitorStatus.Inside,
      vehicleNumber: vehicleNumber || undefined,
      photo: photo,
      categoryId,
      departmentContact: departmentContact || selectedEmployee?.contact,
      itemsCarried,
      voucherDetails,
      otherInfo,
    };
    
    let success = false;
    
    if (visitorToUpdate) {
        // UPDATE existing visitor
        const updatedVisitor: Visitor = {
            ...visitorToUpdate, // Keep original ID
            ...commonVisitorData,
        };
        success = await onUpdateVisitor(updatedVisitor);
         if (success) {
            showToast('Visitor record updated successfully!');
        }
    } else {
        // ADD new visitor
        const newVisitor: Visitor = {
            ...commonVisitorData,
            id: `V${Date.now()}`,
            visitorId: targetIdNumber,
        };
        success = await onAddVisitor(newVisitor);
    }

    setIsSubmitting(false);
    if (success) {
      onCancel();
    }
  };


  const renderSuggestions = (fieldName: string) => {
      if (activeSuggestionBox !== fieldName || suggestions.length === 0) return null;
      
      return (
          <ul className="absolute z-20 w-full bg-base-100 dark:bg-base-300-dark border border-base-300 dark:border-base-200-dark rounded-md mt-1 shadow-lg max-h-48 overflow-y-auto">
              {suggestions.map(s => (
                  <li 
                      key={s.id} 
                      onMouseDown={() => handleSuggestionClick(s)} 
                      className="p-2 hover:bg-base-200 dark:hover:bg-base-100-dark cursor-pointer text-sm"
                  >
                      {String(s[fieldName as keyof Visitor])}
                  </li>
              ))}
          </ul>
      );
  };
  
  return (
    <div className="p-4">
      <form onSubmit={handleSubmit} className="bg-base-100 dark:bg-base-200-dark p-6 rounded-xl shadow-lg space-y-6 text-sm">
        
        {/* Global Search */}
        <div className="relative">
          <label htmlFor="globalSearch" className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Search Past Visitors</label>
          <input
            id="globalSearch"
            type="text"
            placeholder="Search by Visitor ID, name or mobile..."
            value={globalSearchTerm}
            onChange={handleGlobalSearchChange}
            className="w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark focus:outline-none focus:ring-2 focus:ring-primary"
            onBlur={() => setTimeout(() => setGlobalSuggestions([]), 200)}
          />
          {globalSuggestions.length > 0 && (
            <ul className="absolute z-30 w-full bg-base-100 dark:bg-base-300-dark border border-base-300 dark:border-base-200-dark rounded-md mt-1 shadow-lg max-h-60 overflow-y-auto">
              {globalSuggestions.map(visitor => (
                <li key={visitor.id} onMouseDown={() => handleGlobalSuggestionClick(visitor)} className="p-2 hover:bg-base-200 dark:hover:bg-base-100-dark cursor-pointer flex items-center gap-3">
                  <img src={visitor.photo} alt={visitor.fullName} className="w-9 h-9 rounded-full object-cover"/>
                  <div>
                    <p className="font-semibold text-sm">{visitor.fullName} (ID: {visitor.visitorId})</p>
                    <p className="text-xs text-gray-500">{visitor.mobileNumber} - Last visit on {visitor.entryTime.toLocaleDateString()}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Visitor ID and Date/Time */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-base-200 dark:border-base-300-dark pb-6">
            <div>
                <label htmlFor="manualVisitorId" className="font-semibold text-xs">Visitor ID *</label>
                <input id="manualVisitorId" type="number" value={manualVisitorId} onChange={e => setManualVisitorId(e.target.value)} required className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark" />
            </div>
            <div>
                <label htmlFor="entryDate" className="font-semibold text-xs">Entry Date</label>
                <input
                    id="entryDate"
                    type="date"
                    value={entryDate.toISOString().split('T')[0]}
                    onChange={e => {
                        const [year, month, day] = e.target.value.split('-').map(Number);
                        const newDate = new Date(entryDate);
                        newDate.setFullYear(year, month - 1, day);
                        setEntryDate(newDate);
                    }}
                    className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark"
                />
            </div>
            <div>
                <label htmlFor="entryTime" className="font-semibold text-xs">Entry Time</label>
                <input
                    id="entryTime"
                    type="time"
                    value={entryDate.toTimeString().slice(0, 5)}
                    onChange={e => {
                        const [hours, minutes] = e.target.value.split(':');
                        const newDate = new Date(entryDate);
                        newDate.setHours(parseInt(hours, 10));
                        newDate.setMinutes(parseInt(minutes, 10));
                        setEntryDate(newDate);
                    }}
                    className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark"
                />
            </div>
        </div>
        
        {/* Exit Time Section */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-base-200 dark:border-base-300-dark pb-6">
            <div>
                <label htmlFor="exitDate" className="font-semibold text-xs flex justify-between items-center">
                    <span>Exit Date <span className="font-light text-gray-500">(Optional)</span></span>
                    {exitDate && <button type="button" onClick={() => setExitDate(null)} className="text-xs text-red-500 hover:underline">Clear Exit</button>}
                </label>
                <input
                    id="exitDate"
                    type="date"
                    value={exitDate ? exitDate.toISOString().split('T')[0] : ''}
                    onChange={e => handleExitDateChange(e.target.value)}
                    className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark"
                />
            </div>
            <div>
                <label htmlFor="exitTime" className="font-semibold text-xs">Exit Time <span className="font-light text-gray-500">(Optional)</span></label>
                <input
                    id="exitTime"
                    type="time"
                    value={exitDate ? exitDate.toTimeString().slice(0, 5) : ''}
                    onChange={e => handleExitTimeChange(e.target.value)}
                    disabled={!exitDate}
                    className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark disabled:bg-gray-200 dark:disabled:bg-gray-700"
                />
            </div>
             <div>
                <label htmlFor="duration" className="font-semibold text-xs">Duration</label>
                <input id="duration" type="text" value={duration} readOnly className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-300-dark text-gray-500 dark:text-gray-400 cursor-not-allowed" />
            </div>
        </div>


        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Column 1: Basic Info */}
            <div className="space-y-4 lg:col-span-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="relative">
                        <label className="font-semibold text-xs">Full Name *</label>
                        <input type="text" value={fullName} onChange={e => handleInputChange('fullName', e.target.value)} required className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark" onBlur={() => setTimeout(() => setActiveSuggestionBox(null), 150)} />
                        {renderSuggestions('fullName')}
                    </div>
                    <div className="relative">
                        <label className="font-semibold text-xs">Mobile Number *</label>
                        <div className="flex items-center mt-1">
                            <span className="inline-flex items-center px-2 rounded-l-lg border border-r-0 border-base-300 dark:border-base-200-dark bg-base-200 dark:bg-base-300-dark text-gray-500 text-xs h-[38px]">
                                +88
                            </span>
                            <div className="relative w-full">
                                <input
                                    type="tel"
                                    value={mobileNumber}
                                    onChange={e => handleInputChange('mobileNumber', e.target.value.replace(/\D/g, ''))}
                                    onBlur={() => setTimeout(() => setActiveSuggestionBox(null), 150)}
                                    required
                                    placeholder="01xxxxxxxxx"
                                    className="w-full p-2 border rounded-r-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>
                        </div>
                        {renderSuggestions('mobileNumber')}
                    </div>
                    <div className="relative sm:col-span-2">
                        <label className="font-semibold text-xs">Company Name</label>
                        <input type="text" value={companyName} onChange={e => handleInputChange('companyName', e.target.value)} className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark" onBlur={() => setTimeout(() => setActiveSuggestionBox(null), 150)} />
                        {renderSuggestions('companyName')}
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="font-semibold text-xs flex justify-between">Person to Meet * <button type="button" onClick={() => setIsManageEmployeesOpen(true)} className="text-xs text-secondary hover:underline"><Cog6ToothIcon className="w-3 h-3 inline"/> Manage</button></label>
                        <select value={personToMeetId} onChange={e => setPersonToMeetId(Number(e.target.value))} required className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark">
                            <option value="" disabled>Select an employee</option>
                            {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.name} - {emp.department}</option>)}
                        </select>
                    </div>
                     <div>
                        <label className="font-semibold text-xs">Department Contact (for WhatsApp)</label>
                        <input type="tel" value={departmentContact} onChange={e => setDepartmentContact(e.target.value)} placeholder="Auto-filled from employee" className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark" />
                    </div>
                     <div>
                        <label className="font-semibold text-xs flex justify-between">Purpose of Visit * <button type="button" onClick={() => setIsManagePurposesOpen(true)} className="text-xs text-secondary hover:underline"><Cog6ToothIcon className="w-3 h-3 inline"/> Manage</button></label>
                        <select value={purpose} onChange={e => setPurpose(e.target.value)} required className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark">
                            {visitPurposes.map(p => <option key={p} value={p}>{p}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="font-semibold text-xs">Visitor Category *</label>
                        <select value={categoryId} onChange={e => setCategoryId(e.target.value)} required className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark">
                             <option value="" disabled>Select a category</option>
                             {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                        </select>
                    </div>
                </div>
                 <div className="relative">
                    <label className="font-semibold text-xs">Vehicle Number</label>
                    <input type="text" value={vehicleNumber} onChange={e => handleInputChange('vehicleNumber', e.target.value)} className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark" onBlur={() => setTimeout(() => setActiveSuggestionBox(null), 150)} />
                    {renderSuggestions('vehicleNumber')}
                </div>
                 <div>
                    <label className="font-semibold text-xs">Items Carried</label>
                    <textarea value={itemsCarried} onChange={e => setItemsCarried(e.target.value)} rows={2} className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark" placeholder="e.g., Laptop, Bag, Documents" />
                </div>
                <div>
                    <label className="font-semibold text-xs">Voucher/Gate Pass Details</label>
                    <textarea value={voucherDetails} onChange={e => setVoucherDetails(e.target.value)} rows={2} className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark" placeholder="e.g., Voucher #123, Gate Pass" />
                </div>
                <div>
                    <label className="font-semibold text-xs">Other Information</label>
                    <textarea value={otherInfo} onChange={e => setOtherInfo(e.target.value)} rows={2} className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark" placeholder="e.g., Special instructions, notes" />
                </div>
            </div>

            {/* Column 2: Photo */}
            <div className="space-y-4">
                 <label className="font-semibold text-xs">Visitor Photo</label>
                 <div className="aspect-square bg-base-200 dark:bg-base-100-dark rounded-lg flex items-center justify-center overflow-hidden">
                    {isCameraOn ? (
                        <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover"></video>
                    ) : photo ? (
                        <img src={photo} alt="Visitor" className="w-full h-full object-cover" />
                    ) : (
                        <UserCircleIcon className="w-32 h-32 text-gray-400" />
                    )}
                    <canvas ref={canvasRef} className="hidden"></canvas>
                 </div>
                 <div className="flex gap-2">
                    {!isCameraOn ? (
                        <>
                            <button type="button" onClick={startCamera} className="w-full flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg text-sm"><CameraIcon /> Capture</button>
                            {photo && <button type="button" onClick={() => setPhoto(undefined)} className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg text-sm">Delete</button>}
                        </>
                    ) : (
                         <>
                            <button type="button" onClick={takePhoto} className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg text-sm">Take Photo</button>
                            <button type="button" onClick={stopCamera} className="w-full bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg text-sm">Cancel</button>
                        </>
                    )}
                 </div>
            </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-end items-center gap-4 pt-6 border-t border-base-200 dark:border-base-300-dark">
          <button type="button" onClick={onCancel} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-5 rounded-lg w-full sm:w-auto text-sm">Cancel</button>
          <button 
            type="submit" 
            disabled={isSubmitting}
            className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-5 rounded-lg w-full sm:w-auto flex items-center justify-center gap-2 transition-opacity disabled:opacity-70 text-sm"
          >
            {isSubmitting ? 'Saving...' : (visitorToUpdate ? 'Update Record' : 'Save & Generate Card')}
            <WhatsappIcon className="w-4 h-4"/>
          </button>
        </div>
      </form>
      {isManageEmployeesOpen && <ManageEmployeesModal employees={employees} onClose={() => setIsManageEmployeesOpen(false)} onAddEmployee={onAddEmployee} onDeleteEmployee={onDeleteEmployee} />}
      {isManagePurposesOpen && <ManagePurposesModal purposes={visitPurposes} onClose={() => setIsManagePurposesOpen(false)} onAddPurpose={onAddPurpose} onDeletePurpose={onDeletePurpose} />}
    </div>
  );
};

export default AddVisitorForm;
