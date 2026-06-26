import React, { useState, useRef, useEffect } from 'react';
import { Image, X, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AIInputProps {
  onSubmit: (text: string, images: string[]) => void;
  disabled?: boolean;
}

const CYCLE_PLACEHOLDERS = [
  "Ask who built this road segment...",
  "Query the capital budget audit data...",
  "Investigate defect repair records...",
  "Check PWD penalty clauses & legal rules..."
];

export const AIInput: React.FC<AIInputProps> = ({ onSubmit, disabled = false }) => {
  const [text, setText] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cycle placeholders every 3 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % CYCLE_PLACEHOLDERS.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  // Auto-resize height
  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };

  const handleImageUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file) => {
        if (!file.type.startsWith('image/')) return;
        const reader = new FileReader();
        reader.onloadend = () => {
          setImages((prev) => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
    // Reset file input value to allow uploading same file again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() && images.length === 0) return;
    onSubmit(text, images);
    setText('');
    setImages([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(e);
    }
  };

  return (
    <form onSubmit={handleSend} className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-3 shadow-2xl relative">
      {/* Uploaded Image Thumbnails Panel */}
      {images.length > 0 && (
        <div className="flex flex-wrap gap-2.5 mb-3.5 p-2 bg-slate-950/80 border border-slate-800/60 rounded-xl">
          {images.map((img, idx) => (
            <div key={idx} className="relative w-14 h-14 rounded-lg overflow-hidden group border border-slate-700/50">
              <img src={img} alt="attachment" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => removeImage(idx)}
                className="absolute top-0.5 right-0.5 bg-slate-950/80 rounded-full p-0.5 text-slate-400 hover:text-red-400 border border-slate-700/40 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Input Core Area */}
      <div className="flex items-end gap-3 relative min-h-[44px]">
        {/* Hidden File Input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          multiple
          className="hidden"
        />

        {/* Attachment FAB */}
        <button
          type="button"
          onClick={handleImageUploadClick}
          disabled={disabled}
          className="flex items-center justify-center w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 hover:border-emerald-500/50 text-slate-400 hover:text-emerald-400 disabled:opacity-40 disabled:hover:text-slate-400 transition duration-300 shrink-0"
          title="Upload field defect photos"
        >
          <Image className="w-5 h-5" />
        </button>

        {/* Dynamic Textarea with Cycling Placeholders */}
        <div className="flex-1 relative min-h-[40px]">
          {/* Animated Placeholders Overlay */}
          {text.length === 0 && (
            <div className="absolute inset-0 px-3 py-2 text-sm text-slate-500 pointer-events-none select-none overflow-hidden h-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={placeholderIndex}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -20, opacity: 0 }}
                  transition={{ duration: 0.35, ease: "easeInOut" }}
                  className="font-medium"
                >
                  {CYCLE_PLACEHOLDERS[placeholderIndex]}
                </motion.div>
              </AnimatePresence>
            </div>
          )}

          <textarea
            ref={textareaRef}
            value={text}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            rows={1}
            className="w-full bg-transparent border-0 text-sm text-slate-100 placeholder-transparent focus:outline-none focus:ring-0 px-3 py-2 resize-none max-h-36 min-h-[40px] font-sans"
          />
        </div>

        {/* Send Action */}
        <button
          type="submit"
          disabled={disabled || (!text.trim() && images.length === 0)}
          className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 disabled:from-slate-800 disabled:to-slate-800 disabled:border disabled:border-slate-850 text-slate-900 disabled:text-slate-600 transition-all duration-300 shrink-0 hover:shadow-lg hover:shadow-emerald-500/10 active:scale-95"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
};
export default AIInput;
