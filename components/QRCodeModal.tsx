import React, { useEffect, useRef } from 'react';
import { Visitor } from '../types';

// Add this to the global window interface
declare global {
  interface Window {
    QRCode: any;
  }
}

interface QRCodeModalProps {
  visitor: Visitor;
  onClose: () => void;
}

const QRCodeModal: React.FC<QRCodeModalProps> = ({ visitor, onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const generateVCard = (v: Visitor): string => {
    let vCard = 'BEGIN:VCARD\n';
    vCard += 'VERSION:3.0\n';
    
    // Name
    const nameParts = v.fullName.split(' ');
    const lastName = nameParts.pop() || '';
    const firstName = nameParts.join(' ');
    vCard += `N:${lastName};${firstName};;;\n`;
    vCard += `FN:${v.fullName}\n`;
    
    // Organization
    if (v.companyName) {
      vCard += `ORG:${v.companyName}\n`;
    }
    
    // Phone number
    if (v.mobileNumber) {
      vCard += `TEL;TYPE=CELL:${v.mobileNumber}\n`;
    }
    
    // Photo - must be base64 and without data URI prefix
    if (v.photo && v.photo.startsWith('data:image')) {
      const photoType = v.photo.substring(v.photo.indexOf(':') + 1, v.photo.indexOf(';'));
      const photoData = v.photo.split(',')[1];
      if(photoType.toUpperCase().includes('JPEG') || photoType.toUpperCase().includes('JPG')){
         vCard += `PHOTO;ENCODING=b;TYPE=JPEG:${photoData}\n`;
      } else if (photoType.toUpperCase().includes('PNG')) {
         vCard += `PHOTO;ENCODING=b;TYPE=PNG:${photoData}\n`;
      }
    }
    
    vCard += 'END:VCARD';
    return vCard;
  };

  useEffect(() => {
    if (canvasRef.current && visitor && window.QRCode) {
      const vCardData = generateVCard(visitor);
      window.QRCode.toCanvas(canvasRef.current, vCardData, { width: 256, margin: 2 }, (error: any) => {
        if (error) console.error('QR Code generation error:', error);
      });
    }
  }, [visitor]);

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 transition-opacity p-4" onClick={onClose}>
      <div className="bg-base-100 dark:bg-base-200-dark p-6 rounded-2xl shadow-2xl w-full max-w-sm text-center" onClick={e => e.stopPropagation()}>
        <h3 className="text-xl font-bold text-primary dark:text-primary-light">Visitor vCard</h3>
        <p className="text-base-content dark:text-base-content-dark mt-1 mb-4">Scan to save contact details.</p>
        <div className="flex justify-center my-4">
          <canvas ref={canvasRef} className="rounded-lg shadow-md"></canvas>
        </div>
        <div className="text-center mt-4">
            <img src={visitor.photo} alt={visitor.fullName} className="w-20 h-20 rounded-full mx-auto object-cover mb-2 ring-4 ring-primary/30" />
            <p className="text-lg font-semibold text-base-content dark:text-base-content-dark">{visitor.fullName}</p>
            <p className="text-sm text-gray-500">{visitor.companyName}</p>
        </div>
        <button onClick={onClose} className="mt-6 bg-primary hover:bg-primary-dark text-white font-bold py-2 px-8 rounded-lg w-full">
          Close
        </button>
      </div>
    </div>
  );
};

export default QRCodeModal;
