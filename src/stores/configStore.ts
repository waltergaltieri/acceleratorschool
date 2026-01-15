import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { 
  ConfigStore, 
  PipelineState, 
  ProgramType, 
  DocumentType, 
  Campus, 
  CampusConfig, 
  AIRankingWeights, 
  MessageTemplate 
} from '../types';

// Default configuration values
const defaultPipelineStates: PipelineState[] = [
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

const defaultStateTransitionRules: Record<PipelineState, PipelineState[]> = {
  'Nuevo': ['En revisión', 'Rechazado'],
  'En revisión': ['Docs incompletos', 'Preseleccionado', 'Rechazado'],
  'Docs incompletos': ['En revisión', 'Rechazado'],
  'Preseleccionado': ['Entrevista agendada', 'Evaluación final', 'Rechazado'],
  'Entrevista agendada': ['Evaluación final', 'Rechazado'],
  'Evaluación final': ['Aceptado', 'Rechazado', 'En espera'],
  'Aceptado': ['En espera'],
  'Rechazado': [],
  'En espera': ['Aceptado', 'Rechazado']
};

const defaultRequiredDocuments: Record<ProgramType, DocumentType[]> = {
  'Soccer': ['Passport', 'Birth Certificate', 'Academic Transcript', 'Medical Certificate', 'Sports Certificate'],
  'Academics': ['Passport', 'Birth Certificate', 'Academic Transcript', 'Recommendation Letter'],
  'Mixed': ['Passport', 'Birth Certificate', 'Academic Transcript', 'Medical Certificate', 'Sports Certificate', 'Recommendation Letter']
};

const defaultCampusSettings: Record<Campus, CampusConfig> = {
  'Raleigh': {
    name: 'Raleigh Campus',
    timezone: 'America/New_York',
    interviewSlots: [
      { dayOfWeek: 1, startTime: '09:00', endTime: '17:00', duration: 30 },
      { dayOfWeek: 2, startTime: '09:00', endTime: '17:00', duration: 30 },
      { dayOfWeek: 3, startTime: '09:00', endTime: '17:00', duration: 30 },
      { dayOfWeek: 4, startTime: '09:00', endTime: '17:00', duration: 30 },
      { dayOfWeek: 5, startTime: '09:00', endTime: '15:00', duration: 30 }
    ],
    contactEmail: 'raleigh@acceleratorschool.com',
    contactPhone: '+1 (919) 555-0100',
    address: '123 Main St, Raleigh, NC 27601'
  },
  'Houston': {
    name: 'Houston Campus',
    timezone: 'America/Chicago',
    interviewSlots: [
      { dayOfWeek: 1, startTime: '09:00', endTime: '17:00', duration: 30 },
      { dayOfWeek: 2, startTime: '09:00', endTime: '17:00', duration: 30 },
      { dayOfWeek: 3, startTime: '09:00', endTime: '17:00', duration: 30 },
      { dayOfWeek: 4, startTime: '09:00', endTime: '17:00', duration: 30 },
      { dayOfWeek: 5, startTime: '09:00', endTime: '15:00', duration: 30 }
    ],
    contactEmail: 'houston@acceleratorschool.com',
    contactPhone: '+1 (713) 555-0100',
    address: '456 Oak Ave, Houston, TX 77001'
  },
  'Malaga': {
    name: 'Málaga Campus',
    timezone: 'Europe/Madrid',
    interviewSlots: [
      { dayOfWeek: 1, startTime: '09:00', endTime: '17:00', duration: 30 },
      { dayOfWeek: 2, startTime: '09:00', endTime: '17:00', duration: 30 },
      { dayOfWeek: 3, startTime: '09:00', endTime: '17:00', duration: 30 },
      { dayOfWeek: 4, startTime: '09:00', endTime: '17:00', duration: 30 },
      { dayOfWeek: 5, startTime: '09:00', endTime: '15:00', duration: 30 }
    ],
    contactEmail: 'malaga@acceleratorschool.com',
    contactPhone: '+34 952 555 100',
    address: 'Calle Principal 123, 29001 Málaga, España'
  },
  'DC Metro': {
    name: 'DC Metro Campus',
    timezone: 'America/New_York',
    interviewSlots: [
      { dayOfWeek: 1, startTime: '09:00', endTime: '17:00', duration: 30 },
      { dayOfWeek: 2, startTime: '09:00', endTime: '17:00', duration: 30 },
      { dayOfWeek: 3, startTime: '09:00', endTime: '17:00', duration: 30 },
      { dayOfWeek: 4, startTime: '09:00', endTime: '17:00', duration: 30 },
      { dayOfWeek: 5, startTime: '09:00', endTime: '15:00', duration: 30 }
    ],
    contactEmail: 'dcmetro@acceleratorschool.com',
    contactPhone: '+1 (202) 555-0100',
    address: '789 Capitol St, Washington, DC 20001'
  },
  'Orange County': {
    name: 'Orange County Campus',
    timezone: 'America/Los_Angeles',
    interviewSlots: [
      { dayOfWeek: 1, startTime: '09:00', endTime: '17:00', duration: 30 },
      { dayOfWeek: 2, startTime: '09:00', endTime: '17:00', duration: 30 },
      { dayOfWeek: 3, startTime: '09:00', endTime: '17:00', duration: 30 },
      { dayOfWeek: 4, startTime: '09:00', endTime: '17:00', duration: 30 },
      { dayOfWeek: 5, startTime: '09:00', endTime: '15:00', duration: 30 }
    ],
    contactEmail: 'oc@acceleratorschool.com',
    contactPhone: '+1 (714) 555-0100',
    address: '321 Beach Blvd, Huntington Beach, CA 92648'
  }
};

const defaultAIRankingWeights: AIRankingWeights = {
  academicScore: 0.3,
  sportsExperience: 0.25,
  languageSkills: 0.15,
  extracurriculars: 0.1,
  recommendations: 0.1,
  interview: 0.1
};

// Default message templates
const defaultMessageTemplates: Record<string, MessageTemplate> = {
  'welcome': {
    id: 'welcome',
    name: 'Welcome Message',
    subject: 'Welcome to {{campus}} - Application Received',
    body: `Dear {{name}},

Thank you for your interest in our {{program}} program at {{campus}}. We have received your application and will begin the review process shortly.

Your application reference number is: {{application_id}}

Next steps:
{{next_step}}

If you have any questions, please don't hesitate to contact us.

Best regards,
The Admissions Team`,
    variables: ['name', 'campus', 'program', 'application_id', 'next_step'],
    type: 'email',
    isActive: true
  },
  'interview_scheduled': {
    id: 'interview_scheduled',
    name: 'Interview Scheduled',
    subject: 'Interview Scheduled - {{campus}}',
    body: `Dear {{name}},

Great news! We would like to schedule an interview with you for our {{program}} program at {{campus}}.

Interview Details:
- Date: {{interview_date}}
- Time: {{interview_time}}
- Duration: 30 minutes
- Meeting Link: {{interview_link}}

Please confirm your attendance by replying to this email. If you need to reschedule, please let us know at least 24 hours in advance.

We look forward to speaking with you!

Best regards,
The Admissions Team`,
    variables: ['name', 'campus', 'program', 'interview_date', 'interview_time', 'interview_link'],
    type: 'email',
    isActive: true
  },
  'documents_missing': {
    id: 'documents_missing',
    name: 'Missing Documents',
    subject: 'Action Required: Missing Documents - {{campus}}',
    body: `Dear {{name}},

We are reviewing your application for our {{program}} program at {{campus}}. However, we need the following documents to complete your application:

{{missing_documents}}

Please upload these documents through your applicant portal as soon as possible. Your application will remain on hold until all required documents are received.

If you have any questions about the required documents, please contact us.

Best regards,
The Admissions Team`,
    variables: ['name', 'campus', 'program', 'missing_documents'],
    type: 'email',
    isActive: true
  },
  'application_accepted': {
    id: 'application_accepted',
    name: 'Application Accepted',
    subject: 'Congratulations! Application Accepted - {{campus}}',
    body: `Dear {{name}},

Congratulations! We are pleased to inform you that your application for our {{program}} program at {{campus}} has been accepted.

Next steps:
{{next_step}}

We will be in touch soon with enrollment details and next steps.

Welcome to the Accelerator School family!

Best regards,
The Admissions Team`,
    variables: ['name', 'campus', 'program', 'next_step'],
    type: 'email',
    isActive: true
  },
  'application_rejected': {
    id: 'application_rejected',
    name: 'Application Decision',
    subject: 'Application Update - {{campus}}',
    body: `Dear {{name}},

Thank you for your interest in our {{program}} program at {{campus}}. After careful consideration, we regret to inform you that we are unable to offer you a place in this program at this time.

This decision was difficult as we received many qualified applications. We encourage you to consider applying for future intake periods.

If you have any questions, please don't hesitate to contact us.

Best regards,
The Admissions Team`,
    variables: ['name', 'campus', 'program'],
    type: 'email',
    isActive: true
  }
};

const useConfigStore = create<ConfigStore>()(
  persist(
    (set) => ({
      // State
      pipelineStates: defaultPipelineStates,
      stateTransitionRules: defaultStateTransitionRules,
      requiredDocuments: defaultRequiredDocuments,
      campusSettings: defaultCampusSettings,
      aiRankingWeights: defaultAIRankingWeights,
      messageTemplates: defaultMessageTemplates,

      // Actions
      updatePipelineStates: (states: PipelineState[]) => {
        set({ pipelineStates: states });
      },

      updateTransitionRules: (rules: Record<PipelineState, PipelineState[]>) => {
        set({ stateTransitionRules: rules });
      },

      updateRequiredDocuments: (requirements: Record<ProgramType, DocumentType[]>) => {
        set({ requiredDocuments: requirements });
      },

      updateCampusSettings: (campus: Campus, settings: CampusConfig) => {
        set((state) => ({
          campusSettings: {
            ...state.campusSettings,
            [campus]: settings
          }
        }));
      },

      updateAIWeights: (weights: AIRankingWeights) => {
        set({ aiRankingWeights: weights });
      },

      updateMessageTemplate: (key: string, template: MessageTemplate) => {
        set((state) => ({
          messageTemplates: {
            ...state.messageTemplates,
            [key]: template
          }
        }));
      }
    }),
    {
      name: 'accelerator-config-store',
      version: 1
    }
  )
);

// Helper hooks for specific functionality
export const useTemplates = () => {
  const { messageTemplates, updateMessageTemplate } = useConfigStore();
  
  const getTemplate = (key: string) => messageTemplates[key];
  
  const getAllTemplates = () => Object.values(messageTemplates);
  
  const getActiveTemplates = () => 
    Object.values(messageTemplates).filter(template => template.isActive);
  
  const createTemplate = (template: Omit<MessageTemplate, 'id'>) => {
    const id = `template_${Date.now()}`;
    const newTemplate: MessageTemplate = { ...template, id };
    updateMessageTemplate(id, newTemplate);
    return newTemplate;
  };
  
  const updateTemplate = (id: string, updates: Partial<MessageTemplate>) => {
    const existing = messageTemplates[id];
    if (existing) {
      updateMessageTemplate(id, { ...existing, ...updates });
    }
  };
  
  const deleteTemplate = (id: string) => {
    const { messageTemplates: templates } = useConfigStore.getState();
    const newTemplates = { ...templates };
    delete newTemplates[id];
    useConfigStore.setState({ messageTemplates: newTemplates });
  };
  
  const previewTemplate = (template: MessageTemplate, variables: Record<string, string>) => {
    let subject = template.subject;
    let body = template.body;
    
    // Replace variables in subject and body
    Object.entries(variables).forEach(([key, value]) => {
      const regex = new RegExp(`{{${key}}}`, 'g');
      subject = subject.replace(regex, value);
      body = body.replace(regex, value);
    });
    
    return { subject, body };
  };
  
  return {
    templates: messageTemplates,
    getTemplate,
    getAllTemplates,
    getActiveTemplates,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    previewTemplate
  };
};

export { useConfigStore };
export default useConfigStore;