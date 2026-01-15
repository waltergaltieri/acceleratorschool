import React, { useCallback, useEffect } from 'react';
import { MultiStepWizard, type WizardStep } from '../../ui/MultiStepWizard';
import { useUIStore } from '../../../stores/uiStore';
import { useApplicantStore } from '../../../stores/applicantStore';
import { useAuthStore } from '../../../stores/authStore';
import { useToasts } from '../../../stores/uiStore';
import { useSessionRecovery } from '../../../hooks/useSessionRecovery';
import type { ApplicationFormData, FormValidationResult, Applicant } from '../../../types';

// Import step components
import { PersonalDataStep } from './PersonalDataStep';
import { GuardianContactStep } from './GuardianContactStep';
import { CampusProgramStep } from './CampusProgramStep';
import { AcademicProfileStep } from './AcademicProfileStep';
import { SportsProfileStep } from './SportsProfileStep';
import { DocumentsStep } from './DocumentsStep';
import { MotivationStep } from './MotivationStep';
import { FinalReviewStep } from './FinalReviewStep';

interface ApplicationWizardProps {
  onComplete?: () => void;
  onSave?: () => void;
  className?: string;
}

export const ApplicationWizard: React.FC<ApplicationWizardProps> = ({
  onComplete,
  onSave,
  className = ''
}) => {
  const { user } = useAuthStore();
  const { updateApplicant, createApplicant, applicants } = useApplicantStore();
  const { updateFormProgress, getFormProgress, clearFormProgress } = useUIStore();
  const { showSuccess, showError } = useToasts();

  // Find existing applicant or create new one
  const existingApplicant = user ? applicants.find(a => a.email === user.email) : null;

  // Session recovery
  const { hasRecoveredData, recoveredData, getRecoveryInfo } = useSessionRecovery({
    key: 'application-wizard',
    showRecoveryPrompt: true
  });

  // Load saved form data (prioritize recovered data)
  const savedData = recoveredData || getFormProgress('application-wizard') || {};

  // Prevent data loss on page unload
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      const currentData = getFormProgress('application-wizard');
      if (currentData && Object.keys(currentData).length > 0) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
        return 'You have unsaved changes. Are you sure you want to leave?';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [getFormProgress]);

  // Initialize form data
  const initialData: ApplicationFormData = {
    personalInfo: savedData.personalInfo || (existingApplicant ? {
      firstName: existingApplicant.firstName,
      lastName: existingApplicant.lastName,
      email: existingApplicant.email,
      phone: existingApplicant.phone,
      dateOfBirth: existingApplicant.dateOfBirth,
      nationality: existingApplicant.nationality,
      passportNumber: existingApplicant.passportNumber
    } : {}),
    guardianInfo: savedData.guardianInfo || (existingApplicant ? {
      guardianName: existingApplicant.guardianName,
      guardianEmail: existingApplicant.guardianEmail,
      guardianPhone: existingApplicant.guardianPhone,
      guardianRelationship: existingApplicant.guardianRelationship
    } : {}),
    programSelection: savedData.programSelection || (existingApplicant ? {
      campus: existingApplicant.campus,
      programType: existingApplicant.programType,
      preferredStartDate: existingApplicant.preferredStartDate
    } : {}),
    academicProfile: savedData.academicProfile || (existingApplicant ? {
      currentSchool: existingApplicant.currentSchool,
      currentGrade: existingApplicant.currentGrade,
      gpa: existingApplicant.gpa,
      academicAchievements: existingApplicant.academicAchievements,
      languageSkills: existingApplicant.languageSkills
    } : {}),
    sportsProfile: savedData.sportsProfile || (existingApplicant ? {
      primarySport: existingApplicant.primarySport,
      sportLevel: existingApplicant.sportLevel,
      yearsPlaying: existingApplicant.yearsPlaying,
      achievements: existingApplicant.achievements,
      currentTeam: existingApplicant.currentTeam,
      coachContact: existingApplicant.coachContact
    } : {}),
    documents: savedData.documents || {},
    motivation: savedData.motivation || {}
  };

  // Validation functions for each step
  const validatePersonalData = (data: ApplicationFormData): FormValidationResult => {
    const errors = [];
    const personal = data.personalInfo || {};

    if (!personal.firstName?.trim()) {
      errors.push({ field: 'personalInfo.firstName', message: 'First name is required' });
    }
    if (!personal.lastName?.trim()) {
      errors.push({ field: 'personalInfo.lastName', message: 'Last name is required' });
    }
    if (!personal.email?.trim()) {
      errors.push({ field: 'personalInfo.email', message: 'Email is required' });
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personal.email)) {
      errors.push({ field: 'personalInfo.email', message: 'Please enter a valid email address' });
    }
    if (!personal.phone?.trim()) {
      errors.push({ field: 'personalInfo.phone', message: 'Phone number is required' });
    }
    if (!personal.dateOfBirth) {
      errors.push({ field: 'personalInfo.dateOfBirth', message: 'Date of birth is required' });
    }
    if (!personal.nationality?.trim()) {
      errors.push({ field: 'personalInfo.nationality', message: 'Nationality is required' });
    }

    return { isValid: errors.length === 0, errors };
  };

  const validateGuardianContact = (data: ApplicationFormData): FormValidationResult => {
    const errors = [];
    const personal = data.personalInfo || {};
    const guardian = data.guardianInfo || {};

    // Check if applicant is a minor
    const isMinor = personal.dateOfBirth ? 
      (new Date().getFullYear() - new Date(personal.dateOfBirth).getFullYear()) < 18 : 
      false;

    if (isMinor) {
      if (!guardian.guardianName?.trim()) {
        errors.push({ field: 'guardianInfo.guardianName', message: 'Guardian name is required for minors' });
      }
      if (!guardian.guardianEmail?.trim()) {
        errors.push({ field: 'guardianInfo.guardianEmail', message: 'Guardian email is required for minors' });
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guardian.guardianEmail)) {
        errors.push({ field: 'guardianInfo.guardianEmail', message: 'Please enter a valid guardian email address' });
      }
      if (!guardian.guardianPhone?.trim()) {
        errors.push({ field: 'guardianInfo.guardianPhone', message: 'Guardian phone is required for minors' });
      }
      if (!guardian.guardianRelationship?.trim()) {
        errors.push({ field: 'guardianInfo.guardianRelationship', message: 'Guardian relationship is required for minors' });
      }
    }

    return { isValid: errors.length === 0, errors };
  };

  const validateProgramSelection = (data: ApplicationFormData): FormValidationResult => {
    const errors = [];
    const program = data.programSelection || {};

    if (!program.campus) {
      errors.push({ field: 'programSelection.campus', message: 'Please select a campus' });
    }
    if (!program.programType) {
      errors.push({ field: 'programSelection.programType', message: 'Please select a program type' });
    }
    if (!program.preferredStartDate) {
      errors.push({ field: 'programSelection.preferredStartDate', message: 'Please select a preferred start date' });
    }

    return { isValid: errors.length === 0, errors };
  };

  const validateMotivation = (data: ApplicationFormData): FormValidationResult => {
    const errors = [];
    const motivation = data.motivation || {};

    if (!motivation.whyProgram?.trim()) {
      errors.push({ field: 'motivation.whyProgram', message: 'Please explain why you are interested in this program' });
    } else if (motivation.whyProgram.trim().split(/\s+/).length < 50) {
      errors.push({ field: 'motivation.whyProgram', message: 'Please provide a more detailed response (at least 50 words)' });
    }

    if (!motivation.goals?.trim()) {
      errors.push({ field: 'motivation.goals', message: 'Please describe your goals' });
    } else if (motivation.goals.trim().split(/\s+/).length < 50) {
      errors.push({ field: 'motivation.goals', message: 'Please provide a more detailed response (at least 50 words)' });
    }

    return { isValid: errors.length === 0, errors };
  };

  // Define wizard steps
  const steps: WizardStep[] = [
    {
      id: 'personal-data',
      title: 'Personal Data',
      description: 'Basic personal information',
      component: PersonalDataStep,
      validate: validatePersonalData
    },
    {
      id: 'guardian-contact',
      title: 'Guardian Contact',
      description: 'Guardian information (if applicable)',
      component: GuardianContactStep,
      validate: validateGuardianContact
    },
    {
      id: 'campus-program',
      title: 'Campus & Program',
      description: 'Select your preferred campus and program',
      component: CampusProgramStep,
      validate: validateProgramSelection
    },
    {
      id: 'academic-profile',
      title: 'Academic Profile',
      description: 'Your academic background',
      component: AcademicProfileStep
    },
    {
      id: 'sports-profile',
      title: 'Sports Profile',
      description: 'Your sports experience',
      component: SportsProfileStep
    },
    {
      id: 'documents',
      title: 'Documents',
      description: 'Upload required documents',
      component: DocumentsStep
    },
    {
      id: 'motivation',
      title: 'Motivation',
      description: 'Tell us about yourself',
      component: MotivationStep,
      validate: validateMotivation
    },
    {
      id: 'final-review',
      title: 'Final Review',
      description: 'Review and submit your application',
      component: FinalReviewStep
    }
  ];

  // Handle step changes (auto-save)
  const handleStepChange = useCallback((_currentStep: number, data: ApplicationFormData) => {
    updateFormProgress('application-wizard', data);
  }, [updateFormProgress]);

  // Handle save and exit with enhanced error handling
  const handleSave = useCallback(async (data: ApplicationFormData) => {
    try {
      updateFormProgress('application-wizard', {
        ...data,
        updatedAt: new Date().toISOString()
      });
      showSuccess('Progress Saved', 'Your application progress has been saved. You can continue later.');
      onSave?.();
    } catch (error) {
      console.error('Save failed:', error);
      showError('Save Failed', 'Failed to save your progress. Please try again.');
      
      // Retry save after a delay
      setTimeout(() => {
        try {
          updateFormProgress('application-wizard', {
            ...data,
            updatedAt: new Date().toISOString()
          });
        } catch (retryError) {
          console.error('Retry save failed:', retryError);
        }
      }, 2000);
    }
  }, [updateFormProgress, showSuccess, showError, onSave]);

  // Handle final submission
  const handleComplete = useCallback(async (data: ApplicationFormData) => {
    try {
      // Convert form data to applicant format
      const applicantData: Omit<Applicant, 'id' | 'createdAt' | 'updatedAt'> = {
        // Personal info
        firstName: data.personalInfo?.firstName || '',
        lastName: data.personalInfo?.lastName || '',
        email: data.personalInfo?.email || '',
        phone: data.personalInfo?.phone || '',
        dateOfBirth: data.personalInfo?.dateOfBirth || '',
        nationality: data.personalInfo?.nationality || '',
        passportNumber: data.personalInfo?.passportNumber,

        // Guardian info
        guardianName: data.guardianInfo?.guardianName,
        guardianEmail: data.guardianInfo?.guardianEmail,
        guardianPhone: data.guardianInfo?.guardianPhone,
        guardianRelationship: data.guardianInfo?.guardianRelationship,

        // Program selection
        campus: data.programSelection?.campus || 'Raleigh',
        programType: data.programSelection?.programType || 'Mixed',
        preferredStartDate: data.programSelection?.preferredStartDate || '',

        // Academic profile
        currentSchool: data.academicProfile?.currentSchool,
        currentGrade: data.academicProfile?.currentGrade,
        gpa: data.academicProfile?.gpa,
        academicAchievements: data.academicProfile?.academicAchievements || [],
        languageSkills: data.academicProfile?.languageSkills || [],

        // Sports profile
        primarySport: data.sportsProfile?.primarySport,
        sportLevel: data.sportsProfile?.sportLevel,
        yearsPlaying: data.sportsProfile?.yearsPlaying,
        achievements: data.sportsProfile?.achievements || [],
        currentTeam: data.sportsProfile?.currentTeam,
        coachContact: data.sportsProfile?.coachContact,

        // Application status
        pipelineState: 'En revisión',
        applicationScore: undefined,
        tags: [],

        // Metadata
        submittedAt: new Date().toISOString(),

        // Related data (empty for now)
        documentIds: [],
        interviewIds: [],
        messageIds: [],
        historyEventIds: []
      };

      if (existingApplicant) {
        // Update existing applicant
        await updateApplicant(existingApplicant.id, {
          ...applicantData,
          submittedAt: new Date().toISOString(),
          pipelineState: 'En revisión'
        });
      } else {
        // Create new applicant
        await createApplicant(applicantData);
      }

      // Clear form progress
      clearFormProgress();

      showSuccess(
        'Application Submitted!', 
        'Your application has been submitted successfully. You will receive a confirmation email shortly.'
      );

      onComplete?.();
    } catch (error) {
      console.error('Application submission failed:', error);
      showError(
        'Submission Failed', 
        'Failed to submit your application. Please try again or contact support if the problem persists.'
      );
    }
  }, [existingApplicant, updateApplicant, createApplicant, clearFormProgress, showSuccess, showError, onComplete]);

  return (
    <div className={className}>
      {/* Session Recovery Info */}
      {hasRecoveredData && (
        <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">
                Session Recovered
              </h3>
              <div className="mt-2 text-sm text-blue-700">
                <p>
                  Your previous application progress has been restored.
                  {(() => {
                    const info = getRecoveryInfo();
                    if (info?.lastUpdated) {
                      return ` Last saved: ${info.lastUpdated.toLocaleString()}`;
                    }
                    return '';
                  })()}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <MultiStepWizard
        steps={steps}
        initialData={initialData}
        onComplete={handleComplete}
        onStepChange={handleStepChange}
        onSave={handleSave}
        showProgress={true}
        allowStepNavigation={true}
        autoSave={true}
        autoSaveDelay={2000}
      />
    </div>
  );
};

export default ApplicationWizard;