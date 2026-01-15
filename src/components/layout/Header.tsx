import React, { useState } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { useUIStore } from '../../stores/uiStore';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import type { UserRole } from '../../types';

interface HeaderProps {
  showPortalSwitcher?: boolean;
  className?: string;
}

export const Header: React.FC<HeaderProps> = ({ 
  showPortalSwitcher = true, 
  className = '' 
}) => {
  const { user, logout, switchPortal } = useAuthStore();
  const { currentPortal, setPortal } = useUIStore();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handlePortalSwitch = (role: UserRole) => {
    switchPortal(role);
    setPortal(role);
  };

  const getPortalColor = (role: UserRole) => {
    switch (role) {
      case 'Applicant':
        return 'bg-violet-600 hover:bg-violet-700 text-white';
      case 'Staff':
      case 'Coordinator':
      case 'Admin':
        return 'bg-blue-600 hover:bg-blue-700 text-white';
      default:
        return 'bg-gray-600 hover:bg-gray-700 text-white';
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

  const handleLogout = () => {
    setIsUserMenuOpen(false);
    logout();
  };

  if (!user) {
    return null;
  }

  return (
    <header className={`bg-white shadow-sm border-b border-gray-200 ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Title */}
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <h1 className="text-xl font-bold text-gray-900">
                Accelerator School
              </h1>
            </div>
            <Badge 
              variant="info" 
              className="ml-3 text-xs hidden sm:inline-flex"
            >
              Demo
            </Badge>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Portal Switcher */}
            {showPortalSwitcher && (
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">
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
                          ? getPortalColor(role)
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }
                      `}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center space-x-3 text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <div className="text-right">
                  <div className="font-medium text-gray-900">
                    {user.firstName} {user.lastName}
                  </div>
                  <div className="text-xs text-gray-500">
                    {user.email}
                  </div>
                </div>
                <div className="h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center">
                  <span className="text-sm font-medium text-gray-700">
                    {user.firstName.charAt(0)}{user.lastName.charAt(0)}
                  </span>
                </div>
              </button>

              {/* User Dropdown Menu */}
              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200">
                  <div className="px-4 py-2 border-b border-gray-100">
                    <div className="text-sm font-medium text-gray-900">
                      {user.firstName} {user.lastName}
                    </div>
                    <div className="text-sm text-gray-500">
                      {user.role}
                    </div>
                    {user.campus && (
                      <div className="text-xs text-gray-400">
                        {user.campus}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
            >
              <span className="sr-only">Open main menu</span>
              {/* Hamburger icon */}
              <svg
                className="h-6 w-6"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d={isMobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-4">
            {/* Portal Switcher Mobile */}
            {showPortalSwitcher && (
              <div className="px-2 pb-4 border-b border-gray-200 mb-4">
                <div className="text-sm text-gray-600 mb-2">Portal:</div>
                <div className="flex flex-wrap gap-2">
                  {getAvailablePortals().map((role) => (
                    <button
                      key={role}
                      onClick={() => {
                        handlePortalSwitch(role);
                        setIsMobileMenuOpen(false);
                      }}
                      className={`
                        px-3 py-1 rounded-md text-sm font-medium transition-colors
                        ${currentPortal === role 
                          ? getPortalColor(role)
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }
                      `}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* User Info Mobile */}
            <div className="px-2">
              <div className="flex items-center space-x-3 mb-4">
                <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                  <span className="text-sm font-medium text-gray-700">
                    {user.firstName.charAt(0)}{user.lastName.charAt(0)}
                  </span>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-900">
                    {user.firstName} {user.lastName}
                  </div>
                  <div className="text-sm text-gray-500">
                    {user.role}
                  </div>
                  {user.campus && (
                    <div className="text-xs text-gray-400">
                      {user.campus}
                    </div>
                  )}
                </div>
              </div>
              <Button
                variant="secondary"
                onClick={() => {
                  handleLogout();
                  setIsMobileMenuOpen(false);
                }}
                className="w-full"
              >
                Sign out
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Click outside to close menus */}
      {(isUserMenuOpen || isMobileMenuOpen) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setIsUserMenuOpen(false);
            setIsMobileMenuOpen(false);
          }}
        />
      )}
    </header>
  );
};

export default Header;