'use client';

import React, { useState, useRef } from 'react';
import { useUploadDocument } from '@/lib/hooks/useDocuments';
import { useUIStore } from '@/lib/stores/ui.store';

interface DocumentUploaderProps {
  onUploadComplete: (documentId: number) => void;
  onClose: () => void;
}

export default function DocumentUploader({
  onUploadComplete,
  onClose,
}: DocumentUploaderProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { mutateAsync: uploadDocument, isPending, uploadProgress } = useUploadDocument();
  const toast = useUIStore((state) => state.toast);

  // More lenient file validation
  const validateFile = (file: File): { valid: boolean; error?: string } => {
    // Check file extension
    const allowedExtensions = ['pdf', 'epub', 'txt', 'docx', 'doc'];
    const fileName = file.name.toLowerCase();
    const hasValidExtension = allowedExtensions.some(ext => fileName.endsWith(`.${ext}`));
    
    if (!hasValidExtension) {
      return {
        valid: false,
        error: 'Invalid file type. Please upload PDF, EPUB, TXT, or DOCX files.',
      };
    }

    // Check file size (100MB max - more lenient)
    const maxSizeMB = 100;
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      return {
        valid: false,
        error: `File too large. Maximum size is ${maxSizeMB}MB (${(file.size / 1024 / 1024).toFixed(1)}MB provided)`,
      };
    }

    // Check minimum size (1KB)
    if (file.size < 1024) {
      return {
        valid: false,
        error: 'File is too small or empty.',
      };
    }

    return { valid: true };
  };

  const handleFileSelect = (file: File) => {
    const validation = validateFile(file);
    if (!validation.valid) {
      toast.error(validation.error || 'Invalid file');
      return;
    }
    setSelectedFile(file);
    if (!title) {
      // Remove extension from filename for default title
      setTitle(file.name.replace(/\.[^/.]+$/, ''));
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = () => {
    setDragActive(false);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    try {
      // FIXED: result IS the document object, not result.document
      // The API client already extracts the document from response.data.data.document
      const document = await uploadDocument({ file: selectedFile, title: title.trim() || undefined });
      
      // Check if document has an id
      if (!document || !document.id) {
        throw new Error('Upload succeeded but document data is invalid');
      }
      
      toast.success('Document uploaded successfully');
      onUploadComplete(document.id);
      onClose();
    } catch (err: any) {
      console.error('Upload error:', err);
      const errorMessage = err?.response?.data?.error || err.message || 'Failed to upload document';
      toast.error(errorMessage);
    }
  };

  return (
    <div className="space-y-4">
      {/* File Drop Zone */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragActive
            ? 'border-blue-500 bg-blue-900/20'
            : 'border-slate-700 bg-slate-800'
        }`}
      >
        {selectedFile ? (
          <div className="space-y-2">
            <div className="text-lg text-white">{selectedFile.name}</div>
            <div className="text-sm text-slate-400">
              {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
            </div>
            <button
              onClick={() => setSelectedFile(null)}
              className="text-sm text-red-400 hover:text-red-300"
            >
              Remove
            </button>
          </div>
        ) : (
          <>
            <div className="text-slate-400 mb-4">
              Drag and drop a file here, or click to select
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Select File
            </button>
            <div className="text-xs text-slate-500 mt-2">
              Supported: PDF, EPUB, TXT, DOCX (max 100MB)
            </div>
          </>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.epub,.txt,.docx,.doc,application/pdf,application/epub+zip,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
        className="hidden"
      />

      {/* Title Input */}
      {selectedFile && (
        <div>
          <label className="block text-sm text-slate-400 mb-2">
            Document Title (optional)
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter a custom title"
            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded text-white focus:outline-none focus:border-blue-500"
          />
        </div>
      )}

      {/* Upload Progress */}
      {isPending && (
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Uploading...</span>
            <span className="text-white">{uploadProgress.percentage}%</span>
          </div>
          <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-all"
              style={{ width: `${uploadProgress.percentage}%` }}
            />
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 justify-end">
        <button
          onClick={onClose}
          disabled={isPending}
          className="px-4 py-2 bg-slate-700 text-white rounded hover:bg-slate-600 disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          onClick={handleUpload}
          disabled={!selectedFile || isPending}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending ? 'Uploading...' : 'Upload'}
        </button>
      </div>
    </div>
  );
}