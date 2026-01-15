import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UIStore, Toast, UserRole } from '../types';

interface ExtendedUIStore extends UIStore {
  // Additional UI state
  sidebarCollapsed: boolean;
  theme: 'light' | 'dark';
  notifications: {
    enabled: boolean;
    sound: boolean;
  };
  // Additional methods
  clearAllToasts: () => void;
  clearAllLoading: () => void;
  getFormProgress: (step: string) => any;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  updateNotificationSettings: (settings: { enabled?: boolean; sound?: boolean }) => void;
}

// Toast duration constants
const TOAST_DURATIONS = {
  success: 4000,
  info: 5000,
  warning: 6000,
  error: 8000
};

export const useUIStore = create<ExtendedUIStore>()(
  persist(
    (set, get) => ({
      // Initial state
      isModalOpen: false,
      modalType: null,
      modalData: null,
      toasts: [],
      loadingStates: {},
      currentPortal: 'Applicant',
      formProgress: {},
      sidebarCollapsed: false,
      theme: 'light',
      notifications: {
        enabled: true,
        sound: false
      },

      // Modal Actions
      openModal: (type: string, data?: any) => {
        set({
          isModalOpen: true,
          modalType: type,
          modalData: data || null
        });
      },

      closeModal: () => {
        set({
          isModalOpen: false,
          modalType: null,
          modalData: null
        });
      },

      // Toast Actions
      addToast: (toastData: Omit<Toast, 'id'>) => {
        const id = Math.random().toString(36).substring(2, 11);
        const duration = toastData.duration || TOAST_DURATIONS[toastData.type];
        
        const toast: Toast = {
          ...toastData,
          id,
          duration,
          createdAt: new Date().toISOString()
        };

        set(state => ({
          toasts: [...state.toasts, toast]
        }));

        // Auto-remove toast after duration
        if (duration > 0) {
          setTimeout(() => {
            get().removeToast(id);
          }, duration);
        }
      },

      removeToast: (id: string) => {
        set(state => ({
          toasts: state.toasts.filter(toast => toast.id !== id)
        }));
      },

      clearAllToasts: () => {
        set({ toasts: [] });
      },

      // Loading Actions
      setLoading: (key: string, isLoading: boolean) => {
        set(state => ({
          loadingStates: {
            ...state.loadingStates,
            [key]: isLoading
          }
        }));
      },

      clearAllLoading: () => {
        set({ loadingStates: {} });
      },

      // Portal Actions
      setPortal: (portal: UserRole) => {
        set({ currentPortal: portal });
      },

      // Form Progress Actions
      updateFormProgress: (step: string, data: any) => {
        set(state => ({
          formProgress: {
            ...state.formProgress,
            [step]: {
              ...state.formProgress[step],
              ...data,
              updatedAt: new Date().toISOString()
            }
          }
        }));
      },

      clearFormProgress: () => {
        set({ formProgress: {} });
      },

      getFormProgress: (step: string) => {
        const { formProgress } = get();
        return formProgress[step] || null;
      },

      // UI Actions
      toggleSidebar: () => {
        set(state => ({
          sidebarCollapsed: !state.sidebarCollapsed
        }));
      },

      setSidebarCollapsed: (collapsed: boolean) => {
        set({ sidebarCollapsed: collapsed });
      },

      setTheme: (theme: 'light' | 'dark') => {
        set({ theme });
      },

      updateNotificationSettings: (settings: { enabled?: boolean; sound?: boolean }) => {
        set(state => ({
          notifications: {
            ...state.notifications,
            ...settings
          }
        }));
      }
    }),
    {
      name: 'accelerator-ui-storage',
      partialize: (state) => ({
        currentPortal: state.currentPortal,
        formProgress: state.formProgress,
        sidebarCollapsed: state.sidebarCollapsed,
        theme: state.theme,
        notifications: state.notifications
      })
    }
  )
);

// Helper hooks for specific UI functionality
export const useModal = () => {
  const isModalOpen = useUIStore(state => state.isModalOpen);
  const modalType = useUIStore(state => state.modalType);
  const modalData = useUIStore(state => state.modalData);
  const openModal = useUIStore(state => state.openModal);
  const closeModal = useUIStore(state => state.closeModal);

  return {
    isModalOpen,
    modalType,
    modalData,
    openModal,
    closeModal
  };
};

export const useToasts = () => {
  const toasts = useUIStore(state => state.toasts);
  const addToast = useUIStore(state => state.addToast);
  const removeToast = useUIStore(state => state.removeToast);
  const clearAllToasts = useUIStore(state => state.clearAllToasts);

  // Convenience methods for different toast types
  const showSuccess = (title: string, message: string, duration?: number) => {
    addToast({ type: 'success', title, message, duration, createdAt: new Date().toISOString() });
  };

  const showError = (title: string, message: string, duration?: number) => {
    addToast({ type: 'error', title, message, duration, createdAt: new Date().toISOString() });
  };

  const showWarning = (title: string, message: string, duration?: number) => {
    addToast({ type: 'warning', title, message, duration, createdAt: new Date().toISOString() });
  };

  const showInfo = (title: string, message: string, duration?: number) => {
    addToast({ type: 'info', title, message, duration, createdAt: new Date().toISOString() });
  };

  return {
    toasts,
    addToast,
    removeToast,
    clearAllToasts,
    showSuccess,
    showError,
    showWarning,
    showInfo
  };
};

export const useLoading = () => {
  const loadingStates = useUIStore(state => state.loadingStates);
  const setLoading = useUIStore(state => state.setLoading);
  const clearAllLoading = useUIStore(state => state.clearAllLoading);

  const isLoading = (key: string) => loadingStates[key] || false;
  const isAnyLoading = Object.values(loadingStates).some(loading => loading);

  return {
    loadingStates,
    setLoading,
    clearAllLoading,
    isLoading,
    isAnyLoading
  };
};

export const usePortal = () => {
  const currentPortal = useUIStore(state => state.currentPortal);
  const setPortal = useUIStore(state => state.setPortal);

  const isApplicantPortal = currentPortal === 'Applicant';
  const isStaffPortal = ['Staff', 'Coordinator', 'Admin'].includes(currentPortal);
  const isAdminPortal = currentPortal === 'Admin';

  return {
    currentPortal,
    setPortal,
    isApplicantPortal,
    isStaffPortal,
    isAdminPortal
  };
};

export const useFormProgress = () => {
  const formProgress = useUIStore(state => state.formProgress);
  const updateFormProgress = useUIStore(state => state.updateFormProgress);
  const clearFormProgress = useUIStore(state => state.clearFormProgress);
  const getFormProgress = useUIStore(state => state.getFormProgress);

  // Helper to calculate completion percentage
  const getCompletionPercentage = (totalSteps: number) => {
    const completedSteps = Object.keys(formProgress).length;
    return Math.round((completedSteps / totalSteps) * 100);
  };

  // Helper to check if a step is completed
  const isStepCompleted = (step: string) => {
    return formProgress[step] !== undefined;
  };

  // Helper to get all completed steps
  const getCompletedSteps = () => {
    return Object.keys(formProgress);
  };

  return {
    formProgress,
    updateFormProgress,
    clearFormProgress,
    getFormProgress,
    getCompletionPercentage,
    isStepCompleted,
    getCompletedSteps
  };
};

export const useUISettings = () => {
  const sidebarCollapsed = useUIStore(state => state.sidebarCollapsed);
  const theme = useUIStore(state => state.theme);
  const notifications = useUIStore(state => state.notifications);
  const toggleSidebar = useUIStore(state => state.toggleSidebar);
  const setSidebarCollapsed = useUIStore(state => state.setSidebarCollapsed);
  const setTheme = useUIStore(state => state.setTheme);
  const updateNotificationSettings = useUIStore(state => state.updateNotificationSettings);

  return {
    sidebarCollapsed,
    theme,
    notifications,
    toggleSidebar,
    setSidebarCollapsed,
    setTheme,
    updateNotificationSettings,
    isDarkMode: theme === 'dark'
  };
};

// Utility function to create standardized loading keys
export const createLoadingKey = (operation: string, id?: string) => {
  return id ? `${operation}_${id}` : operation;
};

// Common loading keys for consistency
export const LOADING_KEYS = {
  FETCH_APPLICANTS: 'fetch_applicants',
  UPDATE_APPLICANT: 'update_applicant',
  CREATE_APPLICANT: 'create_applicant',
  DELETE_APPLICANT: 'delete_applicant',
  BULK_UPDATE: 'bulk_update',
  SEND_MESSAGE: 'send_message',
  SCHEDULE_INTERVIEW: 'schedule_interview',
  UPLOAD_DOCUMENT: 'upload_document',
  LOGIN: 'login',
  LOGOUT: 'logout'
} as const;

export default useUIStore;