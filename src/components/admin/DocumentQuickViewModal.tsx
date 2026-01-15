import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Loader } from '../ui/Loader';
import { mockApiService } from '../../services';
import { useUIStore } from '../../stores/uiStore';
import { useAuthStore } from '../../stores/authStore';
import type { Document, DocumentStatus, Applicant } from '../../types';

interface DocumentQuickViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  applicant: Applicant | null;
}

export const DocumentQuickViewModal: React.FC<DocumentQuickViewModalProps> = ({
  isOpen,
  onClose,
  applicant
}) => {
  const { addToast } = useUIStore();
  const { user } = useAuthStore();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [note, setNote] = useState('');
  const [actionType, setActionType] = useState<'approve' | 'reject' | 'review' | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Load documents when modal opens
  useEffect(() => {
    if (isOpen && applicant) {
      loadDocuments();
    }
  }, [isOpen, applicant]);

  const loadDocuments = async () => {
    if (!applicant) return;

    setIsLoading(true);
    try {
      const response = await mockApiService.getDocuments(applicant.id);
      if (response.success) {
        setDocuments(response.data);
      }
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudieron cargar los documentos',
        createdAt: new Date().toISOString()
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Get status color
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

  // Handle action with note
  const handleActionWithNote = async () => {
    if (!selectedDocument || !actionType) return;

    setIsProcessing(true);
    try {
      let status: DocumentStatus;
      let noteText = note.trim();

      switch (actionType) {
        case 'approve':
          status = 'aprobado';
          break;
        case 'reject':
          status = 'rechazado';
          if (!noteText) {
            addToast({
              type: 'error',
              title: 'Error',
              message: 'Debes proporcionar un motivo para rechazar',
              createdAt: new Date().toISOString()
            });
            setIsProcessing(false);
            return;
          }
          break;
        case 'review':
          status = 'en revisión';
          break;
        default:
          return;
      }

      const response = await mockApiService.updateDocumentStatus(selectedDocument.id, {
        status,
        rejectionReason: actionType === 'reject' ? noteText : undefined,
        note: noteText || undefined,
        reviewedBy: user?.id
      });

      if (response.success) {
        setDocuments(prev => prev.map(doc =>
          doc.id === selectedDocument.id ? response.data : doc
        ));

        addToast({
          type: 'success',
          title: 'Documento actualizado',
          message: `El documento fue ${status}`,
          createdAt: new Date().toISOString()
        });

        setShowNoteModal(false);
        setNote('');
        setSelectedDocument(null);
        setActionType(null);
      }
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo actualizar el documento',
        createdAt: new Date().toISOString()
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Quick approve (without note)
  const handleQuickApprove = async (doc: Document) => {
    setIsProcessing(true);
    try {
      const response = await mockApiService.updateDocumentStatus(doc.id, {
        status: 'aprobado',
        reviewedBy: user?.id
      });

      if (response.success) {
        setDocuments(prev => prev.map(d =>
          d.id === doc.id ? response.data : d
        ));

        addToast({
          type: 'success',
          title: 'Documento aprobado',
          message: 'El documento fue aprobado exitosamente',
          createdAt: new Date().toISOString()
        });
      }
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo aprobar el documento',
        createdAt: new Date().toISOString()
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Open note modal for action
  const openNoteModal = (doc: Document, action: 'approve' | 'reject' | 'review') => {
    setSelectedDocument(doc);
    setActionType(action);
    setNote('');
    setShowNoteModal(true);
  };

  // Get document stats
  const getDocumentStats = () => {
    const total = documents.length;
    const approved = documents.filter(d => d.status === 'aprobado').length;
    const rejected = documents.filter(d => d.status === 'rechazado').length;
    const pending = documents.filter(d => d.status === 'pendiente' || d.status === 'subido').length;
    const reviewing = documents.filter(d => d.status === 'en revisión').length;

    return { total, approved, rejected, pending, reviewing };
  };

  const stats = getDocumentStats();

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={`Documentos - ${applicant?.firstName} ${applicant?.lastName}`}
        size="xl"
      >
        <div className="space-y-4">
          {/* Stats */}
          <div className="grid grid-cols-5 gap-3">
            <div className="bg-gray-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
              <div className="text-xs text-gray-600">Total</div>
            </div>
            <div className="bg-green-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-green-600">{stats.approved}</div>
              <div className="text-xs text-green-700">Aprobados</div>
            </div>
            <div className="bg-yellow-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-yellow-600">{stats.reviewing}</div>
              <div className="text-xs text-yellow-700">En revisión</div>
            </div>
            <div className="bg-blue-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.pending}</div>
              <div className="text-xs text-blue-700">Pendientes</div>
            </div>
            <div className="bg-red-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-red-600">{stats.rejected}</div>
              <div className="text-xs text-red-700">Rechazados</div>
            </div>
          </div>

          {/* Documents List */}
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader size="lg" />
            </div>
          ) : documents.length === 0 ? (
            <div className="text-center py-12">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">No hay documentos</h3>
              <p className="mt-1 text-sm text-gray-500">
                El aplicante aún no ha subido ningún documento.
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <h4 className="text-sm font-medium text-gray-900">{doc.type}</h4>
                        <Badge variant={getStatusColor(doc.status)}>
                          {getStatusLabel(doc.status)}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{doc.name}</p>
                      {doc.uploadedAt && (
                        <p className="text-xs text-gray-400 mt-1">
                          Subido: {new Date(doc.uploadedAt).toLocaleDateString('es-ES', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      )}
                      {doc.rejectionReason && (
                        <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700">
                          <strong>Motivo:</strong> {doc.rejectionReason}
                        </div>
                      )}
                      {doc.note && !doc.rejectionReason && (
                        <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-700">
                          <strong>Nota:</strong> {doc.note}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center space-x-2 ml-4">
                      {doc.status !== 'pendiente' && (
                        <>
                          {/* Quick approve */}
                          {doc.status !== 'aprobado' && (
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => handleQuickApprove(doc)}
                              disabled={isProcessing}
                            >
                              ✓ Aprobar
                            </Button>
                          )}

                          {/* Mark as reviewing */}
                          {doc.status === 'subido' && (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => openNoteModal(doc, 'review')}
                              disabled={isProcessing}
                            >
                              En revisión
                            </Button>
                          )}

                          {/* Reject */}
                          {doc.status !== 'rechazado' && doc.status !== 'aprobado' && (
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => openNoteModal(doc, 'reject')}
                              disabled={isProcessing}
                            >
                              ✗ Rechazar
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Footer */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <Button variant="secondary" onClick={onClose}>
              Cerrar
            </Button>
          </div>
        </div>
      </Modal>

      {/* Note Modal */}
      <Modal
        isOpen={showNoteModal}
        onClose={() => {
          setShowNoteModal(false);
          setNote('');
          setSelectedDocument(null);
          setActionType(null);
        }}
        title={
          actionType === 'reject'
            ? 'Rechazar documento'
            : actionType === 'review'
            ? 'Marcar en revisión'
            : 'Aprobar con nota'
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            {actionType === 'reject'
              ? 'Indica el motivo del rechazo (obligatorio):'
              : 'Agrega una nota opcional:'}
          </p>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {actionType === 'reject' ? 'Motivo *' : 'Nota'}
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder={
                actionType === 'reject'
                  ? 'Ej: La calidad de la imagen es muy baja...'
                  : 'Ej: Documento en proceso de verificación...'
              }
              required={actionType === 'reject'}
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              variant="secondary"
              onClick={() => {
                setShowNoteModal(false);
                setNote('');
                setSelectedDocument(null);
                setActionType(null);
              }}
              disabled={isProcessing}
            >
              Cancelar
            </Button>
            <Button
              variant={actionType === 'reject' ? 'danger' : 'primary'}
              onClick={handleActionWithNote}
              disabled={isProcessing || (actionType === 'reject' && !note.trim())}
            >
              {isProcessing ? 'Procesando...' : 'Confirmar'}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};
