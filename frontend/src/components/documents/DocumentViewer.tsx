import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  X, Download, ZoomIn, ZoomOut, FileText, 
  AlertCircle, Loader2, RefreshCw, Sparkles,
  Clock, Database, CheckCircle
} from 'lucide-react';
import { useDocument, useDocumentQuestions } from '@/lib/hooks/useDocuments';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';

interface DocumentViewerProps {
  documentId: number | null;
  isOpen: boolean;
  onClose: () => void;
  onGenerateClick?: () => void;
}

export default function DocumentViewer({
  documentId,
  isOpen,
  onClose,
  onGenerateClick,
}: DocumentViewerProps) {
  const [zoom, setZoom] = useState(100);

  const { data, isLoading, isError, refetch } = useDocument(documentId || 0, isOpen && !!documentId);
  const { data: questionsData } = useDocumentQuestions(documentId || 0, true);

  const document = data?.document;

  // Get status badge color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ready':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'processing':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'error':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Format expiry
  const formatExpiry = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    const expiryDate = new Date(dateString);
    const now = new Date();
    const diffMs = expiryDate.getTime() - now.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

    if (diffHours < 0) return 'Expired';
    if (diffHours < 24) return `${diffHours} hours`;
    return `${Math.floor(diffHours / 24)} days`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl h-[90vh] p-0 overflow-hidden flex flex-col">
        {/* Header */}
        <DialogHeader className="px-6 py-4 border-b border-gray-200 flex-shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2">
                <FileText className="w-6 h-6 text-gray-400 flex-shrink-0" />
                <DialogTitle className="text-xl truncate">
                  {document?.filename || 'Loading...'}
                </DialogTitle>
              </div>
              
              {document && (
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="outline" className={getStatusColor(document.processing_status)}>
                    {document.processing_status}
                  </Badge>
                  <span className="text-xs text-gray-500 uppercase">{document.file_type}</span>
                  <span className="text-xs text-gray-400">•</span>
                  <span className="text-xs text-gray-500">{document.file_size_formatted}</span>
                </div>
              )}
            </div>

            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        {/* Loading State */}
        {isLoading && (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
              <p className="text-gray-600">Loading document...</p>
            </div>
          </div>
        )}

        {/* Error State */}
        {isError && (
          <div className="flex-1 flex items-center justify-center p-8">
            <div className="text-center max-w-md">
              <AlertCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Failed to Load Document
              </h3>
              <p className="text-gray-600 mb-6">
                There was an error loading the document details.
              </p>
              <Button onClick={() => refetch()} variant="outline">
                <RefreshCw className="w-4 h-4 mr-2" />
                Try Again
              </Button>
            </div>
          </div>
        )}

        {/* Content */}
        {!isLoading && !isError && document && (
          <div className="flex-1 overflow-hidden flex">
            {/* Main Content Area */}
            <div className="flex-1 overflow-hidden flex flex-col">
              {/* Document Preview Placeholder */}
              <div className="flex-1 bg-gray-50 flex items-center justify-center">
                <div className="text-center max-w-md px-6">
                  <FileText className="w-20 h-20 text-gray-300 mx-auto mb-6" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Document Preview
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Full document preview will be available in the next update. 
                    For now, you can generate questions from this document.
                  </p>
                  
                  {document.processing_status === 'ready' && (
                    <Button
                      onClick={onGenerateClick}
                      className="bg-gradient-to-r from-purple-600 to-blue-600 hover:opacity-90"
                    >
                      <Sparkles className="w-5 h-5 mr-2" />
                      Generate Questions
                    </Button>
                  )}
                </div>
              </div>

              {/* Zoom Controls (for future PDF viewer) */}
              <div className="border-t border-gray-200 px-4 py-3 bg-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setZoom(Math.max(50, zoom - 10))}
                    disabled={zoom <= 50}
                  >
                    <ZoomOut className="w-4 h-4" />
                  </Button>
                  <span className="text-sm font-medium min-w-[60px] text-center">
                    {zoom}%
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setZoom(Math.min(200, zoom + 10))}
                    disabled={zoom >= 200}
                  >
                    <ZoomIn className="w-4 h-4" />
                  </Button>
                </div>

                <Button variant="outline" size="sm" disabled>
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
              </div>
            </div>

            {/* Sidebar - Document Info & Statistics */}
            <ScrollArea className="w-80 border-l border-gray-200 bg-white">
              <div className="p-6 space-y-6">
                {/* Document Info */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Document Info
                  </h3>
                  
                  <div className="space-y-3">
                    <InfoItem
                      icon={<Clock className="w-4 h-4" />}
                      label="Uploaded"
                      value={formatDate(document.upload_date)}
                    />
                    
                    <InfoItem
                      icon={<FileText className="w-4 h-4" />}
                      label="File Type"
                      value={document.file_type.toUpperCase()}
                    />
                    
                    <InfoItem
                      icon={<Database className="w-4 h-4" />}
                      label="File Size"
                      value={document.file_size_formatted}
                    />

                    {document.gemini_expires_at && (
                      <InfoItem
                        icon={<Clock className="w-4 h-4" />}
                        label="Cache Expires"
                        value={formatExpiry(document.gemini_expires_at)}
                        status={document.gemini_cache_expired ? 'expired' : 'active'}
                      />
                    )}
                  </div>
                </div>

                {/* Statistics */}
                {document.statistics && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Statistics
                    </h3>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <StatCard
                        label="Questions"
                        value={document.statistics.questions_count || 0}
                        icon={<Sparkles className="w-5 h-5 text-purple-600" />}
                      />
                      
                      <StatCard
                        label="Processed"
                        value={document.processing_status === 'ready' ? 'Yes' : 'No'}
                        icon={<CheckCircle className="w-5 h-5 text-green-600" />}
                      />
                    </div>
                  </div>
                )}

                {/* Generated Questions by Deck */}
                {questionsData && questionsData.total_questions > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Generated Questions
                    </h3>
                    
                    <div className="space-y-2">
                      {questionsData.by_deck?.map((deck: any) => (
                        <div
                          key={deck.deck_id}
                          className="p-3 bg-purple-50 border border-purple-200 rounded-lg"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-purple-900 text-sm">
                              {deck.deck_name}
                            </span>
                            <Badge variant="outline" className="bg-purple-100">
                              {deck.questions.length}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>

                    <p className="text-sm text-gray-500 mt-4">
                      Total: {questionsData.total_questions} question
                      {questionsData.total_questions !== 1 ? 's' : ''}
                    </p>
                  </div>
                )}

                {/* Actions */}
                {document.processing_status === 'ready' && (
                  <div className="pt-4 border-t border-gray-200">
                    <Button
                      onClick={onGenerateClick}
                      className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:opacity-90"
                    >
                      <Sparkles className="w-5 h-5 mr-2" />
                      Generate More Questions
                    </Button>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// Info Item Component
function InfoItem({ 
  icon, 
  label, 
  value, 
  status 
}: { 
  icon: React.ReactNode; 
  label: string; 
  value: string;
  status?: 'active' | 'expired';
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="p-2 bg-gray-100 rounded-lg text-gray-600 flex-shrink-0">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-500 mb-1">{label}</p>
        <p className="text-sm font-medium text-gray-900 truncate">
          {value}
          {status && (
            <span
              className={`ml-2 text-xs ${
                status === 'expired' ? 'text-red-600' : 'text-green-600'
              }`}
            >
              ({status})
            </span>
          )}
        </p>
      </div>
    </div>
  );
}

// Stat Card Component
function StatCard({ 
  label, 
  value, 
  icon 
}: { 
  label: string; 
  value: string | number; 
  icon: React.ReactNode;
}) {
  return (
    <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
      <div className="flex items-center gap-2 mb-2">
        {icon}
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-xs text-gray-500 mt-1">{label}</p>
    </div>
  );
}