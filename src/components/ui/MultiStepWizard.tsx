import React, { useState, useCallback } from 'react';
import { Button } from './Button';
import { StepProgress } from './ProgressBar';
import type { FormValidationResult } from '../../types';

export interface WizardStep {
  id: string;
  title: string;
  description?: string;
  component: React.ComponentType<WizardStepProps>;
  isOptional?: boolean;
  validate?: (data: any) => FormValidationResult | Promise<FormValidationResult>;
}

export interface WizardStepProps {
  data: any;
  updateData: (updates: any) => void;
  errors: Record<string, string>;
  isActive: boolean;
  goToStep: (stepIndex: number) => void;
  nextStep: () => void;
  previousStep: () => void;
  isFirstStep: boolean;
  isLastStep: boolean;
}

export interface MultiStepWizardProps {
  steps: WizardStep[];
  initialData?: any;
  onComplete: (data: any) => void | Promise<void>;
  onStepChange?: (currentStep: number, data: any) => void;
  onSave?: (data: any) => void | Promise<void>;
  className?: string;
  showProgress?: boolean;
  allowStepNavigation?: boolean;
  autoSave?: boolean;
  autoSaveDelay?: number;
}

export const MultiStepWizard: React.FC<MultiStepWizardProps> = ({
  steps,
  initialData = {},
  onComplete,
  onStepChange,
  onSave,
  className = '',
  showProgress = true,
  allowStepNavigation = true,
  autoSave = false,
  autoSaveDelay = 1000
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [data, setData] = useState(initialData);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Auto-save functionality
  const [autoSaveTimeout, setAutoSaveTimeout] = useState<number | null>(null);

  const updateData = useCallback((updates: any) => {
    setData((prevData: any) => {
      const newData = { ...prevData, ...updates };
      
      // Auto-save if enabled
      if (autoSave && onSave) {
        if (autoSaveTimeout) {
          clearTimeout(autoSaveTimeout);
        }
        
        const timeout = setTimeout(async () => {
          setIsSaving(true);
          try {
            await onSave(newData);
          } catch (error) {
            console.error('Auto-save failed:', error);
          } finally {
            setIsSaving(false);
          }
        }, autoSaveDelay);
        
        setAutoSaveTimeout(timeout);
      }
      
      return newData;
    });
  }, [autoSave, onSave, autoSaveDelay, autoSaveTimeout]);

  const validateStep = async (stepIndex: number): Promise<boolean> => {
    const step = steps[stepIndex];
    if (!step.validate) return true;

    try {
      const result = await step.validate(data);
      if (result.isValid) {
        setErrors(prev => {
          const newErrors = { ...prev };
          result.errors.forEach(error => {
            delete newErrors[error.field];
          });
          return newErrors;
        });
        return true;
      } else {
        const stepErrors: Record<string, string> = {};
        result.errors.forEach(error => {
          stepErrors[error.field] = error.message;
        });
        setErrors(prev => ({ ...prev, ...stepErrors }));
        return false;
      }
    } catch (error) {
      console.error('Step validation failed:', error);
      return false;
    }
  };

  const goToStep = useCallback(async (stepIndex: number) => {
    if (stepIndex < 0 || stepIndex >= steps.length) return;
    
    // If moving forward, validate current step
    if (stepIndex > currentStep) {
      const isValid = await validateStep(currentStep);
      if (!isValid) return;
      
      // Mark current step as completed
      setCompletedSteps(prev => [...new Set([...prev, currentStep])]);
    }
    
    setCurrentStep(stepIndex);
    onStepChange?.(stepIndex, data);
  }, [currentStep, steps.length, data, onStepChange]);

  const nextStep = useCallback(async () => {
    if (currentStep < steps.length - 1) {
      await goToStep(currentStep + 1);
    }
  }, [currentStep, steps.length, goToStep]);

  const previousStep = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      onStepChange?.(currentStep - 1, data);
    }
  }, [currentStep, data, onStepChange]);

  const handleComplete = async () => {
    setIsSubmitting(true);
    try {
      // Validate current step
      const isValid = await validateStep(currentStep);
      if (!isValid) {
        setIsSubmitting(false);
        return;
      }

      // Mark final step as completed
      setCompletedSteps(prev => [...new Set([...prev, currentStep])]);
      
      await onComplete(data);
    } catch (error) {
      console.error('Wizard completion failed:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSave = async () => {
    if (!onSave) return;
    
    setIsSaving(true);
    try {
      await onSave(data);
    } catch (error) {
      console.error('Save failed:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const currentStepData = steps[currentStep];
  const StepComponent = currentStepData.component;
  
  const stepProps: WizardStepProps = {
    data,
    updateData,
    errors,
    isActive: true,
    goToStep,
    nextStep,
    previousStep,
    isFirstStep: currentStep === 0,
    isLastStep: currentStep === steps.length - 1
  };

  return (
    <div className={`max-w-4xl mx-auto ${className}`}>
      {/* Progress indicator */}
      {showProgress && (
        <div className="mb-8">
          <StepProgress
            steps={steps.map(step => step.title)}
            currentStep={currentStep}
            completedSteps={completedSteps}
          />
        </div>
      )}

      {/* Step header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          {currentStepData.title}
        </h2>
        {currentStepData.description && (
          <p className="mt-2 text-gray-600">
            {currentStepData.description}
          </p>
        )}
        {isSaving && (
          <p className="mt-2 text-sm text-blue-600">
            Guardando automáticamente...
          </p>
        )}
      </div>

      {/* Step content */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <StepComponent {...stepProps} />
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <div className="flex space-x-3">
          {currentStep > 0 && (
            <Button
              variant="secondary"
              onClick={previousStep}
              disabled={isSubmitting}
            >
              Anterior
            </Button>
          )}
          
          {onSave && !autoSave && (
            <Button
              variant="secondary"
              onClick={handleSave}
              isLoading={isSaving}
              disabled={isSubmitting}
            >
              Guardar y Salir
            </Button>
          )}
        </div>

        <div className="flex space-x-3">
          {/* Step navigation (if enabled) */}
          {allowStepNavigation && steps.length > 1 && (
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">
                Paso {currentStep + 1} de {steps.length}
              </span>
            </div>
          )}

          {currentStep < steps.length - 1 ? (
            <Button
              onClick={nextStep}
              disabled={isSubmitting}
            >
              Siguiente
            </Button>
          ) : (
            <Button
              onClick={handleComplete}
              isLoading={isSubmitting}
            >
              Completar
            </Button>
          )}
        </div>
      </div>

      {/* Step navigation dots (optional) */}
      {allowStepNavigation && steps.length <= 8 && (
        <div className="flex justify-center mt-6 space-x-2">
          {steps.map((_, index) => (
            <button
              key={index}
              onClick={() => goToStep(index)}
              className={`
                w-3 h-3 rounded-full transition-colors
                ${index === currentStep 
                  ? 'bg-blue-600' 
                  : completedSteps.includes(index)
                    ? 'bg-green-600'
                    : 'bg-gray-300 hover:bg-gray-400'
                }
              `}
              aria-label={`Ir al paso ${index + 1}: ${steps[index].title}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// Helper component for creating simple form steps
export interface SimpleStepProps extends WizardStepProps {
  title?: string;
  children: React.ReactNode;
}

export const SimpleStep: React.FC<SimpleStepProps> = ({ 
  title, 
  children
}) => (
  <div>
    {title && (
      <h3 className="text-lg font-medium text-gray-900 mb-4">
        {title}
      </h3>
    )}
    {children}
  </div>
);

export default MultiStepWizard;