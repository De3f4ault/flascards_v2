'use client';

import React from 'react';
import { useDocument, useDocumentQuestions } from '@/lib/hooks/useDocuments';

interface DocumentViewerProps {
  documentId: number | null;
  isOpen: boolean;
  onClose: () => void;
  onGenerateClick: () => void;
}

export default function DocumentViewer({
  documentId,
  isOpen,
  onClose,
  onGenerateClick,
}: DocumentViewerProps) {
  const { data: docData, isLoading, error } = useDocument(documentId || 0, isOpen && !!documentId);
  const { data: questionsData } = useDocumentQuestions(documentId || 0, true);

  if (!isOpen) return null;

  const document = docData?.document;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/80" onClick={onClose} />
      <div className="relative z-50 w-full max-w-4xl mx-4 max-h-[90vh] overflow-auto bg-slate-800 rounded-lg border border-slate-700">
        {/* Header */}
        <div className="sticky top-0 bg-slate-800 border-b border-slate-700 p-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">
              {document?.original_filename || document?.filename || 'Loading...'}
            </h2>
            {document && (
              <p className="text-sm text-slate-400">
                {document.file_type?.toUpperCase() || 'FILE'} • {document.file_size_formatted || 'Unknown size'}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-2xl leading-none"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {isLoading ? (
            <div className="text-center py-8 text-slate-400">Loading document...</div>
          ) : error ? (
            <div className="text-center py-8">
              <div className="text-red-400 mb-2">Failed to load document</div>
              <div className="text-sm text-slate-400">{error.message || 'Unknown error'}</div>
            </div>
          ) : document ? (
            <>
              {/* Error Message if processing failed */}
              {document.processing_status === 'error' && document.error_message && (
                <div className="p-4 bg-red-900/20 border border-red-500/30 rounded">
                  <div className="text-red-400 font-medium mb-1">Processing Error</div>
                  <div className="text-sm text-red-300">{document.error_message}</div>
                  {document.error_message.includes('upload_file') && (
                    <div className="mt-2 text-xs text-red-200">
                      This is a backend SDK issue. Please check server logs.
                    </div>
                  )}
                </div>
              )}

              {/* Document Info */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Status</span>
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      document.processing_status === 'ready'
                        ? 'bg-green-900/30 text-green-400'
                        : document.processing_status === 'error'
                        ? 'bg-red-900/30 text-red-400'
                        : 'bg-yellow-900/30 text-yellow-400'
                    }`}
                  >
                    {document.processing_status || 'unknown'}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Uploaded</span>
                  <span className="text-white">
                    {document.upload_date ? new Date(document.upload_date).toLocaleDateString() : 'Unknown'}
                  </span>
                </div>
                {document.statistics?.questions_count !== undefined && (
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Questions Generated</span>
                    <span className="text-white">{document.statistics.questions_count}</span>
                  </div>
                )}
              </div>

              {/* Generate Button */}
              {document.processing_status === 'ready' && (
                <button
                  onClick={onGenerateClick}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                >
                  Generate Questions
                </button>
              )}

              {/* Refresh Cache Button if expired */}
              {document.processing_status === 'error' && document.error_message?.includes('expired') && (
                <button
                  onClick={() => {
                    // TODO: Implement cache refresh
                    console.log('Refresh cache for document', documentId);
                  }}
                  className="w-full px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700 transition"
                >
                  Refresh Cache
                </button>
              )}

              {/* Questions List */}
              {questionsData?.by_deck && questionsData.by_deck.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-white">Generated Questions</h3>
                  {questionsData.by_deck.map((deckGroup: any) => (
                    <div key={deckGroup.deck_id} className="space-y-2">
                      <h4 className="text-sm font-medium text-slate-300">
                        {deckGroup.deck_name} ({deckGroup.questions?.length || 0})
                      </h4>
                      {deckGroup.questions && deckGroup.questions.length > 0 && (
                        <ul className="space-y-2">
                          {deckGroup.questions.map((q: any) => (
                            <li
                              key={q.id}
                              className="p-3 bg-slate-700 rounded text-sm text-slate-300"
                            >
                              {q.question_text}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-8 text-red-400">Document not found</div>
          )}
        </div>
      </div>
    </div>
  );
}