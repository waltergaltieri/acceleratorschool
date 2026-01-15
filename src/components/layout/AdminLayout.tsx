import React, { useState } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { useUIStore } from '../../stores/uiStore';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

interface AdminLayoutProps {
  children: React.ReactNode;
}

interface NavItem {
  name: string;
  href: string;
  icon?: string;
  current?: boolean;
  permission?: string;
}

interface BreadcrumbItem {
  name: string;
  href?: string;
  current?: boolean;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, checkPermission, logout } = useAuthStore();
  const { sidebarCollapsed, toggleSidebar } = useUIStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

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

  // Generate breadcrumbs based on current path
  const getBreadcrumbs = (): BreadcrumbItem[] => {
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const breadcrumbs: BreadcrumbItem[] = [];

    // Always start with Admin
    breadcrumbs.push({
      name: 'Admin',
      href: '/admin',
      current: pathSegments.length === 1
    });

    // Add path-specific breadcrumbs
    if (pathSegments.length > 1) {
      const section = pathSegments[1];
      const sectionNames: Record<string, string> = {
        'applicants': 'Applicants',
        'pipeline': 'Pipeline',
        'calendar': 'Calendar',
        'templates': 'Templates',
        'ai-search': 'AI Search',
        'settings': 'Settings'
      };

      breadcrumbs.push({
        name: sectionNames[section] || section,
        href: `/admin/${section}`,
        current: pathSegments.length === 2
      });

      // Add detail breadcrumbs if applicable
      if (pathSegments.length > 2) {
        const detail = pathSegments[2];
        breadcrumbs.push({
          name: detail === 'new' ? 'New' : `#${detail}`,
          current: true
        });
      }
    }

    return breadcrumbs;
  };

  const navigation = getNavigation();
  const breadcrumbs = getBreadcrumbs();

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center space-x-2">
          <h1 className="text-lg font-bold text-gray-900">Admin</h1>
          {user?.role && (
            <Badge variant="info" className="text-xs">
              {user.role}
            </Badge>
          )}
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
            className="p-2 rounded-md text-gray-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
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

      {/* Sidebar - Desktop and Mobile */}
      <div className={`
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0
        ${sidebarCollapsed ? 'md:w-16' : 'md:w-64'}
        fixed md:relative
        inset-y-0 left-0
        w-64
        bg-white shadow-lg md:shadow-sm border-r border-gray-200
        transition-all duration-300
        flex flex-col
        z-50
      `}>
        {/* Sidebar Header - Desktop Only */}
        <div className="hidden md:flex items-center justify-between p-4 border-b border-gray-200">
          {!sidebarCollapsed && (
            <div className="flex items-center space-x-2">
              <Badge variant="info" className="text-xs">
                {user?.role}
              </Badge>
              {user?.campus && (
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

        {/* Mobile Sidebar Header */}
        <div className="md:hidden p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Menu</h2>
            <button
              onClick={closeMobileMenu}
              className="p-2 rounded-md text-gray-600 hover:bg-gray-100"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto custom-scrollbar">
          {navigation.map((item) => (
            <Link
              key={item.name}
              to={item.href}
              onClick={closeMobileMenu}
              className={`
                flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors touch-target
                ${item.current
                  ? 'bg-blue-100 text-blue-700 border border-blue-200'
                  : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
                }
              `}
              title={sidebarCollapsed ? item.name : undefined}
            >
              {item.icon && (
                <span className="text-lg mr-3 flex-shrink-0">
                  {item.icon}
                </span>
              )}
              {(!sidebarCollapsed || mobileMenuOpen) && (
                <span>{item.name}</span>
              )}
            </Link>
          ))}
        </nav>

        {/* User Info */}
        {(!sidebarCollapsed || mobileMenuOpen) && user && (
          <div className="p-4 border-t border-gray-200 space-y-3">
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

        {/* Collapsed User Avatar - Desktop Only */}
        {sidebarCollapsed && user && (
          <div className="hidden md:flex p-4 border-t border-gray-200 justify-center">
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

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Breadcrumbs - Desktop Only */}
        <div className="hidden md:block bg-white border-b border-gray-200 px-4 sm:px-6 py-3 sm:py-4">
          <nav className="flex" aria-label="Breadcrumb">
            <ol className="flex items-center space-x-2 flex-wrap">
              {breadcrumbs.map((item, index) => (
                <li key={item.name} className="flex items-center">
                  {index > 0 && (
                    <span className="text-gray-400 mx-2">/</span>
                  )}
                  {item.href && !item.current ? (
                    <Link
                      to={item.href}
                      className="text-sm font-medium text-gray-500 hover:text-gray-700"
                    >
                      {item.name}
                    </Link>
                  ) : (
                    <span className={`text-sm font-medium ${
                      item.current ? 'text-gray-900' : 'text-gray-500'
                    }`}>
                      {item.name}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        </div>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 overflow-auto custom-scrollbar">
          <div className="fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;