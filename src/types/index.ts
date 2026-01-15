// ===== ENUMS AND TYPES =====

export type UserRole = 'Applicant' | 'Staff' | 'Coordinator' | 'Admin';

export type Campus = 'Raleigh' | 'Houston' | 'Malaga' | 'DC Metro' | 'Orange County';

export type ProgramType = 'Soccer' | 'Academics' | 'Mixed';

export type PipelineState = 
  | 'Nuevo'
  | 'En revisión'
  | 'Docs incompletos'
  | 'Preseleccionado'
  | 'Entrevista agendada'
  | 'Evaluación final'
  | 'Aceptado'
  | 'Rechazado'
  | 'En espera';

export type DocumentType = 
  | 'Passport'
  | 'Birth Certificate'
  | 'Academic Transcript'
  | 'Medical Certificate'
  | 'Sports Certificate'
  | 'Recommendation Letter'
  | 'Financial Statement'
  | 'Other';

export type DocumentStatus = 'pendiente' | 'subido' | 'en revisión' | 'aprobado' | 'rechazado';

export type InterviewStatus = 'scheduled' | 'completed' | 'cancelled' | 'rescheduled';

export type MessageType = 'info' | 'warning' | 'success' | 'error';

export type HistoryEventType = 
  | 'application_created'
  | 'application_updated'
  | 'document_uploaded'
  | 'document_approved'
  | 'document_rejected'
  | 'interview_scheduled'
  | 'interview_completed'
  | 'interview_cancelled'
  | 'state_changed'
  | 'message_sent'
  | 'note_added';

export type SportLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Professional';

// ===== CORE DATA INTERFACES =====

export interface Applicant {
  id: string;
  
  // Personal Information
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string; // ISO date string
  nationality: string;
  passportNumber?: string;
  
  // Guardian Information (for minors)
  guardianName?: string;
  guardianEmail?: string;
  guardianPhone?: string;
  guardianRelationship?: string;
  
  // Program Selection
  campus: Campus;
  programType: ProgramType;
  preferredStartDate: string; // ISO date string
  
  // Academic Profile
  currentSchool?: string;
  currentGrade?: string;
  gpa?: number;
  academicAchievements?: string[];
  languageSkills?: string[];
  
  // Sports Profile
  primarySport?: string;
  sportLevel?: SportLevel;
  yearsPlaying?: number;
  achievements?: string[];
  currentTeam?: string;
  coachContact?: string;
  
  // Application Status
  pipelineState: PipelineState;
  applicationScore?: number;
  tags: string[];
  
  // Metadata
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
  submittedAt?: string; // ISO date string
  
  // Related Data IDs
  documentIds: string[];
  interviewIds: string[];
  messageIds: string[];
  historyEventIds: string[];
}

export interface Document {
  id: string;
  applicantId: string;
  type: DocumentType;
  name: string;
  status: DocumentStatus;
  uploadedAt?: string; // ISO date string
  reviewedAt?: string; // ISO date string
  reviewedBy?: string; // User ID
  rejectionReason?: string;
  note?: string; // Staff note for any status change
  fileUrl?: string; // Mock file URL
  fileSize?: number; // In bytes
  mimeType?: string;
  isRequired?: boolean; // Whether this document is required
}

export interface Interview {
  id: string;
  applicantId: string;
  scheduledAt: string; // ISO date string
  duration: number; // In minutes
  status: InterviewStatus;
  interviewerName?: string;
  interviewerId?: string;
  meetingLink?: string;
  notes?: string;
  outcome?: string;
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
}

export interface Message {
  id: string;
  applicantId: string;
  type: MessageType;
  title: string;
  content: string;
  isRead: boolean;
  sentBy: string; // User ID or system
  sentAt: string; // ISO date string
  expiresAt?: string; // ISO date string for temporary messages
}

export interface HistoryEvent {
  id: string;
  applicantId: string;
  type: HistoryEventType;
  title: string;
  description: string;
  performedBy: string; // User ID or 'system'
  performedAt: string; // ISO date string
  metadata?: Record<string, any>; // Additional event-specific data
}

// ===== USER AND AUTHENTICATION =====

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  campus?: Campus;
  isActive: boolean;
  createdAt: string; // ISO date string
  lastLoginAt?: string; // ISO date string
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// ===== STORE INTERFACES =====

export interface AuthStore extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  checkPermission: (permission: string) => boolean;
  switchPortal: (role: UserRole) => void;
}

export interface ApplicantStore {
  applicants: Applicant[];
  selectedApplicant: Applicant | null;
  isLoading: boolean;
  error: string | null;
  
  // CRUD Operations
  fetchApplicants: () => Promise<void>;
  getApplicant: (id: string) => Promise<Applicant | null>;
  updateApplicant: (id: string, updates: Partial<Applicant>) => Promise<void>;
  createApplicant: (applicant: Omit<Applicant, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>;
  deleteApplicant: (id: string) => Promise<void>;
  
  // Filtering and Search
  filterApplicants: (filters: ApplicantFilters) => Applicant[];
  searchApplicants: (query: string) => Applicant[];
  sortApplicants: (field: keyof Applicant, direction: 'asc' | 'desc') => void;
  
  // Bulk Operations
  bulkUpdateState: (applicantIds: string[], newState: PipelineState) => Promise<void>;
  bulkAddTags: (applicantIds: string[], tags: string[]) => Promise<void>;
  bulkRemoveTags: (applicantIds: string[], tags: string[]) => Promise<void>;
  
  // Selection
  setSelectedApplicant: (applicant: Applicant | null) => void;
  clearError: () => void;
}

export interface UIStore {
  // Modal States
  isModalOpen: boolean;
  modalType: string | null;
  modalData: any;
  
  // Toast Notifications
  toasts: Toast[];
  
  // Loading States
  loadingStates: Record<string, boolean>;
  
  // Portal Mode
  currentPortal: UserRole;
  
  // Form Progress (for wizard)
  formProgress: Record<string, any>;
  
  // Actions
  openModal: (type: string, data?: any) => void;
  closeModal: () => void;
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  setLoading: (key: string, isLoading: boolean) => void;
  setPortal: (portal: UserRole) => void;
  updateFormProgress: (step: string, data: any) => void;
  clearFormProgress: () => void;
}

export interface ConfigStore {
  // Pipeline Configuration
  pipelineStates: PipelineState[];
  stateTransitionRules: Record<PipelineState, PipelineState[]>;
  
  // Business Rules
  requiredDocuments: Record<ProgramType, DocumentType[]>;
  campusSettings: Record<Campus, CampusConfig>;
  
  // AI Configuration
  aiRankingWeights: AIRankingWeights;
  
  // Communication Templates
  messageTemplates: Record<string, MessageTemplate>;
  
  // Actions
  updatePipelineStates: (states: PipelineState[]) => void;
  updateTransitionRules: (rules: Record<PipelineState, PipelineState[]>) => void;
  updateRequiredDocuments: (requirements: Record<ProgramType, DocumentType[]>) => void;
  updateCampusSettings: (campus: Campus, settings: CampusConfig) => void;
  updateAIWeights: (weights: AIRankingWeights) => void;
  updateMessageTemplate: (key: string, template: MessageTemplate) => void;
}

// ===== SUPPORTING INTERFACES =====

export interface ApplicantFilters {
  campus?: Campus[];
  programType?: ProgramType[];
  pipelineState?: PipelineState[];
  tags?: string[];
  scoreRange?: [number, number];
  dateRange?: [string, string]; // ISO date strings
}

export interface Toast {
  id: string;
  type: MessageType;
  title: string;
  message: string;
  duration?: number; // In milliseconds
  createdAt: string; // ISO date string
}

export interface CampusConfig {
  name: string;
  timezone: string;
  interviewSlots: TimeSlot[];
  contactEmail: string;
  contactPhone: string;
  address: string;
}

export interface TimeSlot {
  dayOfWeek: number; // 0-6, Sunday = 0
  startTime: string; // HH:MM format
  endTime: string; // HH:MM format
  duration: number; // In minutes
}

export interface AIRankingWeights {
  academicScore: number;
  sportsExperience: number;
  languageSkills: number;
  extracurriculars: number;
  recommendations: number;
  interview: number;
}

export interface MessageTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  variables: string[]; // Available template variables
  type: 'email' | 'sms' | 'notification';
  isActive: boolean;
}

// ===== API INTERFACES =====

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  errors?: string[];
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ===== FORM INTERFACES =====

export interface ApplicationFormData {
  // Step 1: Personal Data
  personalInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    dateOfBirth: string;
    nationality: string;
    passportNumber?: string;
  };
  
  // Step 2: Guardian Contact
  guardianInfo: {
    guardianName?: string;
    guardianEmail?: string;
    guardianPhone?: string;
    guardianRelationship?: string;
  };
  
  // Step 3: Campus & Program
  programSelection: {
    campus: Campus;
    programType: ProgramType;
    preferredStartDate: string;
  };
  
  // Step 4: Academic Profile
  academicProfile: {
    currentSchool?: string;
    currentGrade?: string;
    gpa?: number;
    academicAchievements?: string[];
    languageSkills?: string[];
  };
  
  // Step 5: Sports Profile
  sportsProfile: {
    primarySport?: string;
    sportLevel?: SportLevel;
    yearsPlaying?: number;
    achievements?: string[];
    currentTeam?: string;
    coachContact?: string;
  };
  
  // Step 6: Documents
  documents: Record<DocumentType, {
    name: string;
    size: number;
    type: string;
    uploadedAt: string;
    status: 'uploaded' | 'pending' | 'approved' | 'rejected';
  } | null>;
  
  // Step 7: Motivation
  motivation: {
    whyProgram?: string;
    goals?: string;
    additionalInfo?: string;
  };
  
  // Step 8: Final Review (computed)
}

export interface FormValidationError {
  field: string;
  message: string;
}

export interface FormValidationResult {
  isValid: boolean;
  errors: FormValidationError[];
}

// ===== WIZARD INTERFACES =====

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