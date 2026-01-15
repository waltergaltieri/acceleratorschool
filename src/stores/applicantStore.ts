import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { 
  ApplicantStore, 
  Applicant, 
  ApplicantFilters, 
  PipelineState 
} from '../types';
import { mockApiService } from '../services';
import { eventLogger } from '../utils/eventLogger';
import { ErrorHandler } from '../utils/errorHandler';

interface ExtendedApplicantStore extends ApplicantStore {
  // Additional state for caching and UI
  lastFilters: ApplicantFilters | null;
  lastSearchQuery: string;
  sortField: keyof Applicant | null;
  sortDirection: 'asc' | 'desc';
}

export const useApplicantStore = create<ExtendedApplicantStore>()(
  persist(
    (set, get) => ({
      // Initial state
      applicants: [],
      selectedApplicant: null,
      isLoading: false,
      error: null,
      lastFilters: null,
      lastSearchQuery: '',
      sortField: null,
      sortDirection: 'asc',

      // CRUD Operations
      fetchApplicants: async () => {
        set({ isLoading: true, error: null });

        try {
          const response = await mockApiService.getApplicants();
          
          if (response.success) {
            set({ 
              applicants: response.data,
              isLoading: false 
            });
          } else {
            const appError = ErrorHandler.parseError(
              new Error(response.message || 'Failed to fetch applicants'),
              'fetchApplicants'
            );
            set({ 
              error: appError.userMessage,
              isLoading: false 
            });
          }
        } catch (error) {
          const appError = ErrorHandler.parseError(error, 'fetchApplicants');
          set({ 
            error: appError.userMessage,
            isLoading: false 
          });
        }
      },

      getApplicant: async (id: string) => {
        const { applicants } = get();
        
        // First check if we have it in memory
        const cachedApplicant = applicants.find(a => a.id === id);
        if (cachedApplicant) {
          return cachedApplicant;
        }

        // Otherwise fetch from API
        try {
          const response = await mockApiService.getApplicant(id);
          
          if (response.success && response.data) {
            // Update the applicants array with the fetched applicant
            set(state => ({
              applicants: state.applicants.some(a => a.id === id)
                ? state.applicants.map(a => a.id === id ? response.data! : a)
                : [...state.applicants, response.data!]
            }));
            
            return response.data;
          }
          
          return null;
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to fetch applicant' });
          return null;
        }
      },

      updateApplicant: async (id: string, updates: Partial<Applicant>) => {
        set({ isLoading: true, error: null });

        try {
          // Get the current applicant to track changes
          const { applicants } = get();
          const currentApplicant = applicants.find(a => a.id === id);
          
          const response = await mockApiService.updateApplicant(id, updates);
          
          if (response.success) {
            set(state => ({
              applicants: state.applicants.map(a => 
                a.id === id ? response.data : a
              ),
              selectedApplicant: state.selectedApplicant?.id === id 
                ? response.data 
                : state.selectedApplicant,
              isLoading: false
            }));

            // Log state change if pipeline state was updated
            if (currentApplicant && updates.pipelineState && updates.pipelineState !== currentApplicant.pipelineState) {
              await eventLogger.logStateChanged(
                id,
                currentApplicant.pipelineState,
                updates.pipelineState,
                'system'
              );
            }

            // Log score update if score was changed
            if (updates.applicationScore !== undefined && updates.applicationScore !== currentApplicant?.applicationScore) {
              await eventLogger.logScoreUpdated(
                id,
                currentApplicant?.applicationScore,
                updates.applicationScore,
                'system'
              );
            }

            // Log general update if other fields were changed
            const updatedFields = Object.keys(updates).filter(
              key => key !== 'pipelineState' && key !== 'applicationScore' && key !== 'updatedAt'
            );
            if (updatedFields.length > 0) {
              await eventLogger.logApplicationUpdated(id, updatedFields, 'system');
            }
          } else {
            const appError = ErrorHandler.parseError(
              new Error(response.message || 'Failed to update applicant'),
              'updateApplicant'
            );
            set({ 
              error: appError.userMessage,
              isLoading: false 
            });
          }
        } catch (error) {
          const appError = ErrorHandler.parseError(error, 'updateApplicant');
          set({ 
            error: appError.userMessage,
            isLoading: false 
          });
        }
      },

      createApplicant: async (applicantData: Omit<Applicant, 'id' | 'createdAt' | 'updatedAt'>) => {
        set({ isLoading: true, error: null });

        try {
          // Generate ID and timestamps
          const id = Math.random().toString(36).substring(2, 11);
          const now = new Date().toISOString();
          
          const newApplicant: Applicant = {
            ...applicantData,
            id,
            createdAt: now,
            updatedAt: now
          };

          // For now, just add to local state since we don't have a create API endpoint
          set(state => ({
            applicants: [...state.applicants, newApplicant],
            isLoading: false
          }));

          // Log application creation
          await eventLogger.logApplicationCreated(id, 'system');

          return id;
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Failed to create applicant',
            isLoading: false 
          });
          throw error;
        }
      },

      deleteApplicant: async (id: string) => {
        set({ isLoading: true, error: null });

        try {
          // For now, just remove from local state since we don't have a delete API endpoint
          set(state => ({
            applicants: state.applicants.filter(a => a.id !== id),
            selectedApplicant: state.selectedApplicant?.id === id ? null : state.selectedApplicant,
            isLoading: false
          }));
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Failed to delete applicant',
            isLoading: false 
          });
        }
      },

      // Filtering and Search
      filterApplicants: (filters: ApplicantFilters) => {
        const { applicants } = get();
        set({ lastFilters: filters });

        let filtered = [...applicants];

        if (filters.campus && filters.campus.length > 0) {
          filtered = filtered.filter(a => filters.campus!.includes(a.campus));
        }

        if (filters.programType && filters.programType.length > 0) {
          filtered = filtered.filter(a => filters.programType!.includes(a.programType));
        }

        if (filters.pipelineState && filters.pipelineState.length > 0) {
          filtered = filtered.filter(a => filters.pipelineState!.includes(a.pipelineState));
        }

        if (filters.tags && filters.tags.length > 0) {
          filtered = filtered.filter(a => 
            filters.tags!.some(tag => a.tags.includes(tag))
          );
        }

        if (filters.scoreRange) {
          const [min, max] = filters.scoreRange;
          filtered = filtered.filter(a => 
            a.applicationScore !== undefined && 
            a.applicationScore >= min && 
            a.applicationScore <= max
          );
        }

        if (filters.dateRange) {
          const [startDate, endDate] = filters.dateRange;
          filtered = filtered.filter(a => {
            const createdDate = new Date(a.createdAt);
            return createdDate >= new Date(startDate) && createdDate <= new Date(endDate);
          });
        }

        return filtered;
      },

      searchApplicants: (query: string) => {
        const { applicants } = get();
        set({ lastSearchQuery: query });

        if (!query.trim()) {
          return applicants;
        }

        const searchLower = query.toLowerCase();
        return applicants.filter(a => 
          a.firstName.toLowerCase().includes(searchLower) ||
          a.lastName.toLowerCase().includes(searchLower) ||
          a.email.toLowerCase().includes(searchLower) ||
          a.phone.includes(query) ||
          a.nationality.toLowerCase().includes(searchLower) ||
          a.campus.toLowerCase().includes(searchLower) ||
          a.programType.toLowerCase().includes(searchLower) ||
          a.pipelineState.toLowerCase().includes(searchLower) ||
          a.tags.some(tag => tag.toLowerCase().includes(searchLower)) ||
          (a.currentSchool && a.currentSchool.toLowerCase().includes(searchLower)) ||
          (a.primarySport && a.primarySport.toLowerCase().includes(searchLower))
        );
      },

      sortApplicants: (field: keyof Applicant, direction: 'asc' | 'desc') => {
        set(state => {
          const sorted = [...state.applicants].sort((a, b) => {
            const aValue = a[field];
            const bValue = b[field];

            // Handle undefined/null values
            if (aValue === undefined || aValue === null) return direction === 'asc' ? 1 : -1;
            if (bValue === undefined || bValue === null) return direction === 'asc' ? -1 : 1;

            // Handle different data types
            if (typeof aValue === 'string' && typeof bValue === 'string') {
              const comparison = aValue.localeCompare(bValue);
              return direction === 'asc' ? comparison : -comparison;
            }

            if (typeof aValue === 'number' && typeof bValue === 'number') {
              return direction === 'asc' ? aValue - bValue : bValue - aValue;
            }

            // Handle dates
            if (field.includes('At') || field.includes('Date')) {
              const aDate = new Date(aValue as string);
              const bDate = new Date(bValue as string);
              return direction === 'asc' 
                ? aDate.getTime() - bDate.getTime()
                : bDate.getTime() - aDate.getTime();
            }

            // Default string comparison
            const aStr = String(aValue);
            const bStr = String(bValue);
            const comparison = aStr.localeCompare(bStr);
            return direction === 'asc' ? comparison : -comparison;
          });

          return {
            applicants: sorted,
            sortField: field,
            sortDirection: direction
          };
        });
      },

      // Bulk Operations
      bulkUpdateState: async (applicantIds: string[], newState: PipelineState) => {
        set({ isLoading: true, error: null });

        try {
          // Update each applicant individually
          const updatePromises = applicantIds.map(id => 
            mockApiService.updateApplicant(id, { pipelineState: newState })
          );

          const responses = await Promise.all(updatePromises);
          
          // Check if all updates were successful
          const failedUpdates = responses.filter(r => !r.success);
          if (failedUpdates.length > 0) {
            throw new Error(`Failed to update ${failedUpdates.length} applicants`);
          }

          // Update local state
          set(state => ({
            applicants: state.applicants.map(a => 
              applicantIds.includes(a.id) 
                ? { ...a, pipelineState: newState, updatedAt: new Date().toISOString() }
                : a
            ),
            isLoading: false
          }));

          // Log bulk state change
          await eventLogger.logBulkStateChange(applicantIds, newState, 'system');

        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Failed to bulk update states',
            isLoading: false 
          });
        }
      },

      bulkAddTags: async (applicantIds: string[], tags: string[]) => {
        set({ isLoading: true, error: null });

        try {
          const updatePromises = applicantIds.map(async (id) => {
            const { applicants } = get();
            const applicant = applicants.find(a => a.id === id);
            if (!applicant) return null;

            const newTags = [...new Set([...applicant.tags, ...tags])];
            return mockApiService.updateApplicant(id, { tags: newTags });
          });

          const responses = await Promise.all(updatePromises);
          const validResponses = responses.filter(r => r !== null);
          
          const failedUpdates = validResponses.filter(r => !r!.success);
          if (failedUpdates.length > 0) {
            throw new Error(`Failed to update ${failedUpdates.length} applicants`);
          }

          // Update local state
          set(state => ({
            applicants: state.applicants.map(a => {
              if (applicantIds.includes(a.id)) {
                const newTags = [...new Set([...a.tags, ...tags])];
                return { ...a, tags: newTags, updatedAt: new Date().toISOString() };
              }
              return a;
            }),
            isLoading: false
          }));

          // Log tag additions for each applicant
          await Promise.all(
            applicantIds.map(id => eventLogger.logTagsAdded(id, tags, 'system'))
          );

        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Failed to bulk add tags',
            isLoading: false 
          });
        }
      },

      bulkRemoveTags: async (applicantIds: string[], tags: string[]) => {
        set({ isLoading: true, error: null });

        try {
          const updatePromises = applicantIds.map(async (id) => {
            const { applicants } = get();
            const applicant = applicants.find(a => a.id === id);
            if (!applicant) return null;

            const newTags = applicant.tags.filter(tag => !tags.includes(tag));
            return mockApiService.updateApplicant(id, { tags: newTags });
          });

          const responses = await Promise.all(updatePromises);
          const validResponses = responses.filter(r => r !== null);
          
          const failedUpdates = validResponses.filter(r => !r!.success);
          if (failedUpdates.length > 0) {
            throw new Error(`Failed to update ${failedUpdates.length} applicants`);
          }

          // Update local state
          set(state => ({
            applicants: state.applicants.map(a => {
              if (applicantIds.includes(a.id)) {
                const newTags = a.tags.filter(tag => !tags.includes(tag));
                return { ...a, tags: newTags, updatedAt: new Date().toISOString() };
              }
              return a;
            }),
            isLoading: false
          }));

          // Log tag removals for each applicant
          await Promise.all(
            applicantIds.map(id => eventLogger.logTagsRemoved(id, tags, 'system'))
          );

        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Failed to bulk remove tags',
            isLoading: false 
          });
        }
      },

      // Selection and UI
      setSelectedApplicant: (applicant: Applicant | null) => {
        set({ selectedApplicant: applicant });
      },

      clearError: () => {
        set({ error: null });
      },

      // Utility methods
      refreshApplicants: async () => {
        const { fetchApplicants } = get();
        await fetchApplicants();
      },

      getApplicantsByIds: (ids: string[]) => {
        const { applicants } = get();
        return applicants.filter(a => ids.includes(a.id));
      }
    }),
    {
      name: 'accelerator-applicant-storage',
      partialize: (state) => ({
        applicants: state.applicants,
        selectedApplicant: state.selectedApplicant,
        lastFilters: state.lastFilters,
        lastSearchQuery: state.lastSearchQuery,
        sortField: state.sortField,
        sortDirection: state.sortDirection
      })
    }
  )
);

// Helper hooks for common operations
export const useApplicantFilters = () => {
  const filterApplicants = useApplicantStore(state => state.filterApplicants);
  const searchApplicants = useApplicantStore(state => state.searchApplicants);
  const sortApplicants = useApplicantStore(state => state.sortApplicants);
  const lastFilters = useApplicantStore(state => state.lastFilters);
  const lastSearchQuery = useApplicantStore(state => state.lastSearchQuery);
  const sortField = useApplicantStore(state => state.sortField);
  const sortDirection = useApplicantStore(state => state.sortDirection);

  return {
    filterApplicants,
    searchApplicants,
    sortApplicants,
    lastFilters,
    lastSearchQuery,
    sortField,
    sortDirection
  };
};

export const useApplicantSelection = () => {
  const selectedApplicant = useApplicantStore(state => state.selectedApplicant);
  const setSelectedApplicant = useApplicantStore(state => state.setSelectedApplicant);

  return {
    selectedApplicant,
    setSelectedApplicant,
    clearSelection: () => setSelectedApplicant(null)
  };
};

export const useApplicantBulkOperations = () => {
  const bulkUpdateState = useApplicantStore(state => state.bulkUpdateState);
  const bulkAddTags = useApplicantStore(state => state.bulkAddTags);
  const bulkRemoveTags = useApplicantStore(state => state.bulkRemoveTags);

  return {
    bulkUpdateState,
    bulkAddTags,
    bulkRemoveTags
  };
};

export default useApplicantStore;