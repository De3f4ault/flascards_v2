'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import DocumentUploader from '@/components/documents/DocumentUploader';
import DocumentLibrary from '@/components/documents/DocumentLibrary';
import DocumentViewer from '@/components/documents/DocumentViewer';
import GenerateQuestionsModal from '@/components/documents/GenerateQuestionsModal';
import { useDocumentsStore } from '@/lib/stores/documents.store';
import { useToast } from '@/components/ui/use-toast';
import type { Document } from '@/lib/types/document.types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function DocumentsPage() {
  const [showUploader, setShowUploader] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [showViewer, setShowViewer] = useState(false);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [documentForGeneration, setDocumentForGeneration] = useState<Document | null>(null);

  const { toast } = useToast();

  // Handle upload complete
  const handleUploadComplete = (documentId: number) => {
    toast({
      title: 'Document uploaded successfully!',
      description: 'Your document is being processed.',
      variant: 'default',
    });
    setShowUploader(false);
    
    // Optionally auto-open the document viewer after upload
    setTimeout(() => {
      setSelectedDocument({ id: documentId } as Document);
      setShowViewer(true);
    }, 1000);
  };

  // Handle document click
  const handleDocumentClick = (document: Document) => {
    setSelectedDocument(document);
    setShowViewer(true);
  };

  // Handle generate click from library
  const handleGenerateFromLibrary = (document: Document) => {
    setDocumentForGeneration(document);
    setShowGenerateModal(true);
  };

  // Handle generate click from viewer
  const handleGenerateFromViewer = () => {
    if (selectedDocument) {
      setDocumentForGeneration(selectedDocument);
      setShowGenerateModal(true);
      setShowViewer(false);
    }
  };

  // Handle generation success
  const handleGenerationSuccess = (deckId: number, count: number) => {
    toast({
      title: 'Questions generated!',
      description: `Successfully created ${count} flashcard${count !== 1 ? 's' : ''}.`,
      variant: 'default',
    });
    setShowGenerateModal(false);
    setDocumentForGeneration(null);
  };

  return (
    <div className="container mx-auto py-8 px-4 max-w-7xl">
      {/* Page Header with Animation */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="p-3 bg-gradient-to-br from-purple-100 to-blue-100 rounded-xl">
            <svg
              className="w-8 h-8 text-purple-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Documents & AI
            </h1>
            <p className="text-gray-600 mt-1">
              Upload documents and generate flashcards with AI
            </p>
          </div>
        </div>

        {/* Feature Pills */}
        <div className="flex flex-wrap gap-2 mt-4">
          <FeaturePill icon="✨" text="AI-Powered Generation" />
          <FeaturePill icon="📄" text="PDF, EPUB, TXT, DOCX" />
          <FeaturePill icon="🎯" text="Custom Difficulty" />
          <FeaturePill icon="⚡" text="Instant Processing" />
        </div>
      </motion.div>

      {/* Main Content */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        <DocumentLibrary
          onDocumentClick={handleDocumentClick}
          onUploadClick={() => setShowUploader(true)}
          onGenerateClick={handleGenerateFromLibrary}
        />
      </motion.div>

      {/* Upload Modal */}
      <Dialog open={showUploader} onOpenChange={setShowUploader}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="text-2xl">Upload Document</DialogTitle>
          </DialogHeader>
          <DocumentUploader
            onUploadComplete={handleUploadComplete}
            onClose={() => setShowUploader(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Document Viewer */}
      <DocumentViewer
        documentId={selectedDocument?.id || null}
        isOpen={showViewer}
        onClose={() => {
          setShowViewer(false);
          setSelectedDocument(null);
        }}
        onGenerateClick={handleGenerateFromViewer}
      />

      {/* Generate Questions Modal */}
      <GenerateQuestionsModal
        document={documentForGeneration}
        isOpen={showGenerateModal}
        onClose={() => {
          setShowGenerateModal(false);
          setDocumentForGeneration(null);
        }}
        onSuccess={handleGenerationSuccess}
      />
    </div>
  );
}

// Feature Pill Component
function FeaturePill({ icon, text }: { icon: string; text: string }) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-full text-sm font-medium text-gray-700 shadow-sm"
    >
      <span>{icon}</span>
      <span>{text}</span>
    </motion.div>
  );
}