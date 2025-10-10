'use client';

import React, { useState } from 'react';
import DocumentUploader from '@/components/documents/DocumentUploader';
import DocumentLibrary from '@/components/documents/DocumentLibrary';
import DocumentViewer from '@/components/documents/DocumentViewer';
import GenerateQuestionsModal from '@/components/documents/GenerateQuestionsModal';
import type { Document } from '@/lib/types/document.types';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';

export default function DocumentsPage() {
  const [showUploader, setShowUploader] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [showViewer, setShowViewer] = useState(false);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [documentForGeneration, setDocumentForGeneration] = useState<Document | null>(null);

  const { toast } = useToast();

  const handleUploadComplete = (documentId: number) => {
    toast({
      title: 'Document uploaded successfully',
      variant: 'default',
    });
    setShowUploader(false);
    
    // Auto-open viewer after upload
    setTimeout(() => {
      setSelectedDocument({ id: documentId } as Document);
      setShowViewer(true);
    }, 1000);
  };

  const handleDocumentClick = (document: Document) => {
    setSelectedDocument(document);
    setShowViewer(true);
  };

  const handleGenerateFromLibrary = (document: Document) => {
    setDocumentForGeneration(document);
    setShowGenerateModal(true);
  };

  const handleGenerateFromViewer = () => {
    if (selectedDocument) {
      setDocumentForGeneration(selectedDocument);
      setShowGenerateModal(true);
      setShowViewer(false);
    }
  };

  const handleGenerationSuccess = (deckId: number, count: number) => {
    toast({
      title: 'Questions generated',
      description: `Successfully created ${count} flashcard${count !== 1 ? 's' : ''}`,
      variant: 'default',
    });
    setShowGenerateModal(false);
    setDocumentForGeneration(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Documents</h1>
        <p className="text-slate-400">Upload documents and generate flashcards with AI</p>
      </div>

      <DocumentLibrary
        onDocumentClick={handleDocumentClick}
        onUploadClick={() => setShowUploader(true)}
        onGenerateClick={handleGenerateFromLibrary}
      />

      {/* Upload Modal */}
      <Dialog open={showUploader} onOpenChange={setShowUploader}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Upload Document</DialogTitle>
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