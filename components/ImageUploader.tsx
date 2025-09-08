import React, { useState, useCallback } from 'react';
import { IconClose, IconUpload } from './Icon';
import { ImageFile } from '../types';

interface ImageUploaderProps {
  id: string;
  icon: React.ReactNode;
  imageData: ImageFile | null;
  onImageUpload: (file: File) => void;
  onImageRemove: () => void;
  disabled: boolean;
  helpText: string;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ id, icon, imageData, onImageUpload, onImageRemove, disabled, helpText }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type.startsWith('image/')) {
        onImageUpload(file);
      } else {
        alert("Please upload a valid image file (PNG, JPG, etc.).");
      }
    }
  };
  
  const handleDragEvents = useCallback((e: React.DragEvent<HTMLLabelElement>, dragging: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      setIsDragging(dragging);
    }
  }, [disabled]);

  const handleDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    handleDragEvents(e, false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
       if (file.type.startsWith('image/')) {
        onImageUpload(file);
      } else {
        alert("Please upload a valid image file (PNG, JPG, etc.).");
      }
    }
  }, [disabled, onImageUpload, handleDragEvents]);

  if (imageData) {
    return (
      <div className="relative w-full h-32 rounded-lg overflow-hidden group">
        <img src={`data:${imageData.mimeType};base64,${imageData.data}`} alt="Uploaded preview" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <button 
            onClick={onImageRemove}
            disabled={disabled}
            className="p-2 bg-red-600/80 text-white rounded-full hover:bg-red-500 disabled:opacity-50"
            aria-label="Remove image"
          >
            <IconClose className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <label
      htmlFor={id}
      onDragEnter={(e) => handleDragEvents(e, true)}
      onDragLeave={(e) => handleDragEvents(e, false)}
      onDragOver={(e) => handleDragEvents(e, true)}
      onDrop={handleDrop}
      className={`relative block w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
        isDragging ? 'border-[var(--accent-color)] bg-[var(--accent-color)]/10' : 'border-gray-600/80 hover:border-gray-500'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <div className="flex flex-col items-center justify-center h-full text-center text-gray-400 p-4">
        {icon}
        <span className="mt-2 text-sm font-semibold">{helpText}</span>
        <span className="mt-1 text-xs text-gray-500">Click or drag & drop</span>
      </div>
      <input
        id={id}
        type="file"
        className="hidden"
        accept="image/png, image/jpeg, image/webp"
        onChange={handleFileChange}
        disabled={disabled}
      />
    </label>
  );
};

export default ImageUploader;
