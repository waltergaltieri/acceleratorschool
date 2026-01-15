import React, { useState, useEffect, useMemo } from 'react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Loader } from '../../components/ui/Loader';
import { Modal } from '../../components/ui/Modal';
import { useApplicantStore } from '../../stores/applicantStore';
import { useUIStore } from '../../stores/uiStore';
import type { 
  Applicant, 
  PipelineState, 
  DocumentType,
  ProgramType 
} from '../../types';

const PipelineBoardPage: React.FC = () => {
  const { applicants, isLoading, fetchApplicants, updateApplicant } = useApplicantStore();
  const { addToast } = useUIStore();

  // Local state
  const [selectedApplicant, setSelectedApplicant] = useState<Applicant | null>(null);
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [targetState, setTargetState] = useState<PipelineState | null>(null);
  const [moveWarnings, setMoveWarnings] = useState<string[]>([]);

  // Pipeline states in order
  const pipelineStates: PipelineState[] = [
    'Nuevo',
    'En revisión', 
    'Docs incompletos',
    'Preseleccionado',
    'Entrevista agendada',
    'Evaluación final',
    'Aceptado',
    'Rechazado',
    'En espera'
  ];

  // Required documents by program type
  const requiredDocuments: Record<ProgramType, DocumentType[]> = {
    'Soccer': ['Passport', 'Birth Certificate', 'Academic Transcript', 'Medical Certificate', 'Sports Certificate'],
    'Academics': ['Passport', 'Birth Certificate', 'Academic Transcript', 'Recommendation Letter'],
    'Mixed': ['Passport', 'Birth Certificate', 'Academic Transcript', 'Medical Certificate', 'Sports Certificate', 'Recommendation Letter']
  };

  // Load applicants on mount
  useEffect(() => {
    if (applicants.length === 0) {
      fetchApplicants();
    }
  }, [applicants.length, fetchApplicants]);

  // Group applicants by pipeline state
  const applicantsByState = useMemo(() => {
    const grouped = pipelineStates.reduce((acc, state) => {
      acc[state] = applicants.filter(a => a.pipelineState === state);
      return acc;
    }, {} as Record<PipelineState, Applicant[]>);

    return grouped;
  }, [applicants]);

  // Business rule validation
  const validateStateTransition = (applicant: Applicant, newState: PipelineState): string[] => {
    const warnings: string[] = [];
    
    // Mock document data - in real app this would come from the documents store
    const mockDocumentCounts = {
      [applicant.id]: Math.floor(Math.random() * 5) + 2 // Random 2-6 documents
    };
    
    const requiredDocs = requiredDocuments[applicant.programType];
    const hasAllDocuments = mockDocumentCounts[applicant.id] >= requiredDocs.length;

    switch (newState) {
      case 'Preseleccionado':
        if (!hasAllDocuments) {
          warnings.push('Faltan documentos requeridos');
        }
        if (!applicant.applicationScore || applicant.applicationScore < 70) {
          warnings.push('Puntuación insuficiente (mínimo 70)');
        }
        break;
        
      case 'Entrevista agendada':
        if (applicant.pipelineState !== 'Preseleccionado') {
          warnings.push('El aplicante debe estar preseleccionado primero');
        }
        break;
        
      case 'Aceptado':
        if (!['Evaluación final', 'Entrevista agendada'].includes(applicant.pipelineState)) {
          warnings.push('El aplicante debe completar la evaluación final');
        }
        if (!applicant.applicationScore || applicant.applicationScore < 80) {
          warnings.push('Puntuación insuficiente para aceptación (mínimo 80)');
        }
        break;
        
      case 'Docs incompletos':
        if (hasAllDocuments) {
          warnings.push('Todos los documentos están completos');
        }
        break;
    }

    return warnings;
  };

  // Handle state change
  const handleStateChange = async (applicant: Applicant, newState: PipelineState) => {
    const warnings = validateStateTransition(applicant, newState);
    
    if (warnings.length > 0) {
      setSelectedApplicant(applicant);
      setTargetState(newState);
      setMoveWarnings(warnings);
      setShowMoveModal(true);
      return;
    }

    await performStateChange(applicant, newState);
  };

  // Perform the actual state change
  const performStateChange = async (applicant: Applicant, newState: PipelineState) => {
    try {
      await updateApplicant(applicant.id, { 
        pipelineState: newState,
        updatedAt: new Date().toISOString()
      });

      addToast({
        type: 'success',
        title: 'Estado actualizado',
        message: `${applicant.firstName} ${applicant.lastName} movido a "${newState}"`,
        createdAt: new Date().toISOString()
      });
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo actualizar el estado del aplicante',
        createdAt: new Date().toISOString()
      });
    }
  };

  // Confirm state change with warnings
  const confirmStateChange = async () => {
    if (selectedApplicant && targetState) {
      await performStateChange(selectedApplicant, targetState);
      setShowMoveModal(false);
      setSelectedApplicant(null);
      setTargetState(null);
      setMoveWarnings([]);
    }
  };

  // Get state color
  const getStateColor = (state: PipelineState): string => {
    switch (state) {
      case 'Nuevo':
        return 'bg-gray-100 border-gray-300';
      case 'En revisión':
        return 'bg-blue-100 border-blue-300';
      case 'Docs incompletos':
        return 'bg-yellow-100 border-yellow-300';
      case 'Preseleccionado':
        return 'bg-purple-100 border-purple-300';
      case 'Entrevista agendada':
        return 'bg-indigo-100 border-indigo-300';
      case 'Evaluación final':
        return 'bg-orange-100 border-orange-300';
      case 'Aceptado':
        return 'bg-green-100 border-green-300';
      case 'Rechazado':
        return 'bg-red-100 border-red-300';
      case 'En espera':
        return 'bg-gray-100 border-gray-400';
      default:
        return 'bg-gray-100 border-gray-300';
    }
  };

  // Get badge color for pipeline state
  const getBadgeColor = (state: PipelineState): 'default' | 'success' | 'warning' | 'error' => {
    switch (state) {
      case 'Aceptado':
        return 'success';
      case 'Rechazado':
        return 'error';
      case 'En revisión':
      case 'Preseleccionado':
      case 'Entrevista agendada':
        return 'warning';
      default:
        return 'default';
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      month: 'short',
      day: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Pipeline de Aplicantes</h1>
        <p className="text-gray-600">
          Gestiona el flujo de aplicantes a través del proceso de admisión
        </p>
      </div>

        {/* Pipeline Board */}
        <div className="overflow-x-auto">
          <div className="flex space-x-4 pb-4" style={{ minWidth: '1200px' }}>
            {pipelineStates.map((state) => {
              const stateApplicants = applicantsByState[state] || [];
              const stateColor = getStateColor(state);
              
              return (
                <div key={state} className="flex-shrink-0 w-80">
                  {/* Column Header */}
                  <div className={`${stateColor} rounded-t-lg border-2 border-b-0 p-4`}>
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900">{state}</h3>
                      <Badge variant={getBadgeColor(state)}>
                        {stateApplicants.length}
                      </Badge>
                    </div>
                  </div>

                  {/* Column Content */}
                  <div className={`${stateColor} border-2 border-t-0 rounded-b-lg min-h-96 p-2 space-y-3`}>
                    {stateApplicants.map((applicant) => (
                      <Card key={applicant.id} className="p-4 bg-white shadow-sm hover:shadow-md transition-shadow">
                        {/* Applicant Info */}
                        <div className="space-y-3">
                          <div>
                            <h4 className="font-medium text-gray-900">
                              {applicant.firstName} {applicant.lastName}
                            </h4>
                            <p className="text-sm text-gray-600">{applicant.email}</p>
                          </div>

                          {/* Key Details */}
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-gray-600">Campus:</span>
                              <span className="font-medium">{applicant.campus}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-gray-600">Programa:</span>
                              <Badge variant="default" className="text-xs">
                                {applicant.programType}
                              </Badge>
                            </div>
                            {applicant.primarySport && (
                              <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600">Deporte:</span>
                                <span className="font-medium">{applicant.primarySport}</span>
                              </div>
                            )}
                            {applicant.applicationScore && (
                              <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600">Puntuación:</span>
                                <span className="font-bold text-blue-600">
                                  {applicant.applicationScore}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Tags */}
                          {applicant.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {applicant.tags.slice(0, 2).map(tag => (
                                <Badge key={tag} variant="default" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
                              {applicant.tags.length > 2 && (
                                <Badge variant="default" className="text-xs">
                                  +{applicant.tags.length - 2}
                                </Badge>
                              )}
                            </div>
                          )}

                          {/* Dates */}
                          <div className="text-xs text-gray-500">
                            <div>Creado: {formatDate(applicant.createdAt)}</div>
                            {applicant.submittedAt && (
                              <div>Enviado: {formatDate(applicant.submittedAt)}</div>
                            )}
                          </div>

                          {/* Move Actions */}
                          <div className="pt-2 border-t border-gray-200">
                            <div className="flex flex-wrap gap-1">
                              {/* Previous state */}
                              {pipelineStates.indexOf(state) > 0 && (
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  className="text-xs"
                                  onClick={() => handleStateChange(
                                    applicant, 
                                    pipelineStates[pipelineStates.indexOf(state) - 1]
                                  )}
                                >
                                  ← Anterior
                                </Button>
                              )}
                              
                              {/* Next state */}
                              {pipelineStates.indexOf(state) < pipelineStates.length - 1 && (
                                <Button
                                  variant="primary"
                                  size="sm"
                                  className="text-xs"
                                  onClick={() => handleStateChange(
                                    applicant, 
                                    pipelineStates[pipelineStates.indexOf(state) + 1]
                                  )}
                                >
                                  Siguiente →
                                </Button>
                              )}
                              
                              {/* Special actions */}
                              {state !== 'Docs incompletos' && (
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  className="text-xs text-yellow-600"
                                  onClick={() => handleStateChange(applicant, 'Docs incompletos')}
                                >
                                  Docs ⚠️
                                </Button>
                              )}
                              
                              {!['Aceptado', 'Rechazado'].includes(state) && (
                                <>
                                  <Button
                                    variant="secondary"
                                    size="sm"
                                    className="text-xs text-green-600"
                                    onClick={() => handleStateChange(applicant, 'Aceptado')}
                                  >
                                    ✓ Aceptar
                                  </Button>
                                  <Button
                                    variant="secondary"
                                    size="sm"
                                    className="text-xs text-red-600"
                                    onClick={() => handleStateChange(applicant, 'Rechazado')}
                                  >
                                    ✗ Rechazar
                                  </Button>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}

                    {/* Empty State */}
                    {stateApplicants.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        <svg className="mx-auto h-8 w-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <p className="text-sm">Sin aplicantes</p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Move Confirmation Modal */}
        <Modal
          isOpen={showMoveModal}
          onClose={() => setShowMoveModal(false)}
          title="Confirmar cambio de estado"
        >
          {selectedApplicant && targetState && (
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                ¿Mover a <strong>{selectedApplicant.firstName} {selectedApplicant.lastName}</strong> 
                {' '}de "<strong>{selectedApplicant.pipelineState}</strong>" a "<strong>{targetState}</strong>"?
              </p>

              {/* Warnings */}
              {moveWarnings.length > 0 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
                  <div className="flex">
                    <svg className="h-5 w-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-yellow-800">
                        Advertencias detectadas:
                      </h3>
                      <ul className="mt-2 text-sm text-yellow-700 list-disc list-inside">
                        {moveWarnings.map((warning, index) => (
                          <li key={index}>{warning}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end space-x-3 pt-4">
                <Button
                  variant="secondary"
                  onClick={() => setShowMoveModal(false)}
                >
                  Cancelar
                </Button>
                <Button
                  variant="primary"
                  onClick={confirmStateChange}
                >
                  {moveWarnings.length > 0 ? 'Continuar de todos modos' : 'Confirmar'}
                </Button>
              </div>
            </div>
          )}
        </Modal>
    </div>
  );
};

export default PipelineBoardPage;