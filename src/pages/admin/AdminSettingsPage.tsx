import React, { useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useConfigStore } from '../../stores/configStore';
import { useUIStore } from '../../stores/uiStore';
import type { PipelineState, ProgramType, DocumentType, AIRankingWeights } from '../../types';

interface ValidationError {
  field: string;
  message: string;
}

const AdminSettingsPage: React.FC = () => {
  const {
    pipelineStates,
    stateTransitionRules,
    requiredDocuments,
    aiRankingWeights,
    updatePipelineStates,
    updateTransitionRules,
    updateRequiredDocuments,
    updateAIWeights
  } = useConfigStore();

  const { addToast } = useUIStore();

  // Local state for editing
  const [editingPipeline, setEditingPipeline] = useState(false);
  const [editingDocuments, setEditingDocuments] = useState(false);
  const [editingAI, setEditingAI] = useState(false);
  const [editingTransitions, setEditingTransitions] = useState(false);

  // Form states
  const [pipelineForm, setPipelineForm] = useState<PipelineState[]>(pipelineStates);
  const [documentsForm, setDocumentsForm] = useState(requiredDocuments);
  const [aiForm, setAIForm] = useState(aiRankingWeights);
  const [transitionsForm, setTransitionsForm] = useState(stateTransitionRules);

  // Validation state
  const [errors, setErrors] = useState<ValidationError[]>([]);

  // Validation functions
  const validatePipelineStates = (states: PipelineState[]): ValidationError[] => {
    const errors: ValidationError[] = [];
    
    if (states.length === 0) {
      errors.push({ field: 'pipelineStates', message: 'At least one pipeline state is required' });
    }
    
    const uniqueStates = new Set(states);
    if (uniqueStates.size !== states.length) {
      errors.push({ field: 'pipelineStates', message: 'Pipeline states must be unique' });
    }
    
    return errors;
  };

  const validateAIWeights = (weights: AIRankingWeights): ValidationError[] => {
    const errors: ValidationError[] = [];
    const total = Object.values(weights).reduce((sum, weight) => sum + weight, 0);
    
    if (Math.abs(total - 1.0) > 0.01) {
      errors.push({ field: 'aiWeights', message: 'AI ranking weights must sum to 1.0' });
    }
    
    Object.entries(weights).forEach(([key, value]) => {
      if (value < 0 || value > 1) {
        errors.push({ field: key, message: `${key} weight must be between 0 and 1` });
      }
    });
    
    return errors;
  };

  const validateTransitionRules = (rules: Record<PipelineState, PipelineState[]>): ValidationError[] => {
    const errors: ValidationError[] = [];
    
    // Check that all current pipeline states have rules
    pipelineForm.forEach(state => {
      if (!rules[state]) {
        errors.push({ field: 'transitions', message: `Missing transition rules for state: ${state}` });
      }
    });
    
    return errors;
  };

  // Save handlers
  const handleSavePipeline = () => {
    const validationErrors = validatePipelineStates(pipelineForm);
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }
    
    updatePipelineStates(pipelineForm);
    setEditingPipeline(false);
    setErrors([]);
    addToast({
      type: 'success',
      title: 'Settings Updated',
      message: 'Pipeline states have been updated successfully',
      createdAt: new Date().toISOString()
    });
  };

  const handleSaveDocuments = () => {
    updateRequiredDocuments(documentsForm);
    setEditingDocuments(false);
    addToast({
      type: 'success',
      title: 'Settings Updated',
      message: 'Document requirements have been updated successfully',
      createdAt: new Date().toISOString()
    });
  };

  const handleSaveAI = () => {
    const validationErrors = validateAIWeights(aiForm);
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }
    
    updateAIWeights(aiForm);
    setEditingAI(false);
    setErrors([]);
    addToast({
      type: 'success',
      title: 'Settings Updated',
      message: 'AI ranking weights have been updated successfully',
      createdAt: new Date().toISOString()
    });
  };

  const handleSaveTransitions = () => {
    const validationErrors = validateTransitionRules(transitionsForm);
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }
    
    updateTransitionRules(transitionsForm);
    setEditingTransitions(false);
    setErrors([]);
    addToast({
      type: 'success',
      title: 'Settings Updated',
      message: 'State transition rules have been updated successfully',
      createdAt: new Date().toISOString()
    });
  };

  // Cancel handlers
  const handleCancelPipeline = () => {
    setPipelineForm(pipelineStates);
    setEditingPipeline(false);
    setErrors([]);
  };

  const handleCancelDocuments = () => {
    setDocumentsForm(requiredDocuments);
    setEditingDocuments(false);
  };

  const handleCancelAI = () => {
    setAIForm(aiRankingWeights);
    setEditingAI(false);
    setErrors([]);
  };

  const handleCancelTransitions = () => {
    setTransitionsForm(stateTransitionRules);
    setEditingTransitions(false);
    setErrors([]);
  };

  // Helper functions
  const addPipelineState = () => {
    const newState = `New State ${pipelineForm.length + 1}` as PipelineState;
    setPipelineForm([...pipelineForm, newState]);
  };

  const removePipelineState = (index: number) => {
    const newStates = pipelineForm.filter((_, i) => i !== index);
    setPipelineForm(newStates);
  };

  const updatePipelineState = (index: number, value: string) => {
    const newStates = [...pipelineForm];
    newStates[index] = value as PipelineState;
    setPipelineForm(newStates);
  };

  const toggleDocumentRequirement = (program: ProgramType, document: DocumentType) => {
    const currentDocs = documentsForm[program] || [];
    const newDocs = currentDocs.includes(document)
      ? currentDocs.filter(doc => doc !== document)
      : [...currentDocs, document];
    
    setDocumentsForm({
      ...documentsForm,
      [program]: newDocs
    });
  };

  const updateAIWeight = (key: keyof AIRankingWeights, value: number) => {
    setAIForm({
      ...aiForm,
      [key]: value
    });
  };

  const addTransitionRule = (fromState: PipelineState, toState: PipelineState) => {
    const currentRules = transitionsForm[fromState] || [];
    if (!currentRules.includes(toState)) {
      setTransitionsForm({
        ...transitionsForm,
        [fromState]: [...currentRules, toState]
      });
    }
  };

  const removeTransitionRule = (fromState: PipelineState, toState: PipelineState) => {
    const currentRules = transitionsForm[fromState] || [];
    setTransitionsForm({
      ...transitionsForm,
      [fromState]: currentRules.filter(state => state !== toState)
    });
  };

  const getFieldError = (field: string) => {
    return errors.find(error => error.field === field)?.message;
  };

  const allDocumentTypes: DocumentType[] = [
    'Passport',
    'Birth Certificate',
    'Academic Transcript',
    'Medical Certificate',
    'Sports Certificate',
    'Recommendation Letter',
    'Financial Statement',
    'Other'
  ];

  const allPrograms: ProgramType[] = ['Soccer', 'Academics', 'Mixed'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">System Settings</h1>
        <p className="text-gray-600 mt-1">
          Configure pipeline states, business rules, and AI ranking weights
        </p>
      </div>

      {/* Pipeline States Configuration */}
      <Card>
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Pipeline States</h2>
                <p className="text-sm text-gray-600">
                  Configure the available states in the application pipeline
                </p>
              </div>
              {!editingPipeline && (
                <Button
                  variant="secondary"
                  onClick={() => setEditingPipeline(true)}
                >
                  Edit States
                </Button>
              )}
            </div>

            {editingPipeline ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  {pipelineForm.map((state, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={state}
                        onChange={(e) => updatePipelineState(index, e.target.value)}
                        className="flex-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      />
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => removePipelineState(index)}
                        disabled={pipelineForm.length <= 1}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
                
                <Button
                  variant="secondary"
                  onClick={addPipelineState}
                  className="w-full"
                >
                  Add State
                </Button>

                {getFieldError('pipelineStates') && (
                  <p className="text-red-600 text-sm">{getFieldError('pipelineStates')}</p>
                )}

                <div className="flex space-x-2">
                  <Button variant="primary" onClick={handleSavePipeline}>
                    Save Changes
                  </Button>
                  <Button variant="secondary" onClick={handleCancelPipeline}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {pipelineStates.map((state, index) => (
                  <Badge key={index} variant="default">
                    {state}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* State Transition Rules */}
        <Card>
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">State Transition Rules</h2>
                <p className="text-sm text-gray-600">
                  Define which states can transition to other states
                </p>
              </div>
              {!editingTransitions && (
                <Button
                  variant="secondary"
                  onClick={() => setEditingTransitions(true)}
                >
                  Edit Rules
                </Button>
              )}
            </div>

            {editingTransitions ? (
              <div className="space-y-4">
                {pipelineForm.map((fromState) => (
                  <div key={fromState} className="border rounded-lg p-4">
                    <h3 className="font-medium text-gray-900 mb-2">From: {fromState}</h3>
                    <div className="space-y-2">
                      <p className="text-sm text-gray-600">Can transition to:</p>
                      <div className="flex flex-wrap gap-2">
                        {pipelineForm.map((toState) => {
                          const isAllowed = transitionsForm[fromState]?.includes(toState) || false;
                          return (
                            <button
                              key={toState}
                              onClick={() => 
                                isAllowed 
                                  ? removeTransitionRule(fromState, toState)
                                  : addTransitionRule(fromState, toState)
                              }
                              className={`px-3 py-1 rounded-full text-sm border transition-colors ${
                                isAllowed
                                  ? 'bg-blue-100 text-blue-700 border-blue-200'
                                  : 'bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200'
                              }`}
                            >
                              {toState}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ))}

                {getFieldError('transitions') && (
                  <p className="text-red-600 text-sm">{getFieldError('transitions')}</p>
                )}

                <div className="flex space-x-2">
                  <Button variant="primary" onClick={handleSaveTransitions}>
                    Save Changes
                  </Button>
                  <Button variant="secondary" onClick={handleCancelTransitions}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {Object.entries(stateTransitionRules).map(([fromState, toStates]) => (
                  <div key={fromState} className="flex items-center space-x-2">
                    <Badge variant="info" className="min-w-0 flex-shrink-0">
                      {fromState}
                    </Badge>
                    <span className="text-gray-400">→</span>
                    <div className="flex flex-wrap gap-1">
                      {toStates.map((toState) => (
                        <Badge key={toState} variant="default" className="text-xs">
                          {toState}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* Document Requirements */}
        <Card>
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Document Requirements</h2>
                <p className="text-sm text-gray-600">
                  Configure required documents for each program type
                </p>
              </div>
              {!editingDocuments && (
                <Button
                  variant="secondary"
                  onClick={() => setEditingDocuments(true)}
                >
                  Edit Requirements
                </Button>
              )}
            </div>

            {editingDocuments ? (
              <div className="space-y-6">
                {allPrograms.map((program) => (
                  <div key={program} className="border rounded-lg p-4">
                    <h3 className="font-medium text-gray-900 mb-3">{program} Program</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {allDocumentTypes.map((document) => {
                        const isRequired = documentsForm[program]?.includes(document) || false;
                        return (
                          <label
                            key={document}
                            className="flex items-center space-x-2 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={isRequired}
                              onChange={() => toggleDocumentRequirement(program, document)}
                              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-700">{document}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}

                <div className="flex space-x-2">
                  <Button variant="primary" onClick={handleSaveDocuments}>
                    Save Changes
                  </Button>
                  <Button variant="secondary" onClick={handleCancelDocuments}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {allPrograms.map((program) => (
                  <div key={program}>
                    <h3 className="font-medium text-gray-900 mb-2">{program} Program</h3>
                    <div className="flex flex-wrap gap-2">
                      {(requiredDocuments[program] || []).map((document) => (
                        <Badge key={document} variant="default">
                          {document}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* AI Ranking Weights */}
        <Card>
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">AI Ranking Weights</h2>
                <p className="text-sm text-gray-600">
                  Adjust the importance of different factors in AI candidate ranking
                </p>
              </div>
              {!editingAI && (
                <Button
                  variant="secondary"
                  onClick={() => setEditingAI(true)}
                >
                  Edit Weights
                </Button>
              )}
            </div>

            {editingAI ? (
              <div className="space-y-4">
                {Object.entries(aiForm).map(([key, value]) => (
                  <div key={key}>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                    </label>
                    <div className="flex items-center space-x-4">
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={value}
                        onChange={(e) => updateAIWeight(key as keyof AIRankingWeights, parseFloat(e.target.value))}
                        className="flex-1"
                      />
                      <span className="text-sm font-mono w-12 text-right">
                        {(value * 100).toFixed(0)}%
                      </span>
                    </div>
                    {getFieldError(key) && (
                      <p className="text-red-600 text-sm mt-1">{getFieldError(key)}</p>
                    )}
                  </div>
                ))}

                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-sm text-gray-600">
                    Total: {(Object.values(aiForm).reduce((sum, weight) => sum + weight, 0) * 100).toFixed(1)}%
                    {Math.abs(Object.values(aiForm).reduce((sum, weight) => sum + weight, 0) - 1.0) > 0.01 && (
                      <span className="text-red-600 ml-2">(Must equal 100%)</span>
                    )}
                  </p>
                </div>

                {getFieldError('aiWeights') && (
                  <p className="text-red-600 text-sm">{getFieldError('aiWeights')}</p>
                )}

                <div className="flex space-x-2">
                  <Button variant="primary" onClick={handleSaveAI}>
                    Save Changes
                  </Button>
                  <Button variant="secondary" onClick={handleCancelAI}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {Object.entries(aiRankingWeights).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">
                      {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                    </span>
                    <div className="flex items-center space-x-2">
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${value * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-mono w-12 text-right">
                        {(value * 100).toFixed(0)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
    </div>
  );
};

export default AdminSettingsPage;