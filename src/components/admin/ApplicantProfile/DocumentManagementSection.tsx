import React, { useState } from 'react';
import { Card } from '../../ui/Card';
import { Badge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import { Modal } from '../../ui/Modal';
import type { Document, DocumentStatus, DocumentType } from '../../../types';

interface DocumentManagementSectionProps {
  documents: Document[];
  onDocumentStatusChange: (documentId: string, status: DocumentStatus, note?: string) => Promise<void>;
  onDocumentDelete?: (documentId: string) => Promise<void>;
}

// Required documents by program type
const REQUIRED_DOCUMENTS: DocumentType[] = [
  'Passport',
  'Birth Certificate',
  'Academic Transcript',
  'Medical Certificate'
];

const OPTIONAL_DOCUMENTS: DocumentType[] = [
  'Sports Certificate',
  'Recommendation Letter',
  'Financial Statement',
  'Other'
];

export const DocumentManagementSection: React.FC<DocumentManagementSectionProps> = ({
  documents,
  onDocumentStatusChange,
  onDocumentDelete
}) => {
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Get document status color
  const getStatusColor = (status: DocumentStatus): 'default' | 'success' | 'warning' | 'error' => {
    switch (status) {
      case 'aprobado':
        return 'success';
      case 'rechazado':
        return 'error';
      case 'en revisión':
        return 'warning';
      case 'subido':
        return 'default';
      case 'pendiente':
        return 'default';
      default:
        return 'default';
    }
  };

  // Get status label
  const getStatusLabel = (status: DocumentStatus): string => {
    const labels: Record<DocumentStatus, string> = {
      'pendiente': 'Pendiente',
      'subido': 'Subido',
      'en revisión': 'En revisión',
      'aprobado': 'Aprobado',
      'rechazado': 'Rechazado'
    };
    return labels[status];
  };

  // Handle approve
  const handleApprove = async (doc: Document) => {
    setIsProcessing(true);
    try {
      await onDocumentStatusChange(doc.id, 'aprobado');
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle mark as under review
  const handleMarkReview = async (doc: Document) => {
    setIsProcessing(true);
    try {
      await onDocumentStatusChange(doc.id, 'en revisión');
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle reject
  const handleReject = async () => {
    if (!selectedDocument || !rejectionReason.trim()) return;

    setIsProcessing(true);
    try {
      await onDocumentStatusChange(selectedDocument.id, 'rechazado', rejectionReason.trim());
      setShowRejectModal(false);
      setRejectionReason('');
      setSelectedDocument(null);
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle request re-upload
  const handleRequestReupload = async () => {
    if (!selectedDocument || !rejectionReason.trim()) return;

    setIsProcessing(true);
    try {
      await onDocumentStatusChange(selectedDocument.id, 'rechazado', `Re-carga solicitada: ${rejectionReason.trim()}`);
      setShowRejectModal(false);
      setRejectionReason('');
      setSelectedDocument(null);
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle delete
  const handleDelete = async () => {
    if (!selectedDocument || !onDocumentDelete) return;

    setIsProcessing(true);
    try {
      await onDocumentDelete(selectedDocument.id);
      setShowDeleteConfirm(false);
      setSelectedDocument(null);
    } finally {
      setIsProcessing(false);
    }
  };

  // Get document by type
  const getDocumentByType = (type: DocumentType): Document | undefined => {
    return documents.find(d => d.type === type);
  };

  // Render document row
  const renderDocumentRow = (type: DocumentType, isRequired: boolean) => {
    const doc = getDocumentByType(type);
    const status = doc?.status || 'pendiente';

    return (
      <tr key={type} className="hover:bg-gray-50">
        <td className="px-4 py-3">
          <div className="flex items-center">
            <span className="text-sm font-medium text-gray-900">{type}</span>
            {isRequired && (
              <span className="ml-2 text-xs text-red-600">*</span>
            )}
          </div>
          {doc?.name && (
            <div className="text-xs text-gray-500 mt-0.5">{doc.name}</div>
          )}
        </td>

        <td className="px-4 py-3">
          <Badge variant={getStatusColor(status)}>
            {getStatusLabel(status)}
          </Badge>
          {doc?.rejectionReason && (
            <div className="text-xs text-red-600 mt-1">
              {doc.rejectionReason}
            </div>
          )}
          {doc?.note && (
            <div className="text-xs text-gray-600 mt-1 italic">
              Nota: {doc.note}
            </div>
          )}
        </td>

        <td className="px-4 py-3">
          {doc?.uploadedAt && (
            <span className="text-xs text-gray-600">
              {new Date(doc.uploadedAt).toLocaleDateString('es-ES', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
              })}
            </span>
          )}
        </td>

        <td className="px-4 py-3">
          <div className="flex items-center space-x-2">
            {doc && doc.status !== 'pendiente' && (
              <>
                {/* Preview button */}
                <button
                  onClick={() => {
                    setSelectedDocument(doc);
                    setShowPreviewModal(true);
                  }}
                  className="text-blue-600 hover:text-blue-800 text-sm"
                  title="Ver documento"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </button>

                {/* Approve button */}
                {doc.status !== 'aprobado' && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleApprove(doc)}
                    disabled={isProcessing}
                  >
                    Aprobar
                  </Button>
                )}

                {/* Mark as under review */}
                {doc.status === 'subido' && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleMarkReview(doc)}
                    disabled={isProcessing}
                  >
                    En revisión
                  </Button>
                )}

                {/* Reject button */}
                {doc.status !== 'rechazado' && doc.status !== 'aprobado' && (
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => {
                      setSelectedDocument(doc);
                      setShowRejectModal(true);
                    }}
                    disabled={isProcessing}
                  >
                    Rechazar
                  </Button>
                )}

                {/* Request re-upload */}
                {(doc.status === 'rechazado' || doc.status === 'aprobado') && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setSelectedDocument(doc);
                      setRejectionReason('');
                      setShowRejectModal(true);
                    }}
                    disabled={isProcessing}
                  >
                    Solicitar re-carga
                  </Button>
                )}

                {/* Delete button (admin only) */}
                {onDocumentDelete && (
                  <button
                    onClick={() => {
                      setSelectedDocument(doc);
                      setShowDeleteConfirm(true);
                    }}
                    className="text-red-600 hover:text-red-800 text-sm"
                    title="Eliminar documento"
                    disabled={isProcessing}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                )}
              </>
            )}

            {!doc && (
              <span className="text-xs text-gray-400">No subido</span>
            )}
          </div>
        </td>
      </tr>
    );
  };

  return (
    <>
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Documentos
        </h2>

        <div className="space-y-6">
          {/* Required Documents */}
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-3">
              Documentos Requeridos
            </h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      Documento
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      Estado
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      Fecha
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {REQUIRED_DOCUMENTS.map(type => renderDocumentRow(type, true))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Optional Documents */}
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-3">
              Documentos Opcionales
            </h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      Documento
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      Estado
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      Fecha
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {OPTIONAL_DOCUMENTS.map(type => renderDocumentRow(type, false))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </Card>

      {/* Reject/Request Re-upload Modal */}
      <Modal
        isOpen={showRejectModal}
        onClose={() => {
          setShowRejectModal(false);
          setRejectionReason('');
          setSelectedDocument(null);
        }}
        title={selectedDocument?.status === 'rechazado' || selectedDocument?.status === 'aprobado' 
          ? 'Solicitar re-carga de documento' 
          : 'Rechazar documento'}
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            {selectedDocument?.status === 'rechazado' || selectedDocument?.status === 'aprobado'
              ? 'Indica el motivo por el cual solicitas que el aplicante vuelva a cargar este documento:'
              : 'Indica el motivo del rechazo (obligatorio):'}
          </p>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Motivo *
            </label>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Ej: La calidad de la imagen es muy baja, por favor sube una versión más clara..."
              required
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              variant="secondary"
              onClick={() => {
                setShowRejectModal(false);
                setRejectionReason('');
                setSelectedDocument(null);
              }}
              disabled={isProcessing}
            >
              Cancelar
            </Button>
            <Button
              variant="danger"
              onClick={selectedDocument?.status === 'rechazado' || selectedDocument?.status === 'aprobado'
                ? handleRequestReupload
                : handleReject}
              disabled={!rejectionReason.trim() || isProcessing}
            >
              {isProcessing ? 'Procesando...' : (
                selectedDocument?.status === 'rechazado' || selectedDocument?.status === 'aprobado'
                  ? 'Solicitar re-carga'
                  : 'Rechazar documento'
              )}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Preview Modal */}
      <Modal
        isOpen={showPreviewModal}
        onClose={() => {
          setShowPreviewModal(false);
          setSelectedDocument(null);
        }}
        title={`Vista previa: ${selectedDocument?.type}`}
      >
        <div className="space-y-4">
          <div className="bg-gray-100 rounded-lg p-8 text-center">
            <svg className="mx-auto h-24 w-24 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-sm text-gray-600 mb-2">
              Vista previa del documento (mock)
            </p>
            <p className="text-xs text-gray-500">
              {selectedDocument?.name}
            </p>
            {selectedDocument?.fileUrl && (
              <a
                href={selectedDocument.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-4 text-blue-600 hover:text-blue-800 text-sm"
              >
                Abrir en nueva pestaña →
              </a>
            )}
          </div>

          <div className="flex justify-end">
            <Button
              variant="secondary"
              onClick={() => {
                setShowPreviewModal(false);
                setSelectedDocument(null);
              }}
            >
              Cerrar
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteConfirm}
        onClose={() => {
          setShowDeleteConfirm(false);
          setSelectedDocument(null);
        }}
        title="Confirmar eliminación"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            ¿Estás seguro de que deseas eliminar este documento? Esta acción no se puede deshacer.
          </p>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <p className="text-sm text-yellow-800">
              <strong>Documento:</strong> {selectedDocument?.type}<br />
              <strong>Nombre:</strong> {selectedDocument?.name}
            </p>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              variant="secondary"
              onClick={() => {
                setShowDeleteConfirm(false);
                setSelectedDocument(null);
              }}
              disabled={isProcessing}
            >
              Cancelar
            </Button>
            <Button
              variant="danger"
              onClick={handleDelete}
              disabled={isProcessing}
            >
              {isProcessing ? 'Eliminando...' : 'Eliminar documento'}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};
