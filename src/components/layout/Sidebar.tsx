import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { useUIStore } from '../../stores/uiStore';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

interface SidebarProps {
  className?: string;
}

interface NavItem {
  name: string;
  href: string;
  icon?: string;
  current?: boolean;
  permission?: string;
  badge?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ className = '' }) => {
  const location = useLocation();
  const { user, checkPermission } = useAuthStore();
  const { sidebarCollapsed, toggleSidebar } = useUIStore();

  // Generate navigation items based on user permissions
  const getNavigation = (): NavItem[] => {
    const nav: NavItem[] = [
      {
        name: 'Overview',
        href: '/admin',
        icon: '📊',
        current: location.pathname === '/admin'
      }
    ];

    if (checkPermission('view_all_applicants')) {
      nav.push({
        name: 'Applicants',
        href: '/admin/applicants',
        icon: '👥',
        current: location.pathname.startsWith('/admin/applicants'),
        permission: 'view_all_applicants'
      });
    }

    if (checkPermission('manage_pipeline')) {
      nav.push({
        name: 'Pipeline',
        href: '/admin/pipeline',
        icon: '🔄',
        current: location.pathname === '/admin/pipeline',
        permission: 'manage_pipeline'
      });
    }

    if (checkPermission('schedule_interviews')) {
      nav.push({
        name: 'Calendar',
        href: '/admin/calendar',
        icon: '📅',
        current: location.pathname === '/admin/calendar',
        permission: 'schedule_interviews'
      });
    }

    if (checkPermission('send_messages')) {
      nav.push({
        name: 'Templates',
        href: '/admin/templates',
        icon: '📝',
        current: location.pathname === '/admin/templates',
        permission: 'send_messages'
      });
    }

    if (checkPermission('view_analytics')) {
      nav.push({
        name: 'AI Search',
        href: '/admin/ai-search',
        icon: '🔍',
        current: location.pathname === '/admin/ai-search',
        permission: 'view_analytics',
        badge: 'AI'
      });
    }

    if (checkPermission('manage_settings')) {
      nav.push({
        name: 'Settings',
        href: '/admin/settings',
        icon: '⚙️',
        current: location.pathname === '/admin/settings',
        permission: 'manage_settings'
      });
    }

    return nav;
  };

  const navigation = getNavigation();

  if (!user) {
    return null;
  }

  return (
    <div className={`
      ${sidebarCollapsed ? 'w-16' : 'w-64'} 
      bg-white shadow-sm border-r border-gray-200 transition-all duration-300
      flex flex-col ${className}
    `}>
      {/* Sidebar Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        {!sidebarCollapsed && (
          <div className="flex items-center space-x-2">
            <Badge variant="info" className="text-xs">
              {user.role}
            </Badge>
            {user.campus && (
              <Badge variant="default" className="text-xs">
                {user.campus}
              </Badge>
            )}
          </div>
        )}
        <Button
          variant="secondary"
          size="sm"
          onClick={toggleSidebar}
          className="p-1 h-8 w-8 flex items-center justify-center"
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {sidebarCollapsed ? (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          )}
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navigation.map((item) => (
          <Link
            key={item.name}
            to={item.href}
            className={`
              flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors
              ${item.current
                ? 'bg-blue-100 text-blue-700 border border-blue-200'
                : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
              }
            `}
            title={sidebarCollapsed ? item.name : undefined}
          >
            {/* Icon */}
            <span className="text-lg mr-3 flex-shrink-0">
              {item.icon || '📄'}
            </span>
            
            {/* Name and Badge */}
            {!sidebarCollapsed && (
              <div className="flex items-center justify-between w-full">
                <span>{item.name}</span>
                {item.badge && (
                  <Badge variant="info" className="text-xs ml-2">
                    {item.badge}
                  </Badge>
                )}
              </div>
            )}
          </Link>
        ))}
      </nav>

      {/* User Info */}
      {!sidebarCollapsed && user && (
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center flex-shrink-0">
              <span className="text-xs font-medium text-gray-700">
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
            </div>
          </div>
        </div>
      )}

      {/* Collapsed User Avatar */}
      {sidebarCollapsed && user && (
        <div className="p-4 border-t border-gray-200 flex justify-center">
          <div 
            className="h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center"
            title={`${user.firstName} ${user.lastName}`}
          >
            <span className="text-xs font-medium text-gray-700">
              {user.firstName.charAt(0)}{user.lastName.charAt(0)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sidebar;