import React, { useState, useCallback } from 'react';
import { UploadIcon, CloseIcon } from './UI';

interface ComponentInputFormProps {
  componentName: string;
  setComponentName: (name: string) => void;
  imagePreviewUrl: string | null;
  handleFileSelect: (file: File | null) => void;
  handleRemoveImage: () => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  isLoading: boolean;
}

const ComponentInputForm: React.FC<ComponentInputFormProps> = ({
  componentName,
  setComponentName,
  imagePreviewUrl,
  handleFileSelect,
  handleRemoveImage,
  onSubmit,
  isLoading,
}) => {
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const handleDragEvents = (e: React.DragEvent<HTMLLabelElement>, isOver: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(isOver);
  };
  
  const handleDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    handleDragEvents(e, false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelect(e.dataTransfer.files[0]);
      e.dataTransfer.clearData();
    }
  }, [handleFileSelect]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileSelect(e.target.files[0]);
    } else {
        handleFileSelect(null);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div>
        <label htmlFor="componentName" className="block text-sm font-medium text-gray-700 mb-2">
          Component Name
        </label>
        <input
          type="text"
          id="componentName"
          value={componentName}
          onChange={(e) => setComponentName(e.target.value)}
          placeholder="e.g. AppToast, Button, Spinner..."
          required
          className="w-full bg-white text-gray-900 border border-gray-300 rounded-xl px-6 py-3 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-shadow"
          aria-label="Component Name"
        />
      </div>

      <div>
        <span className="block text-sm font-medium text-gray-700 mb-2">
          Component Image
        </span>
        {imagePreviewUrl ? (
          <div className="relative group">
            <img src={imagePreviewUrl} alt="Component preview" className="w-full rounded-xl object-contain max-h-72 border border-gray-200 bg-gray-50" />
            <button
              type="button"
              onClick={handleRemoveImage}
              className="absolute top-2 right-2 p-1.5 bg-black/50 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black/50 focus:ring-white"
              aria-label="Remove image"
            >
              <CloseIcon className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <label
            htmlFor="imageUpload"
            className={`relative flex items-center justify-center w-full p-8 border-2 border-gray-300 border-dashed rounded-xl cursor-pointer bg-gray-50 transition-colors ${isDraggingOver ? 'border-blue-500 bg-blue-50' : 'hover:border-gray-400'}`}
            onDragEnter={(e) => handleDragEvents(e, true)}
            onDragOver={(e) => handleDragEvents(e, true)}
            onDragLeave={(e) => handleDragEvents(e, false)}
            onDrop={handleDrop}
          >
            <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
              <div className="flex-shrink-0 flex items-center justify-center w-16 h-16 border border-gray-300 rounded-full">
                <UploadIcon className="h-8 w-8 text-gray-500" />
              </div>
              <div>
                <p className="font-semibold text-gray-700">
                  <span className="text-blue-600 hover:text-blue-500">Click to upload</span> or drag and drop
                </p>
                <p className="text-sm text-gray-500">JPG, PNG, or other image formats (max. 10MB)</p>
              </div>
            </div>
            <input id="imageUpload" name="imageUpload" type="file" className="sr-only" accept="image/*" onChange={handleInputChange} required={!imagePreviewUrl} />
          </label>
        )}
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-black text-white font-semibold px-6 h-16 rounded-full hover:bg-gray-800 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 text-base"
      >
        {isLoading ? 'Generating Docs...' : 'Generate Documentation'}
      </button>
    </form>
  );
};

export default ComponentInputForm;
