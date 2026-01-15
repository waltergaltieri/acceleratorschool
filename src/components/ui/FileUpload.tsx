import React, { useState, useRef, useCallback } from 'react';
import { ProgressBar } from './ProgressBar';
import { Button } from './Button';
import type { DocumentType } from '../../types';

export interface FileUploadProps {
  onFileSelect?: (files: File[]) => void;
  onUploadComplete?: (results: UploadResult[]) => void;
  onUploadProgress?: (progress: number, file: File) => void;
  acceptedTypes?: string[];
  maxFileSize?: number; // in bytes
  maxFiles?: number;
  multiple?: boolean;
  disabled?: boolean;
  className?: string;
  documentType?: DocumentType;
}

export interface UploadResult {
  file: File;
  success: boolean;
  url?: string;
  error?: string;
  progress: number;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  onFileSelect,
  onUploadComplete,
  onUploadProgress,
  acceptedTypes = ['image/*', 'application/pdf', '.doc', '.docx'],
  maxFileSize = 10 * 1024 * 1024, // 10MB
  maxFiles = 5,
  multiple = true,
  disabled = false,
  className = '',
  documentType
}) => {
  const [files, setFiles] = useState<File[]>([]);
  const [uploadResults, setUploadResults] = useState<UploadResult[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): string | null => {
    // Check file size
    if (file.size > maxFileSize) {
      return `El archivo es demasiado grande. Máximo ${formatFileSize(maxFileSize)}.`;
    }

    // Check file type
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    const isValidType = acceptedTypes.some(type => {
      if (type.startsWith('.')) {
        return type.toLowerCase() === fileExtension;
      }
      if (type.includes('/*')) {
        const mimeCategory = type.split('/')[0];
        return file.type.startsWith(mimeCategory);
      }
      return file.type === type;
    });

    if (!isValidType) {
      return `Tipo de archivo no válido. Tipos aceptados: ${acceptedTypes.join(', ')}.`;
    }

    return null;
  };

  const handleFileSelect = useCallback((selectedFiles: FileList | null) => {
    if (!selectedFiles || disabled) return;

    const fileArray = Array.from(selectedFiles);
    const validFiles: File[] = [];
    const errors: string[] = [];

    // Validate each file
    fileArray.forEach(file => {
      const error = validateFile(file);
      if (error) {
        errors.push(`${file.name}: ${error}`);
      } else {
        validFiles.push(file);
      }
    });

    // Check total file count
    const totalFiles = files.length + validFiles.length;
    if (totalFiles > maxFiles) {
      errors.push(`Máximo ${maxFiles} archivos permitidos.`);
      return;
    }

    if (errors.length > 0) {
      // Handle errors (could show toast notifications)
      console.error('File validation errors:', errors);
      return;
    }

    const newFiles = [...files, ...validFiles];
    setFiles(newFiles);
    onFileSelect?.(newFiles);
  }, [files, disabled, maxFiles, acceptedTypes, maxFileSize, onFileSelect]);

  const simulateUpload = async (file: File): Promise<UploadResult> => {
    return new Promise((resolve) => {
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 15 + 5; // Random progress between 5-20%
        
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          
          // Simulate success/failure (95% success rate)
          const success = Math.random() > 0.05;
          
          resolve({
            file,
            success,
            progress: 100,
            url: success ? `https://mock-storage.com/${file.name}` : undefined,
            error: success ? undefined : 'Error simulado de carga'
          });
        } else {
          onUploadProgress?.(progress, file);
        }
      }, 100 + Math.random() * 200); // Random interval between 100-300ms
    });
  };

  const handleUpload = async () => {
    if (files.length === 0 || isUploading) return;

    setIsUploading(true);
    const results: UploadResult[] = [];

    // Initialize upload results
    const initialResults = files.map(file => ({
      file,
      success: false,
      progress: 0
    }));
    setUploadResults(initialResults);

    // Upload files sequentially (could be parallel)
    for (const file of files) {
      try {
        const result = await simulateUpload(file);
        results.push(result);
        
        // Update results as each file completes
        setUploadResults(prev => 
          prev.map(r => r.file === file ? result : r)
        );
      } catch (error) {
        results.push({
          file,
          success: false,
          progress: 0,
          error: 'Error de carga'
        });
      }
    }

    setIsUploading(false);
    onUploadComplete?.(results);
  };

  const removeFile = (fileToRemove: File) => {
    const newFiles = files.filter(file => file !== fileToRemove);
    setFiles(newFiles);
    setUploadResults(prev => prev.filter(result => result.file !== fileToRemove));
    onFileSelect?.(newFiles);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) {
      setIsDragOver(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (!disabled) {
      handleFileSelect(e.dataTransfer.files);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (file: File) => {
    if (file.type.startsWith('image/')) {
      return (
        <svg className="w-8 h-8 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
        </svg>
      );
    } else if (file.type === 'application/pdf') {
      return (
        <svg className="w-8 h-8 text-red-500" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
        </svg>
      );
    } else {
      return (
        <svg className="w-8 h-8 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
        </svg>
      );
    }
  };

  return (
    <div className={className}>
      {/* Drop zone */}
      <div
        className={`
          relative border-2 border-dashed rounded-lg p-6 text-center transition-colors
          ${isDragOver 
            ? 'border-blue-400 bg-blue-50' 
            : 'border-gray-300 hover:border-gray-400'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !disabled && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple={multiple}
          accept={acceptedTypes.join(',')}
          onChange={(e) => handleFileSelect(e.target.files)}
          className="hidden"
          disabled={disabled}
        />

        <div className="space-y-2">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            stroke="currentColor"
            fill="none"
            viewBox="0 0 48 48"
          >
            <path
              d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div className="text-sm text-gray-600">
            <span className="font-medium text-blue-600 hover:text-blue-500">
              Haz clic para subir
            </span>
            {' o arrastra y suelta'}
          </div>
          <p className="text-xs text-gray-500">
            {acceptedTypes.join(', ')} hasta {formatFileSize(maxFileSize)}
          </p>
          {documentType && (
            <p className="text-xs text-blue-600 font-medium">
              Tipo de documento: {documentType}
            </p>
          )}
        </div>
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="mt-4 space-y-2">
          <h4 className="text-sm font-medium text-gray-900">
            Archivos seleccionados ({files.length})
          </h4>
          
          {files.map((file, index) => {
            const result = uploadResults.find(r => r.file === file);
            
            return (
              <div
                key={`${file.name}-${index}`}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  {getFileIcon(file)}
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {file.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatFileSize(file.size)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  {/* Upload progress */}
                  {result && result.progress > 0 && (
                    <div className="w-24">
                      <ProgressBar
                        value={result.progress}
                        size="sm"
                        color={result.success ? 'success' : result.error ? 'error' : 'primary'}
                      />
                    </div>
                  )}

                  {/* Status */}
                  {result?.success && (
                    <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  )}

                  {result?.error && (
                    <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  )}

                  {/* Remove button */}
                  {!isUploading && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFile(file);
                      }}
                      className="text-gray-400 hover:text-red-500 transition-colors"
                      disabled={disabled}
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {/* Upload button */}
          {files.length > 0 && !isUploading && uploadResults.length === 0 && (
            <div className="flex justify-end mt-4">
              <Button onClick={handleUpload} disabled={disabled}>
                Subir {files.length} archivo{files.length > 1 ? 's' : ''}
              </Button>
            </div>
          )}

          {/* Upload summary */}
          {uploadResults.length > 0 && !isUploading && (
            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800">
                Carga completada: {uploadResults.filter(r => r.success).length} exitosos, {uploadResults.filter(r => !r.success).length} fallidos
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FileUpload;