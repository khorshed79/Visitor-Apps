import React, { useState } from 'react';
import { Visitor, Employee, VisitorStatus } from '../types';
import { INITIAL_EMPLOYEES } from '../constants';
import { EyeIcon, PencilIcon, TrashIcon, DocumentArrowDownIcon, PrinterIcon, QrCodeIcon } from './icons/IconComponents';
import { UserGroupIcon, IdentificationIcon } from '@heroicons/react/24/outline';


interface VisitorListProps {
  visitors: Visitor[];
  allVisitorsForSearch?: Visitor[];
  onCheckout: (visitorId: string) => void;
  title: string;
  showCheckout: boolean;
  isHistoryView?: boolean;
  onEdit?: (visitor: Visitor) => void;
  onDelete?: (visitorId: string) => void;
  onViewDetails?: (visitor: Visitor) => void;
  onQuickCheckIn?: (visitor: Visitor) => void;
  onShowQrCode?: (visitor: Visitor) => void;
  onShowIdCard?: (visitor: Visitor) => void;
}

const VisitorList: React.FC<VisitorListProps> = ({ 
    visitors, 
    allVisitorsForSearch,
    onCheckout, 
    title, 
    showCheckout,
    isHistoryView = false,
    onEdit,
    onDelete,
    onViewDetails,
    onQuickCheckIn,
    onShowQrCode,
    onShowIdCard,
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    
    const today = new Date();
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(today.getMonth() - 1);
    
    const [filterStartDate, setFilterStartDate] = useState<string>(oneMonthAgo.toISOString().split('T')[0]);
    const [filterEndDate, setFilterEndDate] = useState<string>(today.toISOString().split('T')[0]);

    const [quickCheckInTerm, setQuickCheckInTerm] = useState('');
    const [quickCheckInSuggestions, setQuickCheckInSuggestions] = useState<Visitor[]>([]);
    const visitorsPerPage = isHistoryView ? 10 : 5;

    const getEmployeeName = (id: number) => {
        return INITIAL_EMPLOYEES.find(e => e.id === id)?.name || 'N/A';
    };
    
    const formatDate = (date: Date) => date.toLocaleDateString('en-CA');
    const formatTime = (date: Date) => date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    
    const calculateDuration = (entry: Date, exit?: Date): string => {
        if (!exit) return 'N/A';
        const durationMs = exit.getTime() - entry.getTime();
        if (durationMs < 0) return 'Invalid';
        const hours = Math.floor(durationMs / 3600000);
        const minutes = Math.floor((durationMs % 3600000) / 60000);
        return `${hours}h ${minutes}m`;
    };

    const filteredVisitors = visitors.filter(v => {
        const searchMatch = v.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            v.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            getEmployeeName(v.personToMeetId).toLowerCase().includes(searchTerm.toLowerCase());

        if (!isHistoryView) return searchMatch;

        const entryDate = new Date(v.entryTime);
        const startDate = filterStartDate ? new Date(filterStartDate + "T00:00:00") : null;
        const endDate = filterEndDate ? new Date(filterEndDate + "T23:59:59") : null;

        const dateInRange = 
            (!startDate || entryDate >= startDate) &&
            (!endDate || entryDate <= endDate);
        
        return searchMatch && dateInRange;
    }).sort((a, b) => b.entryTime.getTime() - a.entryTime.getTime());

    const indexOfLastVisitor = currentPage * visitorsPerPage;
    const indexOfFirstVisitor = indexOfLastVisitor - visitorsPerPage;
    const currentVisitors = filteredVisitors.slice(indexOfFirstVisitor, indexOfLastVisitor);
    const totalPages = Math.ceil(filteredVisitors.length / visitorsPerPage);

    const handleQuickCheckInChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setQuickCheckInTerm(value);

        if (value.length > 1 && allVisitorsForSearch) {
            const lowercasedValue = value.toLowerCase();
            const seen = new Set<string>();
            const uniquePastVisitors = allVisitorsForSearch
                .filter(v => {
                    const identifier = `${v.fullName}|${v.mobileNumber}`.toLowerCase();
                    if (seen.has(identifier)) return false;
                    if ((v.fullName.toLowerCase().includes(lowercasedValue) || v.mobileNumber.includes(value))) {
                         seen.add(identifier);
                         return true;
                    }
                    return false;
                })
                .sort((a, b) => b.entryTime.getTime() - a.entryTime.getTime());
            
            setQuickCheckInSuggestions(uniquePastVisitors.slice(0, 5));
        } else {
            setQuickCheckInSuggestions([]);
        }
    };

    const handleQuickCheckInSelect = (visitor: Visitor) => {
        if (onQuickCheckIn) {
            onQuickCheckIn(visitor);
        }
        setQuickCheckInTerm('');
        setQuickCheckInSuggestions([]);
    };


    const handleExport = () => {
        const headers = ['ID', 'Name', 'Company', 'Meeting With', 'Check-in Date', 'Check-in Time', 'Check-out Date', 'Check-out Time', 'Duration', 'Status'];
        const csvRows = [headers.join(',')];

        filteredVisitors.forEach((visitor) => {
            const row = [
                visitor.visitorId || 'N/A',
                `"${visitor.fullName}"`,
                `"${visitor.companyName}"`,
                `"${getEmployeeName(visitor.personToMeetId)}"`,
                formatDate(visitor.entryTime),
                formatTime(visitor.entryTime),
                visitor.exitTime ? formatDate(visitor.exitTime) : 'N/A',
                visitor.exitTime ? formatTime(visitor.exitTime) : 'N/A',
                calculateDuration(visitor.entryTime, visitor.exitTime),
                visitor.status
            ];
            csvRows.push(row.join(','));
        });

        const csvString = csvRows.join('\n');
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', 'visitor_history.csv');
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };
    
    const handlePrint = () => {
        window.print();
    };

    const searchInput = (
        <input
            type="text"
            placeholder="Search visitors..."
            className="px-3 py-1 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark focus:outline-none focus:ring-2 focus:ring-primary no-print w-full sm:w-64 text-sm"
            value={searchTerm}
            onChange={e => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
            }}
        />
    );

    const actionButtons = isHistoryView && (
        <div id="page-actions" className="flex items-center gap-2 no-print">
            <button onClick={handleExport} className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white font-bold py-1 px-3 rounded-lg transition-colors text-xs"><DocumentArrowDownIcon className="w-4 h-4" /> Export</button>
            <button onClick={handlePrint} className="flex items-center gap-2 bg-gray-500 hover:bg-gray-600 text-white font-bold py-1 px-3 rounded-lg transition-colors text-xs"><PrinterIcon className="w-4 h-4" /> Print</button>
        </div>
    );

    return (
        <div className="bg-base-100 dark:bg-base-200-dark p-4 rounded-xl shadow-lg h-full flex flex-col">
            <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
                <h3 className="text-base font-semibold text-base-content dark:text-base-content-dark">{title}</h3>
                <div className="flex items-center gap-2 flex-wrap">
                    {isHistoryView ? (
                         <>
                            {searchInput}
                            <div className="flex items-center gap-2 no-print">
                                <input
                                    type="date"
                                    className="px-3 py-1 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                                    value={filterStartDate}
                                    onChange={e => { setFilterStartDate(e.target.value); setCurrentPage(1); }}
                                />
                                <span className="text-gray-500 text-sm">to</span>
                                <input
                                    type="date"
                                    className="px-3 py-1 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                                    value={filterEndDate}
                                    onChange={e => { setFilterEndDate(e.target.value); setCurrentPage(1); }}
                                />
                            </div>
                            {actionButtons}
                        </>
                    ) : searchInput}
                </div>
            </div>
            {isHistoryView && onQuickCheckIn && (
                <div className="mb-4 p-3 bg-base-200 dark:bg-base-100-dark rounded-lg no-print">
                    <label htmlFor="quickCheckIn" className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Quick Check-in</label>
                    <div className="relative">
                        <input
                            id="quickCheckIn" type="text" placeholder="Type name or mobile of a past visitor to check them in..."
                            value={quickCheckInTerm} onChange={handleQuickCheckInChange}
                            className="w-full p-2 border rounded-lg bg-base-100 dark:bg-base-300-dark border-base-300 dark:border-base-200-dark focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                            autoComplete="off"
                             onBlur={() => setTimeout(() => setQuickCheckInSuggestions([]), 200)}
                        />
                        {quickCheckInSuggestions.length > 0 && (
                            <ul className="absolute z-10 w-full bg-base-100 dark:bg-base-300-dark border border-base-300 dark:border-base-200-dark rounded-md mt-1 shadow-lg max-h-60 overflow-y-auto">
                                {quickCheckInSuggestions.map(visitor => (
                                    <li key={visitor.id} 
                                        onMouseDown={() => handleQuickCheckInSelect(visitor)} 
                                        className="p-2 hover:bg-base-200 dark:hover:bg-base-200-dark/50 cursor-pointer flex items-center gap-3"
                                    >
                                        <img src={visitor.photo} alt={visitor.fullName} className="w-8 h-8 rounded-full object-cover"/>
                                        <div>
                                            <p className="font-semibold text-sm">{visitor.fullName}</p>
                                            <p className="text-xs text-gray-500">{visitor.mobileNumber} - Last visit: {visitor.entryTime.toLocaleDateString()}</p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            )}
            <div id="printable-content" className="flex-grow overflow-auto text-sm">
                <table className="w-full text-left">
                    <thead className="border-b border-base-300 dark:border-base-200-dark text-xs text-gray-500 dark:text-gray-400 uppercase">
                        <tr>
                            {isHistoryView && <th className="p-2">ID</th>}
                            <th className="p-2">Name</th>
                            <th className="p-2">Company</th>
                            <th className="p-2">Meeting With</th>
                            {isHistoryView ? (
                                <>
                                    <th className="p-2">Check-in</th>
                                    <th className="p-2">Check-out</th>
                                    <th className="p-2">Duration</th>
                                </>
                            ) : (
                                <th className="p-2">Entry Time</th>
                            )}
                            <th className="p-2">Status</th>
                            {(showCheckout || isHistoryView) && <th className="p-2 text-center no-print">{isHistoryView ? "Actions" : "Action"}</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {currentVisitors.map((visitor) => (
                            <tr key={visitor.id} className="border-b border-base-200 dark:border-base-100-dark hover:bg-base-200/50 dark:hover:bg-base-100-dark/50">
                                {isHistoryView && <td className="p-2 text-gray-600 dark:text-gray-300">{visitor.visitorId || 'N/A'}</td>}
                                <td className="p-2 font-medium text-base-content dark:text-base-content-dark">
                                    <div className="flex items-center gap-3">
                                        {isHistoryView && visitor.photo && <img src={visitor.photo} alt={visitor.fullName} className="w-8 h-8 rounded-full object-cover"/>}
                                        <span>{visitor.fullName}</span>
                                    </div>
                                </td>
                                <td className="p-2 text-gray-600 dark:text-gray-300">{visitor.companyName}</td>
                                <td className="p-2 text-gray-600 dark:text-gray-300">{getEmployeeName(visitor.personToMeetId)}</td>
                                {isHistoryView ? (
                                    <>
                                        <td className="p-2 text-gray-600 dark:text-gray-300 text-xs">
                                            <div>{formatDate(visitor.entryTime)}</div>
                                            <div>{formatTime(visitor.entryTime)}</div>
                                        </td>
                                        <td className="p-2 text-gray-600 dark:text-gray-300 text-xs">
                                            {visitor.exitTime ? (
                                                <>
                                                    <div>{formatDate(visitor.exitTime)}</div>
                                                    <div>{formatTime(visitor.exitTime)}</div>
                                                </>
                                            ) : ( 'N/A' )}
                                        </td>
                                        <td className="p-2 text-gray-600 dark:text-gray-300 font-medium">{calculateDuration(visitor.entryTime, visitor.exitTime)}</td>
                                    </>
                                ) : (
                                     <td className="p-2 text-gray-600 dark:text-gray-300">{formatTime(visitor.entryTime)}</td>
                                )}
                                <td className="p-2">
                                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${visitor.status === VisitorStatus.Inside ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                        {visitor.status}
                                    </span>
                                </td>
                                {(showCheckout || isHistoryView) && (
                                    <td className="p-2 text-center no-print">
                                        {isHistoryView && onEdit && onDelete && onViewDetails ? (
                                            <div className="flex justify-center items-center gap-1 flex-wrap">
                                                {visitor.status === VisitorStatus.Inside && (
                                                    <button
                                                        onClick={() => onCheckout(visitor.id)}
                                                        className="bg-secondary hover:bg-secondary-dark text-white font-bold py-1 px-2 rounded-md text-xs transition-colors"
                                                    >
                                                        Checkout
                                                    </button>
                                                )}
                                                <button onClick={() => onViewDetails(visitor)} className="p-1.5 rounded-full hover:bg-blue-100 dark:hover:bg-blue-500/20 text-blue-500" title="View History"><EyeIcon className="w-4 h-4" /></button>
                                                {onShowIdCard && visitor.visitorCardImage && <button onClick={() => onShowIdCard(visitor)} className="p-1.5 rounded-full hover:bg-purple-100 dark:hover:bg-purple-500/20 text-purple-500" title="Show ID Card"><IdentificationIcon className="w-4 h-4" /></button>}
                                                {onShowQrCode && <button onClick={() => onShowQrCode(visitor)} className="p-1.5 rounded-full hover:bg-green-100 dark:hover:bg-green-500/20 text-green-500" title="Show vCard QR"><QrCodeIcon className="w-4 h-4" /></button>}
                                                <button onClick={() => onEdit(visitor)} className="p-1.5 rounded-full hover:bg-yellow-100 dark:hover:bg-yellow-500/20 text-yellow-500" title="Edit"><PencilIcon className="w-4 h-4" /></button>
                                                <button onClick={() => onDelete(visitor.id)} className="p-1.5 rounded-full hover:bg-red-100 dark:hover:bg-red-500/20 text-red-500" title="Delete"><TrashIcon className="w-4 h-4" /></button>
                                            </div>
                                        ) : (
                                            <button 
                                                onClick={() => onCheckout(visitor.id)}
                                                className="bg-secondary hover:bg-secondary-dark text-white font-bold py-1 px-3 rounded-lg transition-colors disabled:bg-gray-400 text-sm"
                                                disabled={visitor.status === VisitorStatus.Exited}
                                            >
                                                Checkout
                                            </button>
                                        )}
                                    </td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
                 {filteredVisitors.length === 0 && <p className="text-center py-8 text-gray-500">No visitors found.</p>}
            </div>
             {totalPages > 1 && (
                <div className="flex justify-end pt-4 border-t border-base-300 dark:border-base-200-dark no-print">
                    <nav className="flex items-center space-x-2">
                        <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="px-3 py-1 rounded-md bg-base-200 dark:bg-base-100-dark disabled:opacity-50 text-sm">Prev</button>
                        <span className="text-sm text-gray-600 dark:text-gray-400">Page {currentPage} of {totalPages}</span>
                        <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="px-3 py-1 rounded-md bg-base-200 dark:bg-base-100-dark disabled:opacity-50 text-sm">Next</button>
                    </nav>
                </div>
            )}
        </div>
    );
};

export default VisitorList;