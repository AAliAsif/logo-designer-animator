import React, { useState, useRef } from 'react';
import { UploadCloud, FileImage, AlertCircle } from 'lucide-react';

interface LogoUploaderProps {
  onUpload: (base64Data: string, mimeType: string) => void;
  isLoading: boolean;
}

export default function LogoUploader({ onUpload, isLoading }: LogoUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!file) return;

    // Check if it is an image
    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image file (PNG, JPG, or WebP).');
      return;
    }

    // Limit size to 5MB for fast base64 encoding and transmission
    if (file.size > 5 * 1024 * 1024) {
      setError('Image is too large. Please select an image under 5MB.');
      return;
    }

    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const parts = reader.result.split(',');
        const base64Data = parts[1];
        const mimeType = file.type;
        onUpload(base64Data, mimeType);
      }
    };
    reader.onerror = () => {
      setError('Failed to read the file. Please try again.');
    };
    reader.readAsDataURL(file);
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!isLoading) setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (isLoading) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFile(e.target.files[0]);
    }
  };

  const triggerInputClick = () => {
    if (!isLoading) {
      fileInputRef.current?.click();
    }
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={triggerInputClick}
        className={`border-2 border-dashed rounded-none p-8 text-center transition-all cursor-pointer flex flex-col items-center justify-center min-h-[180px] ${
          isDragging
            ? 'border-brand bg-brand/5'
            : 'border-white/10 bg-white/5 hover:bg-white/[0.08] hover:border-white/30'
        } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={onFileChange}
          accept="image/*"
          className="hidden"
          disabled={isLoading}
        />

        <div className="p-3 bg-white/5 border border-white/10 mb-3 text-brand rounded-none">
          <UploadCloud className="w-8 h-8" />
        </div>

        <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-1">
          {isLoading ? 'Processing image...' : 'Upload your logo'}
        </h3>
        <p className="text-xs text-white/50 max-w-xs leading-normal font-mono">
          Drag and drop your logo file here, or <span className="text-brand font-bold underline">browse local files</span>
        </p>
        <span className="text-[9px] uppercase tracking-wider text-white/30 mt-3 block font-mono">
          Supports PNG, JPG, or WEBP up to 5MB
        </span>
      </div>

      {error && (
        <div className="flex items-start gap-2 p-3 bg-red-950/20 border border-red-500/30 rounded-none text-red-400 text-xs leading-normal font-mono">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
