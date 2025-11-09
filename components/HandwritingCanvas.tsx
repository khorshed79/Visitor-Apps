import React, { useRef, useEffect, useState } from 'react';
import { GoogleGenAI } from '@google/genai';

interface HandwritingCanvasProps {
  onRecognize: (text: string) => void;
}

const HandwritingCanvas: React.FC<HandwritingCanvasProps> = ({ onRecognize }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isRecognizing, setIsRecognizing] = useState(false);

  const getContext = () => canvasRef.current?.getContext('2d');

  useEffect(() => {
    const context = getContext();
    if (context) {
      context.lineCap = 'round';
      context.strokeStyle = document.documentElement.classList.contains('dark') ? '#FFFFFF' : '#000000';
      context.lineWidth = 3;
    }

    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
                const ctx = getContext();
                if(ctx) {
                  ctx.strokeStyle = document.documentElement.classList.contains('dark') ? '#FFFFFF' : '#000000';
                }
            }
        });
    });
    observer.observe(document.documentElement, { attributes: true });

    return () => {
      document.body.style.overflow = '';
      observer.disconnect();
    };
  }, []);

  const startDrawing = (event: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    document.body.style.overflow = 'hidden';
    const context = getContext();
    if (!context) return;
    
    const { offsetX, offsetY } = getCoordinates(event);
    context.beginPath();
    context.moveTo(offsetX, offsetY);
    setIsDrawing(true);
  };

  const draw = (event: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const context = getContext();
    if (!context) return;

    const { offsetX, offsetY } = getCoordinates(event);
    context.lineTo(offsetX, offsetY);
    context.stroke();
  };

  const stopDrawing = () => {
    document.body.style.overflow = '';
    const context = getContext();
    if (!context) return;
    context.closePath();
    setIsDrawing(false);
  };

  const getCoordinates = (event: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
      if ('touches' in event) {
          const rect = canvasRef.current!.getBoundingClientRect();
          return {
              offsetX: event.touches[0].clientX - rect.left,
              offsetY: event.touches[0].clientY - rect.top,
          };
      }
      return { offsetX: event.nativeEvent.offsetX, offsetY: event.nativeEvent.offsetY };
  }

  const clearCanvas = () => {
    const context = getContext();
    if (context && canvasRef.current) {
      context.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  };

  const handleRecognize = async () => {
    if (!canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const context = getContext();
    if (!context) return;
    const pixelBuffer = new Uint32Array(context.getImageData(0, 0, canvas.width, canvas.height).data.buffer);
    const isEmpty = !pixelBuffer.some(color => color !== 0);
    if(isEmpty) {
        alert("Please write something on the canvas first.");
        return;
    }

    setIsRecognizing(true);
    try {
        const dataUrl = canvas.toDataURL('image/jpeg');
        const base64Data = dataUrl.split(',')[1];

        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        
        const imagePart = {
            inlineData: {
                mimeType: 'image/jpeg',
                data: base64Data,
            },
        };

        const textPart = {
            text: "Extract the handwritten text from this image. The text is likely a name, and could be in English or Bengali. Provide only the extracted text as a single line string.",
        };

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [textPart, imagePart] },
        });

        const text = response.text;
        
        if (text) {
            onRecognize(text.trim());
        } else {
            console.error('No text recognized from API response:', response);
            alert('Could not recognize any text. Please try writing more clearly.');
        }

    } catch (error) {
        console.error("Handwriting recognition failed:", error);
        alert("Handwriting recognition failed. Please check the console for details.");
    } finally {
        setIsRecognizing(false);
    }
  };

  return (
    <div className="bg-base-200 dark:bg-base-100-dark p-2 rounded-lg">
      <canvas
        ref={canvasRef}
        width="500"
        height="120"
        className="bg-base-100 dark:bg-base-300-dark rounded-md cursor-crosshair w-full"
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
      />
      <div className="flex justify-end gap-2 mt-2">
        <button onClick={clearCanvas} className="text-sm bg-gray-500 hover:bg-gray-600 text-white font-bold py-1 px-3 rounded-md">
          Clear
        </button>
        <button onClick={handleRecognize} disabled={isRecognizing} className="text-sm bg-secondary hover:bg-secondary-dark text-white font-bold py-1 px-3 rounded-md disabled:bg-secondary/50 disabled:cursor-not-allowed">
          {isRecognizing ? 'Recognizing...' : 'Recognize Text'}
        </button>
      </div>
    </div>
  );
};

export default HandwritingCanvas;
