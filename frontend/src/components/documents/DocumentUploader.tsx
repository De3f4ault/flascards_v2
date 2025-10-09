import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { useUploadDocument, useValidateFile } from '@/lib/hooks/useDocuments';
import { useDocumentsStore } from '@/lib/stores/documents.store';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface DocumentUploaderProps {
  onUploadComplete?: (documentId: number) => void;
  onClose?: () => void;
}

export default function DocumentUploader({ onUploadComplete, onClose }: DocumentUploaderProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [customTitle, setCustomTitle] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const { mutate: uploadDocument, isPending, isSuccess, isError, error } = useUploadDocument();
  const { uploadProgress } = useUploadDocument();
  const { validate } = useValidateFile();

  // Handle drag events
  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  // Handle file drop
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelection(e.dataTransfer.files[0]);
    }
  }, []);

  // Handle file input change
  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelection(e.target.files[0]);
    }
  };

  // Validate and set selected file
  const handleFileSelection = (file: File) => {
    const validation = validate(file);
    
    if (!validation.valid) {
      setValidationError(validation.error || 'Invalid file');
      setSelectedFile(null);
      return;
    }

    setValidationError(null);
    setSelectedFile(file);
    setCustomTitle(file.name.replace(/\.[^/.]+$/, '')); // Remove extension
  };

  // Handle upload
  const handleUpload = () => {
    if (!selectedFile) return;

    uploadDocument(
      { file: selectedFile, title: customTitle || undefined },
      {
        onSuccess: (data) => {
          if (onUploadComplete) {
            onUploadComplete(data.document.id);
          }
          // Reset after 2 seconds
          setTimeout(() => {
            setSelectedFile(null);
            setCustomTitle('');
            if (onClose) onClose();
          }, 2000);
        },
      }
    );
  };

  // Get file icon based on type
  const getFileIcon = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    const iconClass = 'w-12 h-12';
    
    switch (ext) {
      case 'pdf':
        return <FileText className={`${iconClass} text-red-500`} />;
      case 'epub':
        return <FileText className={`${iconClass} text-blue-500`} />;
      case 'txt':
        return <FileText className={`${iconClass} text-gray-500`} />;
      case 'docx':
        return <FileText className={`${iconClass} text-blue-600`} />;
      default:
        return <FileText className={iconClass} />;
    }
  };

  // Format file size
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-6">
      {/* Upload Area */}
      {!selectedFile && !isPending && !isSuccess && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`
            relative border-2 border-dashed rounded-xl p-12 text-center
            transition-all duration-300 cursor-pointer
            ${dragActive 
              ? 'border-primary bg-primary/5 scale-105' 
              : 'border-gray-300 hover:border-primary hover:bg-gray-50'
            }
          `}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => document.getElementById('file-input')?.click()}
        >
          <input
            id="file-input"
            type="file"
            className="hidden"
            accept=".pdf,.epub,.txt,.docx"
            onChange={handleFileInput}
          />

          <motion.div
            animate={dragActive ? { scale: 1.1 } : { scale: 1 }}
            className="flex flex-col items-center gap-4"
          >
            <div className={`
              p-4 rounded-full 
              ${dragActive ? 'bg-primary/20' : 'bg-gray-100'}
              transition-colors
            `}>
              <Upload className={`w-12 h-12 ${dragActive ? 'text-primary' : 'text-gray-400'}`} />
            </div>

            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {dragActive ? 'Drop your file here' : 'Upload Document'}
              </h3>
              <p className="text-gray-600 mb-4">
                Drag and drop or click to browse
              </p>
              <p className="text-sm text-gray-500">
                Supported: PDF, EPUB, TXT, DOCX (Max 50MB)
              </p>
            </div>

            {validationError && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-2 text-red-600 bg-red-50 px-4 py-2 rounded-lg"
              >
                <AlertCircle className="w-5 h-5" />
                <span className="text-sm">{validationError}</span>
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      )}

      {/* File Preview & Upload */}
      {selectedFile && !isPending && !isSuccess && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-6"
        >
          {/* File Info Card */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                {getFileIcon(selectedFile.name)}
              </div>
              
              <div className="flex-1 min-w-0">
                <h4 className="text-lg font-semibold text-gray-900 truncate">
                  {selectedFile.name}
                </h4>
                <p className="text-sm text-gray-500 mt-1">
                  {formatFileSize(selectedFile.size)} • {selectedFile.type || 'Unknown type'}
                </p>

                {/* Custom Title Input */}
                <div className="mt-4">
                  <Label htmlFor="custom-title" className="text-sm font-medium">
                    Document Title (Optional)
                  </Label>
                  <Input
                    id="custom-title"
                    type="text"
                    placeholder="Enter a custom title..."
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    className="mt-2"
                  />
                </div>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSelectedFile(null);
                  setCustomTitle('');
                }}
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={handleUpload}
              className="flex-1 bg-gradient-to-r from-primary to-purple-600 hover:opacity-90"
            >
              <Upload className="w-5 h-5 mr-2" />
              Upload Document
            </Button>
            
            <Button
              variant="outline"
              onClick={() => {
                setSelectedFile(null);
                setCustomTitle('');
                if (onClose) onClose();
              }}
            >
              Cancel
            </Button>
          </div>
        </motion.div>
      )}

      {/* Uploading State */}
      {isPending && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm"
        >
          <div className="flex items-center gap-4 mb-4">
            <Loader2 className="w-6 h-6 text-primary animate-spin" />
            <div className="flex-1">
              <h4 className="font-semibold text-gray-900">Uploading Document...</h4>
              <p className="text-sm text-gray-500">{selectedFile?.name}</p>
            </div>
          </div>

          <Progress value={uploadProgress.percentage} className="h-2" />
          
          <div className="flex justify-between text-sm text-gray-600 mt-2">
            <span>{uploadProgress.percentage}% Complete</span>
            <span>
              {formatFileSize(uploadProgress.loaded)} / {formatFileSize(uploadProgress.total)}
            </span>
          </div>
        </motion.div>
      )}

      {/* Success State */}
      {isSuccess && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-green-50 border border-green-200 rounded-xl p-6 shadow-sm"
        >
          <div className="flex items-center gap-4">
            <CheckCircle className="w-12 h-12 text-green-600" />
            <div>
              <h4 className="font-semibold text-green-900 text-lg">Upload Successful!</h4>
              <p className="text-green-700 text-sm mt-1">
                Your document is being processed and will be ready shortly.
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Error State */}
      {isError && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-red-50 border border-red-200 rounded-xl p-6 shadow-sm"
        >
          <div className="flex items-center gap-4">
            <AlertCircle className="w-12 h-12 text-red-600" />
            <div>
              <h4 className="font-semibold text-red-900 text-lg">Upload Failed</h4>
              <p className="text-red-700 text-sm mt-1">
                {error instanceof Error ? error.message : 'An error occurred during upload'}
              </p>
            </div>
          </div>
          
          <Button
            onClick={() => setSelectedFile(null)}
            variant="outline"
            className="mt-4"
          >
            Try Again
          </Button>
        </motion.div>
      )}
    </div>
  );
}