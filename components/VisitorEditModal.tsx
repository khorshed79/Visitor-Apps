import React, { useState, useEffect } from 'react';
import { Visitor, VisitorCategory, Employee, VisitorStatus } from '../types';
import { TrashIcon, WhatsappIcon, UserCircleIcon } from './icons/IconComponents';

interface VisitorEditModalProps {
  visitor: Visitor;
  categories: VisitorCategory[];
  employees: Employee[];
  visitPurposes: string[];
  onClose: () => void;
  onSave: (updatedVisitor: Visitor) => void;
  onDelete: (visitorId: string) => void;
  onCheckout: (visitorId: string) => void;
  onCheckInAndNotify: (visitor: Visitor) => Promise<boolean>;
}

const VisitorEditModal: React.FC<VisitorEditModalProps> = (props) => {
  const { visitor, categories, employees, visitPurposes, onClose, onSave, onDelete, onCheckout, onCheckInAndNotify } = props;
  const [formData, setFormData] = useState<Visitor>(visitor);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setFormData(visitor);
  }, [visitor]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleNumericChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const { name, value } = e.target;
      setFormData(prev => ({ ...prev, [name]: Number(value) }));
  }

  const handleSave = () => {
    onSave(formData);
  };

  const handleDelete = () => {
    onDelete(visitor.id);
  };
  
  const handleCheckIn = async () => {
    setIsSubmitting(true);
    const now = new Date();
    const visitorWithCheckinData = {
        ...formData,
        status: VisitorStatus.Inside,
        entryTime: now,
        exitTime: undefined,
    };
    const success = await onCheckInAndNotify(visitorWithCheckinData);
    if (success) {
        onClose();
    }
    setIsSubmitting(false);
  };

  const handleCheckout = () => {
      onCheckout(visitor.id);
      onClose();
  };


  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 transition-opacity" onClick={onClose}>
      <div className="bg-base-100 dark:bg-base-200-dark p-6 rounded-2xl shadow-2xl w-full max-w-5xl h-auto max-h-[95vh] flex flex-col" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex-shrink-0 flex justify-between items-start mb-4">
          <div>
            <h2 className="text-2xl font-bold text-primary dark:text-primary-light">Visitor Details</h2>
            <p className="text-base text-base-content dark:text-base-content-dark">Manage visitor information and status.</p>
          </div>
           <button onClick={onClose} className="p-2 rounded-full hover:bg-base-200 dark:hover:bg-base-300-dark">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
        </div>
        
        {/* Main Content */}
        <div className="flex-grow overflow-y-auto pr-2 -mr-4 text-sm">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Photo & Key Info */}
                <div className="lg:col-span-1 space-y-4">
                    <div className="aspect-square bg-base-200 dark:bg-base-100-dark rounded-lg flex items-center justify-center overflow-hidden">
                        {formData.photo ? (
                            <img src={formData.photo} alt={formData.fullName} className="w-full h-full object-cover" />
                        ) : (
                             <UserCircleIcon className="w-48 h-48 text-gray-400" />
                        )}
                    </div>
                     <div className="text-center">
                        <h3 className="text-xl font-bold">{formData.fullName}</h3>
                        <p className="text-gray-500 text-sm">{formData.companyName}</p>
                        <span className={`mt-2 inline-block px-3 py-1 text-xs font-semibold rounded-full ${formData.status === VisitorStatus.Inside ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            {formData.status}
                        </span>
                    </div>
                </div>

                {/* Right Column: Form Fields */}
                <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                    <div>
                        <label className="font-semibold text-xs text-gray-700 dark:text-gray-300">Full Name *</label>
                        <input type="text" name="fullName" value={formData.fullName} onChange={handleChange} required className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark focus:outline-none focus:ring-2 focus:ring-primary" />
                    </div>
                    <div>
                        <label className="font-semibold text-xs text-gray-700 dark:text-gray-300">Mobile Number *</label>
                        <input type="tel" name="mobileNumber" value={formData.mobileNumber} onChange={handleChange} required className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark focus:outline-none focus:ring-2 focus:ring-primary" />
                    </div>
                    <div>
                        <label className="font-semibold text-xs text-gray-700 dark:text-gray-300">NID/Passport/ID Number</label>
                        <input type="text" name="idNumber" value={formData.idNumber} onChange={handleChange} className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark focus:outline-none focus:ring-2 focus:ring-primary" />
                    </div>
                    <div>
                        <label className="font-semibold text-xs text-gray-700 dark:text-gray-300">Company Name</label>
                        <input type="text" name="companyName" value={formData.companyName} onChange={handleChange} className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark focus:outline-none focus:ring-2 focus:ring-primary" />
                    </div>
                    <div>
                        <label className="font-semibold text-xs text-gray-700 dark:text-gray-300">Person to Meet *</label>
                        <select name="personToMeetId" value={formData.personToMeetId} onChange={handleNumericChange} required className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark focus:outline-none focus:ring-2 focus:ring-primary">
                            <option value="" disabled>Select an employee</option>
                            {employees.map(emp => (
                                <option key={emp.id} value={emp.id}>{emp.name} - {emp.department}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="font-semibold text-xs text-gray-700 dark:text-gray-300">Purpose of Visit *</label>
                        <select name="purpose" value={formData.purpose} onChange={handleChange} required className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark focus:outline-none focus:ring-2 focus:ring-primary">
                            {visitPurposes.map(p => <option key={p} value={p}>{p}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="font-semibold text-xs text-gray-700 dark:text-gray-300">Visitor Category *</label>
                        <select name="categoryId" value={formData.categoryId} onChange={handleChange} required className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark focus:outline-none focus:ring-2 focus:ring-primary">
                            <option value="" disabled>Select a category</option>
                            {categories.map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="font-semibold text-xs text-gray-700 dark:text-gray-300">Vehicle Number</label>
                        <input type="text" name="vehicleNumber" value={formData.vehicleNumber || ''} onChange={handleChange} className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark focus:outline-none focus:ring-2 focus:ring-primary" />
                    </div>
                    <div className="md:col-span-2">
                        <label className="font-semibold text-xs text-gray-700 dark:text-gray-300">Department Contact (for WhatsApp)</label>
                        <input type="tel" name="departmentContact" value={formData.departmentContact || ''} onChange={handleChange} className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark focus:outline-none focus:ring-2 focus:ring-primary" />
                    </div>
                    <div className="md:col-span-2">
                        <label className="font-semibold text-xs text-gray-700 dark:text-gray-300">Items Carried</label>
                        <textarea name="itemsCarried" value={formData.itemsCarried || ''} onChange={handleChange} rows={2} className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark focus:outline-none focus:ring-2 focus:ring-primary" placeholder="e.g., Laptop, Bag, Documents" />
                    </div>
                    <div className="md:col-span-2">
                        <label className="font-semibold text-xs text-gray-700 dark:text-gray-300">Voucher Details</label>
                        <textarea name="voucherDetails" value={formData.voucherDetails || ''} onChange={handleChange} rows={2} className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark focus:outline-none focus:ring-2 focus:ring-primary" placeholder="e.g., Voucher #123, Gate Pass" />
                    </div>
                    <div className="md:col-span-2">
                        <label className="font-semibold text-xs text-gray-700 dark:text-gray-300">Other Information</label>
                        <textarea name="otherInfo" value={formData.otherInfo || ''} onChange={handleChange} rows={2} className="mt-1 w-full p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark focus:outline-none focus:ring-2 focus:ring-primary" placeholder="e.g., Special instructions, notes" />
                    </div>
                </div>
            </div>
        </div>

        {/* Footer */}
        <div className="flex-shrink-0 flex flex-col sm:flex-row justify-between items-center mt-6 pt-4 border-t border-base-200 dark:border-base-300-dark">
            <button onClick={handleDelete} className="flex items-center gap-2 text-red-600 hover:text-red-800 font-bold py-2 px-3 rounded-lg transition-colors order-last sm:order-first text-sm" aria-label="Delete visitor">
                <TrashIcon className="w-4 h-4" /> Delete Visitor
            </button>
            <div className="flex items-center gap-2 flex-wrap justify-end">
                <button onClick={onClose} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg transition-colors text-sm">Cancel</button>
                <button onClick={handleSave} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg transition-colors text-sm">Save Details</button>
                {visitor.status === VisitorStatus.Inside ? (
                    <button onClick={handleCheckout} className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg transition-colors text-sm">
                        Check-out
                    </button>
                ) : (
                    <button onClick={handleCheckIn} disabled={isSubmitting} className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-opacity disabled:opacity-70 text-sm">
                         {isSubmitting ? 'Processing...' : 'Check-in & Notify'}
                        <WhatsappIcon className="w-4 h-4"/>
                    </button>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default VisitorEditModal;