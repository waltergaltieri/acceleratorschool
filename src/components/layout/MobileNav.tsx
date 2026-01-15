import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

interface NavItem {
  name: string;
  href: string;
  icon?: string;
  current?: boolean;
  permission?: string;
}

export const MobileNav: React.FC<MobileNavProps> = ({ 
  isOpen, 
  onClose, 
  className = '' 
}) => {
  const location = useLocation();
  const { user, checkPermission, logout } = useAuthStore();

  // Generate navigation items based on current portal and permissions
  const getNavigation = (): NavItem[] => {
    const path = location.pathname;
    
    if (path.startsWith('/admin')) {
      // Admin navigation
      const nav: NavItem[] = [
        {
          name: 'Overview',
          href: '/admin',
          icon: '📊',
          current: path === '/admin'
        }
      ];

      if (checkPermission('view_all_applicants')) {
        nav.push({
          name: 'Applicants',
          href: '/admin/applicants',
          icon: '👥',
          current: path.startsWith('/admin/applicants')
        });
      }

      if (checkPermission('manage_pipeline')) {
        nav.push({
          name: 'Pipeline',
          href: '/admin/pipeline',
          icon: '🔄',
          current: path === '/admin/pipeline'
        });
      }

      if (checkPermission('schedule_interviews')) {
        nav.push({
          name: 'Calendar',
          href: '/admin/calendar',
          icon: '📅',
          current: path === '/admin/calendar'
        });
      }

      if (checkPermission('send_messages')) {
        nav.push({
          name: 'Templates',
          href: '/admin/templates',
          icon: '📝',
          current: path === '/admin/templates'
        });
      }

      if (checkPermission('view_analytics')) {
        nav.push({
          name: 'AI Search',
          href: '/admin/ai-search',
          icon: '🔍',
          current: path === '/admin/ai-search'
        });
      }

      if (checkPermission('manage_settings')) {
        nav.push({
          name: 'Settings',
          href: '/admin/settings',
          icon: '⚙️',
          current: path === '/admin/settings'
        });
      }

      return nav;
    } else if (path.startsWith('/applicant')) {
      // Applicant navigation
      return [
        {
          name: 'Dashboard',
          href: '/applicant',
          icon: '🏠',
          current: path === '/applicant'
        },
        {
          name: 'Application',
          href: '/applicant/application',
          icon: '📝',
          current: path.startsWith('/applicant/application')
        },
        {
          name: 'Documents',
          href: '/applicant/documents',
          icon: '📄',
          current: path === '/applicant/documents'
        },
        {
          name: 'Interview',
          href: '/applicant/interview',
          icon: '🎥',
          current: path === '/applicant/interview'
        }
      ];
    }

    return [];
  };

  const navigation = getNavigation();

  const handleNavClick = () => {
    onClose();
  };

  const handleLogout = () => {
    logout();
    onClose();
  };

  if (!isOpen || !user) {
    return null;
  }

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
        onClick={onClose}
      />

      {/* Mobile Navigation Panel */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out md:hidden
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        ${className}
      `}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <h2 className="text-lg font-semibold text-gray-900">
              Menu
            </h2>
            <Badge variant="info" className="text-xs">
              {user.role}
            </Badge>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={onClose}
            className="p-1 h-8 w-8 flex items-center justify-center"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navigation.map((item) => (
            <Link
              key={item.name}
              to={item.href}
              onClick={handleNavClick}
              className={`
                flex items-center px-3 py-3 rounded-md text-sm font-medium transition-colors
                ${item.current
                  ? 'bg-blue-100 text-blue-700 border border-blue-200'
                  : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
                }
              `}
            >
              <span className="text-lg mr-3 flex-shrink-0">
                {item.icon || '📄'}
              </span>
              <span>{item.name}</span>
            </Link>
          ))}
        </nav>

        {/* User Info and Logout */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center space-x-3 mb-4">
            <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-medium text-gray-700">
                {user.firstName.charAt(0)}{user.lastName.charAt(0)}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium text-gray-900 truncate">
                {user.firstName} {user.lastName}
              </div>
              <div className="text-xs text-gray-500 truncate">
                {user.email}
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
            onClick={handleLogout}
            className="w-full"
          >
            Sign out
          </Button>
        </div>
      </div>
    </>
  );
};

export default MobileNav;