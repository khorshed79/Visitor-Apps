import React, { useState } from 'react';
import { Visitor } from '../types';
import { WhatsappIcon } from './icons/IconComponents';
import { CheckCircleIcon } from '@heroicons/react/24/outline';


interface CardModalProps {
  visitor: Visitor;
  cardImage: string;
  onClose: () => void;
  getWhatsAppDetails?: (visitor: Visitor) => { whatsappNumber: string; message: string } | null;
}

// Helper to convert data URL to File object for Web Share API
async function dataUrlToFile(dataUrl: string, filename: string): Promise<File | null> {
    try {
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        return new File([blob], filename, { type: blob.type });
    } catch (e) {
        console.error("Error converting data URL to file:", e);
        return null;
    }
}


const CardModal: React.FC<CardModalProps> = ({ visitor, cardImage, onClose, getWhatsAppDetails }) => {
  const [postClickState, setPostClickState] = useState<'idle' | 'clicked'>('idle');
  const [clipboardStatus, setClipboardStatus] = useState<'idle' | 'success' | 'error'>('idle');
  
  const downloadImage = () => {
    const link = document.createElement('a');
    link.href = cardImage;
    link.download = `visitor-pass-${visitor.visitorId || visitor.fullName.replace(/\s+/g, '-')}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  const useShareApi = isMobile && !!navigator.share;


  const handleSend = async () => {
    if (!getWhatsAppDetails) return;

    const details = getWhatsAppDetails(visitor);
    if (!details) return;
    
    const { whatsappNumber, message } = details;
    const filename = `visitor-pass-${visitor.visitorId || visitor.fullName.replace(/\s+/g, '-')}.png`;

    // Use Web Share API ONLY on mobile devices
    if (useShareApi) {
        const file = await dataUrlToFile(cardImage, filename);
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
            try {
                await navigator.share({
                    files: [file],
                    text: message,
                    title: 'Visitor Pass',
                });
                onClose(); // Success, close modal
                return;
            } catch (error) {
                console.log('Web Share API was cancelled or failed:', error);
                return; // User cancelled, do nothing.
            }
        }
    }
    
    // Fallback for desktop (or mobile without share): Try to copy to clipboard first
    try {
      const response = await fetch(cardImage);
      const blob = await response.blob();
      if (navigator.clipboard && navigator.clipboard.write) {
        await navigator.clipboard.write([
          new ClipboardItem({ [blob.type]: blob })
        ]);
        setClipboardStatus('success');
      } else {
        throw new Error('Clipboard API not supported for images.');
      }
    } catch (error) {
      console.error('Failed to copy image to clipboard, falling back to download:', error);
      setClipboardStatus('error');
      downloadImage(); // Fallback to downloading the image
    }

    const url = `https://api.whatsapp.com/send?phone=${whatsappNumber}&text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    setPostClickState('clicked');
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 transition-opacity" onClick={onClose}>
      <div className="bg-base-100 dark:bg-base-200-dark p-6 rounded-2xl shadow-2xl w-full max-w-md" onClick={e => e.stopPropagation()}>
        <div className="text-center mb-4">
            <h2 className="text-xl font-bold text-primary dark:text-primary-light">{getWhatsAppDetails ? 'Visitor Pass Generated' : 'Visitor Pass'}</h2>
            
            {/* Dynamic instructions for desktop */}
            {getWhatsAppDetails && !useShareApi && (
                <div className={`mt-2 text-sm p-3 rounded-lg transition-all duration-300 ${postClickState === 'clicked' ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300' : 'bg-base-200 dark:bg-base-100-dark text-gray-600 dark:text-gray-400'}`}>
                   {postClickState === 'clicked' ? (
                        <div className="flex items-start justify-center gap-2">
                            <CheckCircleIcon className="w-6 h-6 flex-shrink-0 mt-0.5"/>
                            <div className="text-left">
                                <p className="font-semibold">
                                    {clipboardStatus === 'success' ? 'Image Copied!' : 'Image Downloaded!'}
                                </p>
                                {clipboardStatus === 'success' ? (
                                    <ol className="text-xs list-decimal list-inside mt-1 space-y-1">
                                        <li>WhatsApp has opened in a new tab.</li>
                                        <li>
                                            Go to the chat and paste the image by pressing{' '}
                                            <kbd className="font-sans">Ctrl</kbd> + <kbd className="font-sans">V</kbd>.
                                        </li>
                                    </ol>
                                ) : (
                                    <ol className="text-xs list-decimal list-inside mt-1 space-y-1">
                                        <li>WhatsApp has opened in a new tab.</li>
                                        <li>Find the downloaded image in your Downloads folder.</li>
                                        <li>Attach the image to the chat and send.</li>
                                    </ol>
                                )}
                            </div>
                        </div>
                   ) : (
                        <p>Clicking 'Send' will copy the image to your clipboard and open WhatsApp.</p>
                   )}
                </div>
            )}
        </div>

        <div className="flex justify-center my-4">
          <img src={cardImage} alt={`ID Card for ${visitor.fullName}`} className="rounded-lg shadow-md max-w-full" />
        </div>

        <div className="flex flex-col gap-3 mt-6">
            {getWhatsAppDetails && (
                 <button 
                    onClick={handleSend} 
                    className="w-full flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg transition-colors text-sm disabled:bg-green-400 disabled:cursor-not-allowed"
                    disabled={postClickState === 'clicked' && !useShareApi}
                 >
                    <WhatsappIcon className="w-5 h-5" />
                    {useShareApi ? 'Share on WhatsApp' : 'Send via WhatsApp'}
                </button>
            )}
        </div>
         <button onClick={onClose} className="mt-3 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg w-full text-sm">
            Close
        </button>
      </div>
    </div>
  );
};

export default CardModal;