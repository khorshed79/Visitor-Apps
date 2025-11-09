import React, { useState, useMemo, useRef } from 'react';
import { VisitorCategory, CategoryVisitor, Visitor } from '../types';
import { TrashIcon, PencilIcon, PhotoIcon, ArrowUpIcon, ArrowDownIcon, UserCircleIcon, PencilSquareIcon } from './icons/IconComponents';
import HandwritingCanvas from './HandwritingCanvas';

interface ManageCategoriesProps {
  visitors: Visitor[];
  categories: VisitorCategory[];
  onAddCategory: (name: string) => void;
  onDeleteCategory: (id: string) => void;
  onAddVisitorToCategory: (categoryId: string, visitor: { name: string; photo: string; }) => void;
  onDeleteVisitorFromCategory: (categoryId: string, visitorId: string) => void;
  onUpdateVisitorInCategory: (categoryId: string, visitor: CategoryVisitor) => void;
  onReorderVisitorInCategory: (categoryId: string, visitorId: string, direction: 'up' | 'down') => void;
}

const ManageCategories: React.FC<ManageCategoriesProps> = (props) => {
  const { visitors, categories, onAddCategory, onDeleteCategory, onAddVisitorToCategory, onDeleteVisitorFromCategory, onUpdateVisitorInCategory, onReorderVisitorInCategory } = props;
  
  const [newCategoryName, setNewCategoryName] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(categories[0]?.id || null);
  
  const [visitorName, setVisitorName] = useState('');
  const [visitorPhoto, setVisitorPhoto] = useState<string>('');
  const [editingVisitor, setEditingVisitor] = useState<CategoryVisitor | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCameraOn, setIsCameraOn] = useState(false);

  const selectedCategory = useMemo(() => {
    return categories.find(c => c.id === selectedCategoryId) || null;
  }, [categories, selectedCategoryId]);

  const handleAddCategory = () => {
    if (newCategoryName.trim()) {
      onAddCategory(newCategoryName.trim());
      setNewCategoryName('');
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setVisitorPhoto(event.target?.result as string);
      };
      reader.readAsDataURL(e.target.files[0]);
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
              setVisitorPhoto(dataUrl);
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

  const resetVisitorForm = () => {
    setVisitorName('');
    setVisitorPhoto('');
    setEditingVisitor(null);
    if (isCameraOn) {
        stopCamera();
    }
  }

  const handleVisitorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCategoryId || !visitorName || !visitorPhoto) {
        alert("Please provide visitor name and photo.");
        return;
    }

    if (editingVisitor) {
        onUpdateVisitorInCategory(selectedCategoryId, { ...editingVisitor, name: visitorName, photo: visitorPhoto });
    } else {
        onAddVisitorToCategory(selectedCategoryId, { name: visitorName, photo: visitorPhoto });
    }
    resetVisitorForm();
  };

  const handleEditClick = (visitor: CategoryVisitor) => {
    setEditingVisitor(visitor);
    setVisitorName(visitor.name);
    setVisitorPhoto(visitor.photo);
     if (isCameraOn) {
        stopCamera();
    }
  }
  
  return (
    <div className="flex h-[calc(100vh-4rem)] p-4 gap-4">
        {/* Left Panel: Categories List */}
        <div className="w-1/3 flex-shrink-0 bg-base-100 dark:bg-base-200-dark p-4 rounded-xl shadow-lg flex flex-col">
            <h2 className="text-lg font-bold mb-4 text-base-content dark:text-base-content-dark">Categories</h2>
            <div className="flex space-x-2 mb-4">
                <input
                    type="text" value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="New category name"
                    className="flex-grow p-2 border rounded-lg bg-base-200 dark:bg-base-100-dark border-base-300 dark:border-base-200-dark focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                    onKeyPress={(e) => e.key === 'Enter' && handleAddCategory()}
                />
                <button onClick={handleAddCategory} className="bg-primary hover:bg-primary-dark text-white font-bold py-1 px-3 rounded-lg transition-colors text-sm">Add</button>
            </div>
            <ul className="space-y-2 overflow-y-auto text-sm">
                {categories.map((cat) => (
                    <li key={cat.id} className={`flex justify-between items-center p-2 rounded-lg cursor-pointer ${selectedCategoryId === cat.id ? 'bg-primary/20' : 'hover:bg-base-200 dark:hover:bg-base-100-dark'}`}
                        onClick={() => setSelectedCategoryId(cat.id)}>
                        <span className={`font-medium ${selectedCategoryId === cat.id ? 'text-primary-dark dark:text-primary-light' : ''}`}>{cat.name}</span>
                        <button onClick={(e) => { e.stopPropagation(); onDeleteCategory(cat.id); }}
                            className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-100 dark:hover:bg-red-500/20 opacity-50 hover:opacity-100 transition-opacity">
                            <TrashIcon className="w-4 h-4" />
                        </button>
                    </li>
                ))}
            </ul>
        </div>

        {/* Right Panel: Visitor Management for Selected Category */}
        <div className="w-2/3 flex-grow bg-base-100 dark:bg-base-200-dark p-4 rounded-xl shadow-lg flex flex-col gap-4 overflow-y-auto">
            {!selectedCategory ? (
                <div className="flex items-center justify-center h-full text-gray-500">Select a category to manage visitors.</div>
            ) : (
                <>
                    <div>
                        <h2 className="text-xl font-bold mb-2 text-base-content dark:text-base-content-dark">Manage: <span className="text-primary">{selectedCategory.name}</span></h2>
                        <form onSubmit={handleVisitorSubmit} className="bg-base-200 dark:bg-base-100-dark p-4 rounded-lg space-y-3">
                            <h3 className="font-semibold text-base">{editingVisitor ? 'Edit Visitor' : 'Add New Visitor'}</h3>
                            <div className="flex items-start gap-4">
                                <div className="w-20 h-20 flex-shrink-0 border-2 border-dashed rounded-lg flex items-center justify-center bg-base-100 dark:bg-base-300-dark relative overflow-hidden">
                                    {isCameraOn ? (
                                        <video ref={videoRef} autoPlay muted playsInline className="absolute top-0 left-0 w-full h-full object-cover"></video>
                                    ) : visitorPhoto ? (
                                        <img src={visitorPhoto} alt="Preview" className="w-full h-full object-cover rounded-md" />
                                    ) : (
                                        <PhotoIcon className="w-8 h-8 text-gray-400" />
                                    )}
                                    <canvas ref={canvasRef} className="hidden"></canvas>
                                </div>
                                <div className="flex-grow space-y-2">
                                    <input type="text" placeholder="Visitor's Full Name" value={visitorName} onChange={e => setVisitorName(e.target.value)} required className="w-full p-2 border rounded-lg bg-base-100 dark:bg-base-300-dark border-base-300 dark:border-base-200-dark text-sm"/>
                                    <div className="flex gap-2 flex-wrap">
                                        {isCameraOn ? (
                                            <>
                                                <button type="button" onClick={takePhoto} className="text-xs bg-green-500 hover:bg-green-600 text-white font-bold py-1 px-3 rounded-md">Take Photo</button>
                                                <button type="button" onClick={stopCamera} className="text-xs bg-gray-500 hover:bg-gray-600 text-white font-bold py-1 px-3 rounded-md">Cancel</button>
                                            </>
                                        ) : (
                                            <>
                                                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" ref={fileInputRef}/>
                                                <button type="button" onClick={() => fileInputRef.current?.click()} className="text-xs bg-blue-500 hover:bg-blue-600 text-white font-bold py-1 px-3 rounded-md">Add Photo</button>
                                                <button type="button" onClick={startCamera} className="text-xs bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-1 px-3 rounded-md">Capture</button>
                                                {visitorPhoto && <button type="button" onClick={() => setVisitorPhoto('')} className="text-xs bg-red-500 hover:bg-red-600 text-white font-bold py-1 px-3 rounded-md">Delete</button>}
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="flex justify-end gap-2">
                                {editingVisitor && <button type="button" onClick={resetVisitorForm} className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-3 rounded-lg text-sm">Cancel</button>}
                                <button type="submit" className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-3 rounded-lg text-sm">{editingVisitor ? 'Save Changes' : 'Add Visitor'}</button>
                            </div>
                        </form>
                    </div>

                    <div className="space-y-2">
                         <h3 className="font-semibold text-base">Visitor List</h3>
                         {selectedCategory.visitors.map((visitor, index) => {
                            const mainVisitor = visitors.find(v => v.categoryVisitorId === visitor.id);
                             return (
                             <div key={visitor.id} className="flex items-center gap-3 bg-base-200 dark:bg-base-100-dark p-2 rounded-lg">
                                 <img src={visitor.photo} alt={visitor.name} className="w-10 h-10 rounded-full object-cover"/>
                                 <div className="flex-grow">
                                     <p className="font-semibold text-sm">{visitor.name}</p>
                                     <p className="text-xs text-gray-500">
                                        ID: {mainVisitor?.visitorId ?? 'N/A'} &bull; Added: {visitor.dateAdded.toLocaleDateString()}
                                    </p>
                                 </div>
                                 <div className="flex items-center gap-1">
                                    <button onClick={() => onReorderVisitorInCategory(selectedCategoryId, visitor.id, 'up')} disabled={index === 0} className="p-1 rounded-full hover:bg-base-300 disabled:opacity-30"><ArrowUpIcon className="w-4 h-4"/></button>
                                    <button onClick={() => onReorderVisitorInCategory(selectedCategoryId, visitor.id, 'down')} disabled={index === selectedCategory.visitors.length - 1} className="p-1 rounded-full hover:bg-base-300 disabled:opacity-30"><ArrowDownIcon className="w-4 h-4"/></button>
                                 </div>
                                 <div className="flex items-center gap-1">
                                     <button onClick={() => handleEditClick(visitor)} className="p-1.5 rounded-full hover:bg-yellow-100 text-yellow-500"><PencilIcon className="w-4 h-4" /></button>
                                     <button onClick={() => onDeleteVisitorFromCategory(selectedCategoryId, visitor.id)} className="p-1.5 rounded-full hover:bg-red-100 text-red-500"><TrashIcon className="w-4 h-4" /></button>
                                 </div>
                             </div>
                         )})}
                         {selectedCategory.visitors.length === 0 && <p className="text-center py-4 text-gray-500 text-sm">No visitors added to this category yet.</p>}
                    </div>

                    <div className="border-t-2 border-dashed pt-4">
                        <h3 className="font-semibold text-base flex items-center gap-2 mb-2"><PencilSquareIcon /> Handwriting Input</h3>
                        <HandwritingCanvas onRecognize={(text) => setVisitorName(text)} />
                    </div>
                </>
            )}
        </div>
    </div>
  );
};

export default ManageCategories;