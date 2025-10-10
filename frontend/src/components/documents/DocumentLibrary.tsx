'use client';

import React, { useState } from 'react';
import { useDocuments, useDeleteDocument } from '@/lib/hooks/useDocuments';
import type { Document } from '@/lib/types/document.types';
import { useUIStore } from '@/lib/stores/ui.store';

interface DocumentLibraryProps {
  onDocumentClick: (document: Document) => void;
  onUploadClick: () => void;
  onGenerateClick: (document: Document) => void;
}

export default function DocumentLibrary({
  onDocumentClick,
  onUploadClick,
  onGenerateClick,
}: DocumentLibraryProps) {
  const [filters, setFilters] = useState({
    sort_by: 'upload_date' as const,
    order: 'desc' as const,
    file_type: 'all' as const,
  });

  const { data, isLoading, error } = useDocuments(filters);
  const deleteDocument = useDeleteDocument();
  const toast = useUIStore((state) => state.toast);

  const handleDelete = async (documentId: number, filename: string) => {
    if (!confirm(`Delete "${filename}"?`)) return;

    try {
      await deleteDocument.mutateAsync(documentId);
      toast.success('Document deleted successfully');
    } catch (err) {
      toast.error('Failed to delete document');
    }
  };

  // Helper to convert bytes to MB
  const bytesToMB = (bytes: number) => (bytes / (1024 * 1024)).toFixed(1);

  if (error) {
    return (
      <div className="p-4 bg-red-900/20 border border-red-800 rounded text-red-400">
        Error loading documents: {error.message}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Documents</h2>
          <p className="text-slate-400">Upload and manage your documents</p>
        </div>
        <button
          onClick={onUploadClick}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Upload Document
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <select
          value={filters.file_type}
          onChange={(e) => setFilters({ ...filters, file_type: e.target.value as any })}
          className="px-3 py-2 bg-slate-800 border border-slate-700 rounded text-white"
        >
          <option value="all">All Types</option>
          <option value="pdf">PDF</option>
          <option value="epub">EPUB</option>
          <option value="txt">Text</option>
          <option value="docx">Word</option>
        </select>

        <select
          value={filters.sort_by}
          onChange={(e) => setFilters({ ...filters, sort_by: e.target.value as any })}
          className="px-3 py-2 bg-slate-800 border border-slate-700 rounded text-white"
        >
          <option value="upload_date">Upload Date</option>
          <option value="filename">Name</option>
          <option value="file_size">Size</option>
        </select>

        <select
          value={filters.order}
          onChange={(e) => setFilters({ ...filters, order: e.target.value as any })}
          className="px-3 py-2 bg-slate-800 border border-slate-700 rounded text-white"
        >
          <option value="desc">Newest First</option>
          <option value="asc">Oldest First</option>
        </select>
      </div>

      {/* Storage Stats */}
      {data?.storage_stats && (
        <div className="p-4 bg-slate-800 border border-slate-700 rounded">
          <div className="flex items-center justify-between mb-2">
            <div>
              <div className="text-sm font-medium text-white">
                {bytesToMB(data.storage_stats.used_bytes || 0)} MB
              </div>
              <div className="text-xs text-slate-400">
                of {bytesToMB(data.storage_stats.max_bytes || 0)} MB capacity
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm font-medium text-blue-400">
                {(data.storage_stats.used_percentage || 0).toFixed(1)}%
              </div>
              <div className="text-xs text-slate-400">utilized</div>
            </div>
          </div>
          <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                (data.storage_stats.used_percentage || 0) > 90
                  ? 'bg-red-500'
                  : (data.storage_stats.used_percentage || 0) > 75
                  ? 'bg-yellow-500'
                  : 'bg-blue-500'
              }`}
              style={{ width: `${data.storage_stats.used_percentage || 0}%` }}
            />
          </div>
        </div>
      )}

      {/* Documents List */}
      {isLoading ? (
        <div className="text-center py-8 text-slate-400">Loading documents...</div>
      ) : data?.documents && data.documents.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.documents.map((doc) => (
            <div
              key={doc.id}
              className="p-4 bg-slate-800 border border-slate-700 rounded hover:border-slate-600"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1 min-w-0 pr-2">
                  {/* FIXED: Added truncate and title tooltip for long names */}
                  <h3 
                    className="font-medium text-white truncate" 
                    title={doc.filename}
                  >
                    {doc.filename}
                  </h3>
                  <p className="text-sm text-slate-400">
                    {doc.file_type.toUpperCase()} • {doc.file_size_formatted}
                  </p>
                </div>
                <span
                  className={`flex-shrink-0 text-xs px-2 py-1 rounded ${
                    doc.processing_status === 'ready'
                      ? 'bg-green-900/30 text-green-400'
                      : doc.processing_status === 'error'
                      ? 'bg-red-900/30 text-red-400'
                      : 'bg-yellow-900/30 text-yellow-400'
                  }`}
                >
                  {doc.processing_status}
                </span>
              </div>

              {doc.error_message && (
                <p className="text-xs text-red-400 mb-2 line-clamp-2" title={doc.error_message}>
                  {doc.error_message}
                </p>
              )}

              <div className="text-xs text-slate-400 mb-3">
                {doc.questions_count || 0} questions generated
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => onDocumentClick(doc)}
                  className="flex-1 px-3 py-1.5 bg-slate-700 text-white text-sm rounded hover:bg-slate-600"
                >
                  View
                </button>
                <button
                  onClick={() => onGenerateClick(doc)}
                  disabled={doc.processing_status !== 'ready'}
                  className="flex-1 px-3 py-1.5 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Generate
                </button>
                <button
                  onClick={() => handleDelete(doc.id, doc.filename)}
                  className="px-3 py-1.5 bg-red-900/30 text-red-400 text-sm rounded hover:bg-red-900/50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-slate-800 border border-slate-700 rounded">
          <p className="text-slate-400 mb-4">No documents yet</p>
          <button
            onClick={onUploadClick}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Upload Your First Document
          </button>
        </div>
      )}
    </div>
  );
}