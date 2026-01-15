import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { useUIStore } from '../../stores/uiStore';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import type { UserRole } from '../../types';

interface AppLayoutProps {
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const { user, logout, switchPortal } = useAuthStore();
  const { currentPortal, setPortal } = useUIStore();

  const handlePortalSwitch = (role: UserRole) => {
    switchPortal(role);
    setPortal(role);
    
    // Navigate to appropriate portal home
    if (role === 'Applicant') {
      navigate('/applicant');
    } else {
      navigate('/admin');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getPortalColor = (role: UserRole) => {
    switch (role) {
      case 'Applicant':
        return 'bg-violet-600 hover:bg-violet-700';
      case 'Staff':
      case 'Coordinator':
      case 'Admin':
        return 'bg-blue-600 hover:bg-blue-700';
      default:
        return 'bg-gray-600 hover:bg-gray-700';
    }
  };

  const getAvailablePortals = (): UserRole[] => {
    if (!user) return [];
    
    // Admins can switch to any portal
    if (user.role === 'Admin') {
      return ['Admin', 'Staff', 'Coordinator', 'Applicant'];
    }
    
    // Other roles can switch to their own role or Applicant portal
    return [user.role, 'Applicant'];
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Accelerator School
          </h1>
          <p className="text-gray-600">Please log in to continue</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with Portal Switcher */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo and Title */}
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">
                Accelerator School
              </h1>
              <Badge 
                variant="info" 
                className="ml-3 text-xs"
              >
                Demo
              </Badge>
            </div>

            {/* Portal Switcher and User Menu */}
            <div className="flex items-center space-x-4">
              {/* Portal Switcher */}
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600 hidden sm:inline">
                  Portal:
                </span>
                <div className="flex space-x-1">
                  {getAvailablePortals().map((role) => (
                    <button
                      key={role}
                      onClick={() => handlePortalSwitch(role)}
                      className={`
                        px-3 py-1 rounded-md text-sm font-medium transition-colors
                        ${currentPortal === role 
                          ? `${getPortalColor(role)} text-white` 
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }
                      `}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>

              {/* User Menu */}
              <div className="flex items-center space-x-3">
                <div className="hidden sm:block text-right">
                  <div className="text-sm font-medium text-gray-900">
                    {user.firstName} {user.lastName}
                  </div>
                  <div className="text-xs text-gray-500">
                    {user.email}
                  </div>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleLogout}
                  className="text-sm"
                >
                  Logout
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>
    </div>
  );
};

export default AppLayout;