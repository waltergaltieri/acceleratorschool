import React, { useState } from 'react';
import { Modal } from '../../ui/Modal';
import { Button } from '../../ui/Button';
import { Badge } from '../../ui/Badge';
import type { PipelineState } from '../../../types';

interface StateChangeModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentState: PipelineState;
  onStateChange: (newState: PipelineState, reason?: string) => void;
}

export const StateChangeModal: React.FC<StateChangeModalProps> = ({
  isOpen,
  onClose,
  currentState,
  onStateChange
}) => {
  const [selectedState, setSelectedState] = useState<PipelineState>(currentState);
  const [reason, setReason] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);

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

  const getStateColor = (state: PipelineState): 'default' | 'success' | 'warning' | 'error' => {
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

  const getStateDescription = (state: PipelineState): string => {
    switch (state) {
      case 'Nuevo':
        return 'Aplicación recién creada, pendiente de revisión inicial';
      case 'En revisión':
        return 'Aplicación siendo evaluada por el equipo de admisiones';
      case 'Docs incompletos':
        return 'Faltan documentos requeridos para continuar el proceso';
      case 'Preseleccionado':
        return 'Aplicación aprobada para la siguiente fase del proceso';
      case 'Entrevista agendada':
        return 'Entrevista programada con el equipo de admisiones';
      case 'Evaluación final':
        return 'En proceso de decisión final de admisión';
      case 'Aceptado':
        return 'Aplicación aprobada, estudiante admitido al programa';
      case 'Rechazado':
        return 'Aplicación no aprobada para este ciclo de admisiones';
      case 'En espera':
        return 'En lista de espera, pendiente de disponibilidad de cupos';
      default:
        return '';
    }
  };

  const isSignificantChange = (newState: PipelineState): boolean => {
    const significantStates: PipelineState[] = ['Aceptado', 'Rechazado', 'En espera'];
    return significantStates.includes(newState) || 
           (currentState === 'Aceptado' && newState !== 'Aceptado') ||
           (currentState === 'Rechazado' && newState !== 'Rechazado');
  };

  const handleStateSelection = (state: PipelineState) => {
    setSelectedState(state);
    
    if (isSignificantChange(state)) {
      setShowConfirmation(true);
    }
  };

  const handleConfirm = () => {
    onStateChange(selectedState, reason.trim() || undefined);
    handleClose();
  };

  const handleClose = () => {
    setSelectedState(currentState);
    setReason('');
    setShowConfirmation(false);
    onClose();
  };

  const canProceed = selectedState !== currentState;

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Cambiar estado del aplicante">
      <div className="space-y-6">
        {/* Current State */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-sm font-medium text-gray-700">Estado actual:</span>
            <Badge variant={getStateColor(currentState)}>
              {currentState}
            </Badge>
          </div>
          <p className="text-sm text-gray-600">
            {getStateDescription(currentState)}
          </p>
        </div>

        {!showConfirmation ? (
          <>
            {/* State Selection */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Seleccionar nuevo estado
              </h3>
              <div className="grid grid-cols-1 gap-3">
                {pipelineStates.map((state) => (
                  <div
                    key={state}
                    className={`border rounded-lg p-3 cursor-pointer transition-colors ${
                      selectedState === state
                        ? 'border-blue-500 bg-blue-50'
                        : state === currentState
                        ? 'border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                    onClick={() => state !== currentState && handleStateSelection(state)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <input
                          type="radio"
                          name="state"
                          value={state}
                          checked={selectedState === state}
                          onChange={() => handleStateSelection(state)}
                          disabled={state === currentState}
                          className="text-blue-600 focus:ring-blue-500"
                        />
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-medium text-gray-900">{state}</span>
                            <Badge variant={getStateColor(state)} className="text-xs">
                              {getStateColor(state)}
                            </Badge>
                            {state === currentState && (
                              <Badge variant="default" className="text-xs">
                                Actual
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 mt-1">
                            {getStateDescription(state)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 pt-4">
              <Button variant="secondary" onClick={handleClose}>
                Cancelar
              </Button>
              <Button
                variant="primary"
                onClick={() => isSignificantChange(selectedState) ? setShowConfirmation(true) : handleConfirm()}
                disabled={!canProceed}
              >
                {isSignificantChange(selectedState) ? 'Continuar' : 'Cambiar estado'}
              </Button>
            </div>
          </>
        ) : (
          <>
            {/* Confirmation Step */}
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-start space-x-3">
                <svg className="w-5 h-5 text-yellow-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                <div>
                  <h4 className="text-sm font-medium text-yellow-800">
                    Confirmar cambio de estado importante
                  </h4>
                  <p className="text-sm text-yellow-700 mt-1">
                    Estás a punto de cambiar el estado de <strong>{currentState}</strong> a <strong>{selectedState}</strong>.
                    Este cambio puede tener implicaciones importantes para el aplicante.
                  </p>
                </div>
              </div>
            </div>

            {/* Reason Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Motivo del cambio {isSignificantChange(selectedState) ? '(requerido)' : '(opcional)'}
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Explica el motivo de este cambio de estado..."
                required={isSignificantChange(selectedState)}
              />
            </div>

            {/* Confirmation Buttons */}
            <div className="flex justify-end space-x-3 pt-4">
              <Button variant="secondary" onClick={() => setShowConfirmation(false)}>
                Volver
              </Button>
              <Button
                variant="primary"
                onClick={handleConfirm}
                disabled={isSignificantChange(selectedState) && !reason.trim()}
              >
                Confirmar cambio
              </Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
};