import React, { useState, useMemo, useEffect } from 'react';
import { Visitor, VisitorCategory, VisitorStatus } from '../types';
import { TrashIcon, PencilIcon, ArrowUpIcon, ArrowDownIcon, QrCodeIcon } from './icons/IconComponents';
import { IdentificationIcon } from '@heroicons/react/24/outline';


interface VisitorTimeCardProps {
  visitors: Visitor[];
  categories: VisitorCategory[];
  onEdit: (visitor: Visitor) => void;
  onDelete: (visitorId: string) => void;
  onVisitorClick: (visitor: Visitor) => void;
  onReorderCategory: (categoryId: string, direction: 'up' | 'down') => void;
  onShowQrCode: (visitor: Visitor) => void;
  onShowIdCard: (visitor: Visitor) => void;
}

const VisitorTimeCard: React.FC<VisitorTimeCardProps> = ({ visitors, categories, onEdit, onDelete, onVisitorClick, onReorderCategory, onShowQrCode, onShowIdCard }) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(categories[0]?.id || null);
  const [selectedVisitorId, setSelectedVisitorId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    setSearchTerm('');
  }, [selectedCategoryId]);

  const categoryVisitors = useMemo(() => {
    if (!selectedCategoryId) return [];
    
    const filteredByCategory = visitors
        .filter(v => v.categoryId === selectedCategoryId)
        .sort((a, b) => b.entryTime.getTime() - a.entryTime.getTime());

    if (!searchTerm.trim()) {
      return filteredByCategory;
    }

    const lowercasedSearchTerm = searchTerm.toLowerCase();
    return filteredByCategory.filter(v => 
        v.fullName.toLowerCase().includes(lowercasedSearchTerm) ||
        (v.visitorId && String(v.visitorId).includes(lowercasedSearchTerm))
    );

  }, [visitors, selectedCategoryId, searchTerm]);

  const selectedVisitor = useMemo(() => {
    return visitors.find(v => v.id === selectedVisitorId) || null;
  }, [visitors, selectedVisitorId]);

  const calculateDuration = (entry: Date, exit?: Date) => {
    if (!exit) return 'N/A';
    const durationMs = exit.getTime() - entry.getTime();
    if (durationMs < 0) return 'Invalid';
    const hours = Math.floor(durationMs / 3600000);
    const minutes = Math.floor((durationMs % 3600000) / 60000);
    return `${hours}h ${minutes}m`;
  };

  const formatDate = (date?: Date) => {
    if(!date) return '--/--/----';
    return date.toLocaleDateString('en-GB');
  }

  const formatTime = (date?: Date) => {
    if(!date) return '--:--';
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] p-4 gap-4 overflow-x-auto">
      {/* Left: Categories */}
      <div className="w-56 flex-shrink-0 bg-base-100 dark:bg-base-200-dark p-2 rounded-xl shadow-lg overflow-y-auto">
        <h2 className="text-base font-bold mb-2 p-2 text-base-content dark:text-base-content-dark">Categories</h2>
        <ul className="space-y-1">
          {categories.map((cat, index) => (
             <li 
                key={cat.id} 
                className={`group flex items-center justify-between rounded-lg transition-colors ${selectedCategoryId !== cat.id && 'hover:bg-base-200 dark:hover:bg-base-100-dark'}`}
            >
              <button
                onClick={() => {
                  setSelectedCategoryId(cat.id);
                  setSelectedVisitorId(null);
                }}
                className={`w-full text-left px-3 py-1 rounded-lg text-sm ${selectedCategoryId === cat.id ? 'bg-primary text-white font-semibold' : ''}`}
              >
                {cat.name}
              </button>
              <div className={`flex items-center pr-1 transition-opacity ${selectedCategoryId === cat.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                <button
                  onClick={() => onReorderCategory(cat.id, 'up')}
                  disabled={index === 0}
                  className="p-1 rounded-full text-gray-500 hover:bg-gray-300 dark:hover:bg-gray-600 disabled:opacity-30 disabled:cursor-not-allowed"
                  aria-label="Move category up"
                >
                  <ArrowUpIcon className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onReorderCategory(cat.id, 'down')}
                  disabled={index === categories.length - 1}
                  className="p-1 rounded-full text-gray-500 hover:bg-gray-300 dark:hover:bg-gray-600 disabled:opacity-30 disabled:cursor-not-allowed"
                  aria-label="Move category down"
                >
                  <ArrowDownIcon className="w-4 h-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Center: Visitor Grid */}
      <div className="flex-grow bg-base-100 dark:bg-base-200-dark p-4 rounded-xl shadow-lg overflow-y-auto min-w-[320px]">
        <div className="flex flex-wrap justify-between items-center gap-4 mb-4">
             <h2 className="text-lg font-bold text-base-content dark:text-base-content-dark truncate">
                {categories.find(c => c.id === selectedCategoryId)?.name || 'Select Category'}
            </h2>
            <input
              type="text"
              placeholder="Search by name or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-3 py-1 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark focus:outline-none focus:ring-2 focus:ring-primary text-sm w-full sm:w-56"
              disabled={!selectedCategoryId}
            />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {categoryVisitors.map(v => (
            <button
              key={v.id}
              onClick={() => {
                setSelectedVisitorId(v.id);
                onVisitorClick(v);
              }}
              className={`aspect-square p-2 rounded-2xl flex flex-col items-center justify-between text-center transition-all border-2 shadow-sm hover:shadow-lg dark:shadow-none ${selectedVisitorId === v.id ? 'bg-secondary/20 border-secondary scale-105' : 'bg-base-200 dark:bg-base-100-dark hover:border-primary border-transparent'}`}
            >
                <div className="flex flex-col items-center">
                    <img 
                        src={v.photo} 
                        alt={v.fullName} 
                        className="w-16 h-16 rounded-full object-cover mb-2"
                    />
                    <p className="font-semibold text-sm leading-tight text-base-content dark:text-base-content-dark break-words">
                        {v.fullName}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">ID: {v.visitorId}</p>
                </div>

                <div className={`px-2 py-0.5 rounded-full text-xs font-bold ${v.status === VisitorStatus.Inside ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {v.status}
                </div>
            </button>
          ))}
          {categoryVisitors.length === 0 && <p className="col-span-full text-center py-8 text-gray-500 text-sm">No visitors found for this category{searchTerm && ' matching your search'}.</p>}
        </div>
      </div>

      {/* Right: Details */}
      <div className="w-[360px] flex-shrink-0 bg-base-100 dark:bg-base-200-dark p-4 rounded-xl shadow-lg overflow-y-auto">
        <h2 className="text-lg font-bold mb-4 text-base-content dark:text-base-content-dark">Details</h2>
        {selectedVisitor ? (
          <div className="space-y-4">
            <div className="text-center">
                <img src={selectedVisitor.photo || 'https://i.pravatar.cc/150?u=' + selectedVisitor.id} alt="visitor" className="w-24 h-24 rounded-full mx-auto object-cover mb-2 ring-4 ring-primary/30" />
                <h3 className="text-xl font-bold text-primary dark:text-primary-light">{selectedVisitor.fullName}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{selectedVisitor.companyName}</p>
                 <p className="text-sm font-mono text-gray-500 dark:text-gray-400 mt-1 bg-base-200 dark:bg-base-100-dark inline-block px-2 py-0.5 rounded-md">
                    Visitor ID: {selectedVisitor.visitorId}
                </p>
            </div>
            <div className="border-t border-base-300 dark:border-base-100-dark pt-3 space-y-2 text-sm">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-gray-600 dark:text-gray-400">In:</span>
                <span className="font-mono">{formatDate(selectedVisitor.entryTime)} @ {formatTime(selectedVisitor.entryTime)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-semibold text-gray-600 dark:text-gray-400">Out:</span>
                 <span className="font-mono">{selectedVisitor.exitTime ? `${formatDate(selectedVisitor.exitTime)} @ ${formatTime(selectedVisitor.exitTime)}` : 'N/A'}</span>
              </div>
               <div className="flex justify-between items-center bg-base-200 dark:bg-base-100-dark p-2 rounded-md">
                <span className="font-bold text-gray-700 dark:text-gray-300">Total Stay:</span>
                <span className="font-mono font-bold text-base text-primary">{calculateDuration(selectedVisitor.entryTime, selectedVisitor.exitTime)}</span>
              </div>
            </div>
             <div className="border-t border-base-300 dark:border-base-100-dark pt-3 space-y-2">
                <h4 className="text-base font-semibold text-base-content dark:text-base-content-dark mb-1">Additional Info</h4>
                <div className="text-xs space-y-2 text-gray-600 dark:text-gray-300 bg-base-200 dark:bg-base-100-dark p-2 rounded-md">
                    <p><strong className="font-medium text-gray-800 dark:text-gray-100">Items Carried:</strong> {selectedVisitor.itemsCarried || 'N/A'}</p>
                    <p><strong className="font-medium text-gray-800 dark:text-gray-100">Voucher Details:</strong> {selectedVisitor.voucherDetails || 'N/A'}</p>
                    <p><strong className="font-medium text-gray-800 dark:text-gray-100">Other Info:</strong> {selectedVisitor.otherInfo || 'N/A'}</p>
                </div>
            </div>
            <div className="flex justify-center flex-wrap gap-2 pt-3 border-t border-base-300 dark:border-base-100-dark">
              {selectedVisitor.visitorCardImage && <button onClick={() => onShowIdCard(selectedVisitor)} className="flex items-center gap-1.5 bg-purple-500 hover:bg-purple-600 text-white font-bold py-1 px-3 rounded-lg transition-colors text-sm" aria-label="Show ID Card"><IdentificationIcon className="w-4 h-4" /> ID Card</button>}
              <button onClick={() => onShowQrCode(selectedVisitor)} className="flex items-center gap-1.5 bg-green-500 hover:bg-green-600 text-white font-bold py-1 px-3 rounded-lg transition-colors text-sm" aria-label="Show vCard QR"><QrCodeIcon className="w-4 h-4" /> vCard</button>
              <button onClick={() => onEdit(selectedVisitor)} className="flex items-center gap-1.5 bg-blue-500 hover:bg-blue-600 text-white font-bold py-1 px-3 rounded-lg transition-colors text-sm" aria-label="Edit time"><PencilIcon className="w-4 h-4" /> Edit</button>
              <button onClick={() => onDelete(selectedVisitor.id)} className="flex items-center gap-1.5 bg-red-500 hover:bg-red-600 text-white font-bold py-1 px-3 rounded-lg transition-colors text-sm" aria-label="Delete visitor"><TrashIcon className="w-4 h-4" /> Delete</button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-500 text-center text-sm">Select a visitor to see details.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VisitorTimeCard;