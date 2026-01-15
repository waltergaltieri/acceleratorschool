import React, { useState, useEffect } from 'react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { FileUpload } from '../ui/FileUpload';
import { ProgressBar } from '../ui/ProgressBar';
import { useApplicantStore } from '../../stores/applicantStore';
import { useAuthStore } from '../../stores/authStore';
import { mockApiService } from '../../services';
import type { Document, DocumentType, DocumentStatus, ProgramType } from '../../types';

interface DocumentRequirement {
  type: DocumentType;
  required: boolean;
  description: string;
}

const getDocumentRequirements = (programType?: ProgramType): DocumentRequirement[] => {
  const baseRequirements: DocumentRequirement[] = [
    {
      type: 'Passport',
      required: true,
      description: 'Valid passport or national ID document'
    },
    {
      type: 'Birth Certificate',
      required: true,
      description: 'Official birth certificate'
    },
    {
      type: 'Academic Transcript',
      required: true,
      description: 'Most recent academic transcripts or report cards'
    },
    {
      type: 'Medical Certificate',
      required: true,
      description: 'Medical clearance from a licensed physician'
    }
  ];

  const sportsRequirements: DocumentRequirement[] = [
    {
      type: 'Sports Certificate',
      required: true,
      description: 'Sports participation certificates or achievements'
    }
  ];

  const optionalRequirements: DocumentRequirement[] = [
    {
      type: 'Recommendation Letter',
      required: false,
      description: 'Letter of recommendation from teacher, coach, or mentor'
    },
    {
      type: 'Financial Statement',
      required: false,
      description: 'Proof of financial capability (if applicable)'
    },
    {
      type: 'Other',
      required: false,
      description: 'Any additional supporting documents'
    }
  ];

  let requirements = [...baseRequirements];

  if (programType === 'Soccer' || programType === 'Mixed') {
    requirements = [...requirements, ...sportsRequirements];
  }

  return [...requirements, ...optionalRequirements];
};

const getStatusColor = (status: DocumentStatus): 'default' | 'warning' | 'success' | 'error' => {
  switch (status) {
    case 'pendiente':
      return 'default';
    case 'subido':
      return 'warning';
    case 'aprobado':
      return 'success';
    case 'rechazado':
      return 'error';
    default:
      return 'default';
  }
};

const getStatusText = (status: DocumentStatus): string => {
  switch (status) {
    case 'pendiente':
      return 'Pendiente';
    case 'subido':
      return 'Subido';
    case 'aprobado':
      return 'Aprobado';
    case 'rechazado':
      return 'Rechazado';
    default:
      return 'Desconocido';
  }
};

export const DocumentManagement: React.FC = () => {
  const { user } = useAuthStore();
  const { selectedApplicant, updateApplicant } = useApplicantStore();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [uploadingDocuments, setUploadingDocuments] = useState<Set<DocumentType>>(new Set());
  const [toasts, setToasts] = useState<Array<{ id: string; type: 'success' | 'error'; message: string }>>([]);

  const applicantId = user?.role === 'Applicant' ? user.id : selectedApplicant?.id;
  const programType = selectedApplicant?.programType;

  const requirements = getDocumentRequirements(programType);

  useEffect(() => {
    if (applicantId) {
      loadDocuments();
    }
  }, [applicantId]);

  const loadDocuments = async () => {
    if (!applicantId) return;

    setIsLoading(true);
    try {
      const response = await mockApiService.getDocuments(applicantId);
      if (response.success) {
        setDocuments(response.data);
      } else {
        addToast('error', 'Error al cargar documentos');
      }
    } catch (error) {
      addToast('error', 'Error al cargar documentos');
    } finally {
      setIsLoading(false);
    }
  };

  const addToast = (type: 'success' | 'error', message: string) => {
    const id = Math.random().toString(36).substring(2, 11);
    setToasts(prev => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5000);
  };

  const handleFileUpload = async (documentType: DocumentType, files: File[]) => {
    if (!applicantId || files.length === 0) return;

    const file = files[0];
    setUploadingDocuments(prev => new Set([...prev, documentType]));

    try {
      // Simulate upload progress
      await new Promise(resolve => setTimeout(resolve, 1000));

      const response = await mockApiService.uploadDocument(applicantId, {
        type: documentType as DocumentType,
        name: file.name,
        fileSize: file.size,
        mimeType: file.type
      });

      if (response.success) {
        // Update documents list
        setDocuments(prev => {
          const filtered = prev.filter(d => d.type !== documentType);
          return [...filtered, response.data];
        });

        // Update applicant's document IDs if needed
        if (selectedApplicant && !selectedApplicant.documentIds.includes(response.data.id)) {
          await updateApplicant(selectedApplicant.id, {
            documentIds: [...selectedApplicant.documentIds, response.data.id]
          });
        }

        addToast('success', `Documento ${documentType} subido exitosamente`);
      } else {
        addToast('error', response.message || 'Error al subir documento');
      }
    } catch (error) {
      addToast('error', 'Error al subir documento');
    } finally {
      setUploadingDocuments(prev => {
        const newSet = new Set(prev);
        newSet.delete(documentType);
        return newSet;
      });
    }
  };

  const getDocumentForType = (type: DocumentType): Document | undefined => {
    return documents.find(doc => doc.type === type);
  };

  const getRequiredDocumentsStatus = () => {
    const requiredDocs = requirements.filter(req => req.required);
    const uploadedRequired = requiredDocs.filter(req => {
      const doc = getDocumentForType(req.type);
      return doc && doc.status !== 'pendiente';
    });
    const approvedRequired = requiredDocs.filter(req => {
      const doc = getDocumentForType(req.type);
      return doc && doc.status === 'aprobado';
    });

    return {
      total: requiredDocs.length,
      uploaded: uploadedRequired.length,
      approved: approvedRequired.length
    };
  };

  const status = getRequiredDocumentsStatus();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-violet-50 to-purple-50 border border-violet-200 rounded-lg p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Gestión de Documentos
            </h2>
            <p className="text-gray-600 mb-4">
              Sube y gestiona los documentos requeridos para tu aplicación.
            </p>
            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center">
                <span className="text-gray-500">Documentos requeridos:</span>
                <Badge variant={status.uploaded === status.total ? 'success' : 'warning'} className="ml-2">
                  {status.uploaded} de {status.total}
                </Badge>
              </div>
              <div className="flex items-center">
                <span className="text-gray-500">Aprobados:</span>
                <Badge variant={status.approved === status.total ? 'success' : 'default'} className="ml-2">
                  {status.approved} de {status.total}
                </Badge>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="w-24">
              <ProgressBar
                value={(status.approved / status.total) * 100}
                size="sm"
                color="success"
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {Math.round((status.approved / status.total) * 100)}% completado
            </p>
          </div>
        </div>
      </div>

      {/* Document Requirements */}
      <div className="grid gap-4">
        {requirements.map((requirement) => {
          const document = getDocumentForType(requirement.type);
          const isUploading = uploadingDocuments.has(requirement.type);

          return (
            <Card key={requirement.type} className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-medium text-gray-900">
                      {requirement.type}
                    </h3>
                    {requirement.required && (
                      <Badge variant="error" size="sm">Requerido</Badge>
                    )}
                    {document && (
                      <Badge variant={getStatusColor(document.status)} size="sm">
                        {getStatusText(document.status)}
                      </Badge>
                    )}
                  </div>
                  <p className="text-gray-600 text-sm mb-4">
                    {requirement.description}
                  </p>

                  {/* Document Status Details */}
                  {document && (
                    <div className="bg-gray-50 rounded-lg p-4 mb-4">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">Archivo:</span>
                          <p className="font-medium">{document.name}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Subido:</span>
                          <p className="font-medium">
                            {document.uploadedAt 
                              ? new Date(document.uploadedAt).toLocaleDateString('es-ES')
                              : 'No subido'
                            }
                          </p>
                        </div>
                        {document.reviewedAt && (
                          <>
                            <div>
                              <span className="text-gray-500">Revisado:</span>
                              <p className="font-medium">
                                {new Date(document.reviewedAt).toLocaleDateString('es-ES')}
                              </p>
                            </div>
                            <div>
                              <span className="text-gray-500">Revisado por:</span>
                              <p className="font-medium">{document.reviewedBy || 'Sistema'}</p>
                            </div>
                          </>
                        )}
                      </div>

                      {/* Rejection Reason */}
                      {document.status === 'rechazado' && document.rejectionReason && (
                        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                          <div className="flex">
                            <svg className="h-5 w-5 text-red-400 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                            </svg>
                            <div className="ml-3">
                              <h4 className="text-sm font-medium text-red-800">
                                Documento rechazado
                              </h4>
                              <p className="text-sm text-red-700 mt-1">
                                {document.rejectionReason}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Upload Interface */}
                  {(!document || document.status === 'rechazado') && (
                    <div>
                      {isUploading ? (
                        <div className="space-y-3">
                          <div className="flex items-center space-x-3">
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-violet-600"></div>
                            <span className="text-sm text-gray-600">Subiendo documento...</span>
                          </div>
                          <ProgressBar value={75} size="sm" color="primary" />
                        </div>
                      ) : (
                        <FileUpload
                          onFileSelect={(files) => handleFileUpload(requirement.type, files)}
                          acceptedTypes={['.pdf', '.jpg', '.jpeg', '.png']}
                          maxFileSize={10 * 1024 * 1024} // 10MB
                          multiple={false}
                          documentType={requirement.type}
                          className="border-2 border-dashed border-gray-300 rounded-lg"
                        />
                      )}
                    </div>
                  )}

                  {/* Re-upload Button for Rejected Documents */}
                  {document && document.status === 'rechazado' && !isUploading && (
                    <div className="mt-4">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          // This would trigger the file upload interface above
                        }}
                      >
                        Subir nuevo documento
                      </Button>
                    </div>
                  )}
                </div>

                {/* Status Icon */}
                <div className="flex-shrink-0 ml-4">
                  {document?.status === 'aprobado' && (
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                  {document?.status === 'rechazado' && (
                    <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                      <svg className="w-6 h-6 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                  {document?.status === 'subido' && (
                    <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                      <svg className="w-6 h-6 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                  {!document && (
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                      <svg className="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Summary Card */}
      <Card className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Estado de la Documentación
            </h3>
            <p className="text-gray-600 text-sm">
              {status.approved === status.total 
                ? '¡Todos los documentos requeridos han sido aprobados!'
                : `Faltan ${status.total - status.approved} documentos por aprobar.`
              }
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-blue-600">
              {status.approved}/{status.total}
            </div>
            <p className="text-sm text-gray-500">Documentos aprobados</p>
          </div>
        </div>
      </Card>

      {/* Toast Notifications */}
      <div className="fixed bottom-4 right-4 space-y-2 z-50">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`max-w-sm w-full shadow-lg rounded-lg pointer-events-auto border transform transition-all duration-300 ease-in-out ${
              toast.type === 'success' 
                ? 'bg-green-50 border-green-200' 
                : 'bg-red-50 border-red-200'
            }`}
          >
            <div className="p-4">
              <div className="flex items-start">
                <div className={`flex-shrink-0 ${
                  toast.type === 'success' ? 'text-green-400' : 'text-red-400'
                }`}>
                  {toast.type === 'success' ? (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
                <div className="ml-3 w-0 flex-1">
                  <p className={`text-sm font-medium ${
                    toast.type === 'success' ? 'text-green-800' : 'text-red-800'
                  }`}>
                    {toast.type === 'success' ? 'Éxito' : 'Error'}
                  </p>
                  <p className={`mt-1 text-sm ${
                    toast.type === 'success' ? 'text-green-700' : 'text-red-700'
                  }`}>
                    {toast.message}
                  </p>
                </div>
                <div className="ml-4 flex-shrink-0 flex">
                  <button
                    className="bg-white rounded-md inline-flex text-gray-400 hover:text-gray-600 focus:outline-none"
                    onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
                  >
                    <span className="sr-only">Close</span>
                    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DocumentManagement;