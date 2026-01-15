import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthStore, User, UserRole } from '../types';

// Mock users for authentication - we'll create them directly here for now
const generateMockUsers = (): User[] => [
  {
    id: 'user_admin_001',
    email: 'admin@accelerator.edu',
    firstName: 'Admin',
    lastName: 'User',
    role: 'Admin',
    campus: 'Raleigh',
    isActive: true,
    createdAt: new Date().toISOString(),
    lastLoginAt: new Date().toISOString()
  },
  {
    id: 'user_staff_001',
    email: 'staff@accelerator.edu',
    firstName: 'Staff',
    lastName: 'Member',
    role: 'Staff',
    campus: 'Houston',
    isActive: true,
    createdAt: new Date().toISOString(),
    lastLoginAt: new Date().toISOString()
  },
  {
    id: 'user_coord_001',
    email: 'coordinator@accelerator.edu',
    firstName: 'Coordinator',
    lastName: 'User',
    role: 'Coordinator',
    campus: 'Malaga',
    isActive: true,
    createdAt: new Date().toISOString(),
    lastLoginAt: new Date().toISOString()
  },
  {
    id: 'app_001', // Match the applicant ID
    email: 'john.doe@email.com',
    firstName: 'John',
    lastName: 'Doe',
    role: 'Applicant',
    isActive: true,
    createdAt: new Date().toISOString(),
    lastLoginAt: new Date().toISOString()
  }
];

// Mock users for authentication
const MOCK_USERS: User[] = [
  ...generateMockUsers()
];

// Role-based permissions mapping
const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  'Admin': [
    'view_all_applicants',
    'edit_applicants',
    'delete_applicants',
    'manage_users',
    'view_analytics',
    'manage_settings',
    'schedule_interviews',
    'approve_documents',
    'send_messages',
    'manage_pipeline',
    'export_data'
  ],
  'Coordinator': [
    'view_all_applicants',
    'edit_applicants',
    'view_analytics',
    'schedule_interviews',
    'approve_documents',
    'send_messages',
    'manage_pipeline'
  ],
  'Staff': [
    'view_applicants',
    'edit_applicants',
    'schedule_interviews',
    'approve_documents',
    'send_messages'
  ],
  'Applicant': [
    'view_own_application',
    'edit_own_application',
    'upload_documents',
    'schedule_own_interview',
    'view_messages'
  ]
};

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      isAuthenticated: false,
      isLoading: false,

      // Actions
      login: async (email: string, password: string) => {
        set({ isLoading: true });

        try {
          // Simulate API delay
          await new Promise(resolve => setTimeout(resolve, 800));

          // Find user by email (case insensitive)
          const user = MOCK_USERS.find(u => 
            u.email.toLowerCase() === email.toLowerCase() && u.isActive
          );

          if (!user) {
            throw new Error('Invalid email or password');
          }

          // For demo purposes, accept any password for existing users
          // In real app, this would verify against hashed password
          if (!password || password.length < 3) {
            throw new Error('Invalid email or password');
          }

          // Update user's last login time
          const updatedUser: User = {
            ...user,
            lastLoginAt: new Date().toISOString()
          };

          set({
            user: updatedUser,
            isAuthenticated: true,
            isLoading: false
          });

        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: () => {
        set({
          user: null,
          isAuthenticated: false,
          isLoading: false
        });
      },

      checkPermission: (permission: string) => {
        const { user } = get();
        
        if (!user || !user.isActive) {
          return false;
        }

        const userPermissions = ROLE_PERMISSIONS[user.role] || [];
        return userPermissions.includes(permission);
      },

      switchPortal: (role: UserRole) => {
        const { user } = get();
        
        if (!user) {
          return;
        }

        // Only allow switching to roles that the user has permission for
        // Admins can switch to any role, others can only switch to their own role or Applicant
        const canSwitch = 
          user.role === 'Admin' || 
          role === user.role || 
          role === 'Applicant';

        if (!canSwitch) {
          console.warn(`User ${user.email} cannot switch to role ${role}`);
          return;
        }

        // Create a temporary user object with the new role for portal switching
        // This doesn't change the actual user role, just the portal view
        const portalUser: User = {
          ...user,
          role: role
        };

        set({
          user: portalUser
        });
      }
    }),
    {
      name: 'accelerator-auth-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
);

// Helper hooks for common permission checks
export const usePermissions = () => {
  const checkPermission = useAuthStore(state => state.checkPermission);
  const user = useAuthStore(state => state.user);

  return {
    canViewAllApplicants: checkPermission('view_all_applicants'),
    canEditApplicants: checkPermission('edit_applicants'),
    canDeleteApplicants: checkPermission('delete_applicants'),
    canManageUsers: checkPermission('manage_users'),
    canViewAnalytics: checkPermission('view_analytics'),
    canManageSettings: checkPermission('manage_settings'),
    canScheduleInterviews: checkPermission('schedule_interviews'),
    canApproveDocuments: checkPermission('approve_documents'),
    canSendMessages: checkPermission('send_messages'),
    canManagePipeline: checkPermission('manage_pipeline'),
    canExportData: checkPermission('export_data'),
    canViewOwnApplication: checkPermission('view_own_application'),
    canEditOwnApplication: checkPermission('edit_own_application'),
    canUploadDocuments: checkPermission('upload_documents'),
    canScheduleOwnInterview: checkPermission('schedule_own_interview'),
    canViewMessages: checkPermission('view_messages'),
    isAdmin: user?.role === 'Admin',
    isStaff: user?.role === 'Staff' || user?.role === 'Coordinator' || user?.role === 'Admin',
    isApplicant: user?.role === 'Applicant',
    currentRole: user?.role
  };
};

// Helper function to get mock users for testing
export const getMockUsers = () => MOCK_USERS;

export default useAuthStore;