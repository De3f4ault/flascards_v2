import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Grid3x3, List, Search, SortAsc, SortDesc, 
  Filter, Upload, Loader2, AlertCircle, FileText,
  MoreVertical, Trash2, RefreshCw, Eye, Sparkles
} from 'lucide-react';
import { useDocuments, useDeleteDocument, useRefreshDocumentCache } from '@/lib/hooks/useDocuments';
import { useDocumentsStore } from '@/lib/stores/documents.store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import type { Document } from '@/lib/types/document.types';

interface DocumentLibraryProps {
  onDocumentClick?: (document: Document) => void;
  onUploadClick?: () => void;
  onGenerateClick?: (document: Document) => void;
}

export default function DocumentLibrary({ 
  onDocumentClick, 
  onUploadClick,
  onGenerateClick 
}: DocumentLibraryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  
  const { 
    currentFilter, 
    setFilter, 
    viewMode, 
    setViewMode 
  } = useDocumentsStore();

  const { data, isLoading, isError, refetch } = useDocuments(currentFilter);
  const { mutate: deleteDocument } = useDeleteDocument();

  // Filter documents by search query
  const filteredDocuments = data?.documents?.filter((doc: Document) =>
    doc.filename.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  // Get status badge color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ready': return 'bg-green-100 text-green-800 border-green-200';
      case 'processing': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'error': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Get file type icon color
  const getFileTypeColor = (type: string) => {
    switch (type) {
      case 'pdf': return 'text-red-500';
      case 'epub': return 'text-blue-500';
      case 'txt': return 'text-gray-500';
      case 'docx': return 'text-blue-600';
      default: return 'text-gray-400';
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Document Library</h2>
          <p className="text-gray-600 mt-1">
            {data?.documents?.length || 0} document{(data?.documents?.length || 0) !== 1 ? 's' : ''}
          </p>
        </div>

        <Button 
          onClick={onUploadClick}
          className="bg-gradient-to-r from-primary to-purple-600 hover:opacity-90"
        >
          <Upload className="w-5 h-5 mr-2" />
          Upload Document
        </Button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        {/* Search */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <Input
            type="text"
            placeholder="Search documents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* File Type Filter */}
        <Select
          value={currentFilter.file_type}
          onValueChange={(value: any) => setFilter({ file_type: value })}
        >
          <SelectTrigger className="w-[150px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="pdf">PDF</SelectItem>
            <SelectItem value="epub">EPUB</SelectItem>
            <SelectItem value="txt">TXT</SelectItem>
            <SelectItem value="docx">DOCX</SelectItem>
          </SelectContent>
        </Select>

        {/* Sort By */}
        <Select
          value={currentFilter.sort_by}
          onValueChange={(value: any) => setFilter({ sort_by: value })}
        >
          <SelectTrigger className="w-[150px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="upload_date">Upload Date</SelectItem>
            <SelectItem value="filename">Name</SelectItem>
            <SelectItem value="file_size">File Size</SelectItem>
          </SelectContent>
        </Select>

        {/* Sort Order */}
        <Button
          variant="outline"
          size="icon"
          onClick={() => setFilter({ 
            order: currentFilter.order === 'asc' ? 'desc' : 'asc' 
          })}
        >
          {currentFilter.order === 'asc' ? (
            <SortAsc className="w-5 h-5" />
          ) : (
            <SortDesc className="w-5 h-5" />
          )}
        </Button>

        {/* View Mode Toggle */}
        <div className="flex gap-2 border border-gray-200 rounded-lg p-1">
          <Button
            variant={viewMode === 'grid' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('grid')}
          >
            <Grid3x3 className="w-4 h-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('list')}
          >
            <List className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Storage Stats */}
      {data?.storage_stats && (
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Storage Used</p>
              <p className="text-2xl font-bold text-gray-900">
                {data.storage_stats.total_size_mb.toFixed(1)} MB
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Available</p>
              <p className="text-lg font-semibold text-gray-700">
                {(data.storage_stats.storage_limit_mb - data.storage_stats.total_size_mb).toFixed(1)} MB
              </p>
            </div>
          </div>
          <div className="mt-3 bg-white rounded-full h-2 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${data.storage_stats.storage_used_percent}%` }}
              transition={{ duration: 0.5 }}
              className="h-full bg-gradient-to-r from-purple-500 to-blue-500"
            />
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
        </div>
      )}

      {/* Error State */}
      {isError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-red-900 mb-2">Failed to Load Documents</h3>
          <p className="text-red-700 mb-4">There was an error loading your documents.</p>
          <Button onClick={() => refetch()} variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            Try Again
          </Button>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !isError && filteredDocuments.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-20"
        >
          <FileText className="w-20 h-20 text-gray-300 mx-auto mb-6" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            {searchQuery ? 'No documents found' : 'No documents yet'}
          </h3>
          <p className="text-gray-600 mb-6">
            {searchQuery 
              ? 'Try adjusting your search or filters' 
              : 'Upload your first document to get started'
            }
          </p>
          {!searchQuery && (
            <Button onClick={onUploadClick}>
              <Upload className="w-5 h-5 mr-2" />
              Upload Document
            </Button>
          )}
        </motion.div>
      )}

      {/* Document Grid/List */}
      {!isLoading && !isError && filteredDocuments.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
              : 'space-y-4'
          }
        >
          <AnimatePresence>
            {filteredDocuments.map((doc: Document, index: number) => (
              <DocumentCard
                key={doc.id}
                document={doc}
                index={index}
                viewMode={viewMode}
                onClick={() => onDocumentClick?.(doc)}
                onDelete={() => deleteDocument(doc.id)}
                onGenerate={() => onGenerateClick?.(doc)}
                getStatusColor={getStatusColor}
                getFileTypeColor={getFileTypeColor}
                formatDate={formatDate}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}

// Document Card Component
function DocumentCard({ 
  document, 
  index, 
  viewMode, 
  onClick, 
  onDelete, 
  onGenerate,
  getStatusColor,
  getFileTypeColor,
  formatDate
}: any) {
  const { mutate: refreshCache, isPending: isRefreshing } = useRefreshDocumentCache(document.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ delay: index * 0.05 }}
      className={`
        bg-white border border-gray-200 rounded-xl shadow-sm
        hover:shadow-md transition-all cursor-pointer group
        ${viewMode === 'list' ? 'p-4' : 'p-6'}
      `}
      onClick={onClick}
    >
      <div className={`flex ${viewMode === 'list' ? 'flex-row items-center gap-4' : 'flex-col'}`}>
        {/* Icon */}
        <div className={`
          flex-shrink-0 flex items-center justify-center rounded-lg
          ${viewMode === 'list' ? 'w-12 h-12' : 'w-16 h-16 mb-4'}
          bg-gray-50 group-hover:bg-gray-100 transition-colors
        `}>
          <FileText className={`${viewMode === 'list' ? 'w-6 h-6' : 'w-8 h-8'} ${getFileTypeColor(document.file_type)}`} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-gray-900 truncate group-hover:text-primary transition-colors">
              {document.filename}
            </h3>
            
            {/* Actions Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onClick(); }}>
                  <Eye className="w-4 h-4 mr-2" />
                  View Document
                </DropdownMenuItem>
                {document.processing_status === 'ready' && (
                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onGenerate(); }}>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Generate Questions
                  </DropdownMenuItem>
                )}
                {document.gemini_cache_expired && (
                  <DropdownMenuItem 
                    onClick={(e) => { e.stopPropagation(); refreshCache(); }}
                    disabled={isRefreshing}
                  >
                    <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
                    Refresh Cache
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem 
                  onClick={(e) => { e.stopPropagation(); onDelete(); }}
                  className="text-red-600"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <Badge variant="outline" className={getStatusColor(document.processing_status)}>
              {document.processing_status}
            </Badge>
            <span className="text-xs text-gray-500 uppercase">{document.file_type}</span>
            <span className="text-xs text-gray-400">•</span>
            <span className="text-xs text-gray-500">{document.file_size_formatted}</span>
          </div>

          <p className="text-sm text-gray-600 mt-2">
            {formatDate(document.upload_date)}
          </p>

          {document.questions_count > 0 && (
            <div className="mt-3 flex items-center gap-2 text-sm text-purple-600">
              <Sparkles className="w-4 h-4" />
              {document.questions_count} question{document.questions_count !== 1 ? 's' : ''} generated
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}