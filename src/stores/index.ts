// Export all Zustand stores and their helper hooks
export { 
  useAuthStore, 
  usePermissions, 
  getMockUsers 
} from './authStore';

export { 
  useApplicantStore,
  useApplicantFilters,
  useApplicantSelection,
  useApplicantBulkOperations
} from './applicantStore';

export { 
  useUIStore,
  useModal,
  useToasts,
  useLoading,
  usePortal,
  useFormProgress,
  useUISettings,
  createLoadingKey,
  LOADING_KEYS
} from './uiStore';

export {
  useConfigStore,
  useTemplates
} from './configStore';

// Re-export types for convenience
export type { AuthStore, ApplicantStore, UIStore, ConfigStore } from '../types';