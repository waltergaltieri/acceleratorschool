import React, { useState } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

interface ApplicantLayoutProps {
  children: React.ReactNode;
}

interface NavItem {
  name: string;
  href: string;
  icon: string;
  current?: boolean;
}

export const ApplicantLayout: React.FC<ApplicantLayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navigation: NavItem[] = [
    {
      name: 'Dashboard',
      href: '/applicant',
      icon: '🏠',
      current: location.pathname === '/applicant'
    },
    {
      name: 'Application',
      href: '/applicant/application',
      icon: '📝',
      current: location.pathname.startsWith('/applicant/application')
    },
    {
      name: 'Documents',
      href: '/applicant/documents',
      icon: '📄',
      current: location.pathname === '/applicant/documents'
    },
    {
      name: 'Interview',
      href: '/applicant/interview',
      icon: '📅',
      current: location.pathname === '/applicant/interview'
    }
  ];

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 to-purple-50">
      {/* Mobile Header */}
      <div className="md:hidden bg-white border-b border-violet-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow-sm">
        <div className="flex items-center space-x-2">
          <h1 className="text-lg font-bold text-violet-900">Applicant Portal</h1>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleLogout}
            className="text-xs"
          >
            Logout
          </Button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-md text-violet-600 hover:bg-violet-100 focus:outline-none focus:ring-2 focus:ring-violet-500"
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={closeMobileMenu}
        />
      )}

      {/* Mobile Navigation Menu */}
      <div className={`
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        md:hidden
        fixed inset-y-0 left-0 w-64
        bg-white shadow-lg border-r border-violet-200
        transition-transform duration-300
        z-50
        flex flex-col
      `}>
        {/* Mobile Menu Header */}
        <div className="p-4 border-b border-violet-200 bg-violet-50">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-violet-900">Menu</h2>
            <button
              onClick={closeMobileMenu}
              className="p-2 rounded-md text-violet-600 hover:bg-violet-100"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Links */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navigation.map((item) => (
            <Link
              key={item.name}
              to={item.href}
              onClick={closeMobileMenu}
              className={`
                flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-colors touch-target
                ${item.current
                  ? 'bg-violet-100 text-violet-900 border border-violet-200'
                  : 'text-gray-700 hover:text-violet-900 hover:bg-violet-50'
                }
              `}
            >
              <span className="text-xl mr-3">{item.icon}</span>
              <span>{item.name}</span>
            </Link>
          ))}
        </nav>

        {/* Mobile User Info */}
        {user && (
          <div className="p-4 border-t border-violet-200 bg-violet-50 space-y-3">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 rounded-full bg-violet-200 flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-medium text-violet-900">
                  {user.firstName.charAt(0)}{user.lastName.charAt(0)}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium text-gray-900 truncate">
                  {user.firstName} {user.lastName}
                </div>
                <div className="text-xs text-gray-600 truncate">
                  {user.email}
                </div>
              </div>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleLogout}
              className="w-full text-xs"
            >
              Logout
            </Button>
          </div>
        )}
      </div>

      {/* Desktop Navigation */}
      <div className="hidden md:block bg-white border-b border-violet-200 shadow-sm sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo and Title */}
            <div className="flex items-center space-x-3">
              <h1 className="text-xl font-bold text-violet-900">Applicant Portal</h1>
              <Badge variant="info" className="text-xs">
                Demo
              </Badge>
            </div>

            {/* Desktop Navigation */}
            <nav className="flex space-x-1">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`
                    flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors
                    ${item.current
                      ? 'bg-violet-100 text-violet-900 border border-violet-200'
                      : 'text-gray-700 hover:text-violet-900 hover:bg-violet-50'
                    }
                  `}
                >
                  <span className="text-lg mr-2">{item.icon}</span>
                  <span>{item.name}</span>
                </Link>
              ))}
            </nav>

            {/* User Info */}
            {user && (
              <div className="flex items-center space-x-3">
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-900">
                    {user.firstName} {user.lastName}
                  </div>
                  <div className="text-xs text-gray-600">
                    {user.email}
                  </div>
                </div>
                <div className="h-8 w-8 rounded-full bg-violet-200 flex items-center justify-center">
                  <span className="text-xs font-medium text-violet-900">
                    {user.firstName.charAt(0)}{user.lastName.charAt(0)}
                  </span>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleLogout}
                  className="text-xs"
                >
                  Logout
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="fade-in">
          {children}
        </div>
      </main>
    </div>
  );
};

export default ApplicantLayout;
