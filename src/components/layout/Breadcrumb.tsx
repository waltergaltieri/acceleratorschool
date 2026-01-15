import React from 'react';
import { Link } from 'react-router-dom';

export interface BreadcrumbItem {
  name: string;
  href?: string;
  current?: boolean;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ items, className = '' }) => {
  if (!items || items.length === 0) {
    return null;
  }

  return (
    <nav className={`flex ${className}`} aria-label="Breadcrumb">
      <ol className="flex items-center space-x-2">
        {items.map((item, index) => (
          <li key={item.name} className="flex items-center">
            {/* Separator */}
            {index > 0 && (
              <svg
                className="flex-shrink-0 h-4 w-4 text-gray-400 mx-2"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            )}
            
            {/* Breadcrumb Item */}
            {item.href && !item.current ? (
              <Link
                to={item.href}
                className="text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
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
  );
};

// Hook to generate breadcrumbs from pathname
export const useBreadcrumbs = (pathname: string, customItems?: BreadcrumbItem[]): BreadcrumbItem[] => {
  if (customItems) {
    return customItems;
  }

  const pathSegments = pathname.split('/').filter(Boolean);
  const breadcrumbs: BreadcrumbItem[] = [];

  // Handle different portal types
  if (pathSegments[0] === 'admin') {
    // Admin portal breadcrumbs
    breadcrumbs.push({
      name: 'Admin',
      href: '/admin',
      current: pathSegments.length === 1
    });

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
        let detailName = detail;
        
        // Handle special cases
        if (detail === 'new') {
          detailName = 'New';
        } else if (detail.startsWith('applicant_')) {
          detailName = `Applicant #${detail.replace('applicant_', '')}`;
        } else if (detail.length > 10) {
          // Truncate long IDs
          detailName = `#${detail.substring(0, 8)}...`;
        } else {
          detailName = `#${detail}`;
        }

        breadcrumbs.push({
          name: detailName,
          current: true
        });
      }
    }
  } else if (pathSegments[0] === 'applicant') {
    // Applicant portal breadcrumbs
    breadcrumbs.push({
      name: 'Dashboard',
      href: '/applicant',
      current: pathSegments.length === 1
    });

    if (pathSegments.length > 1) {
      const section = pathSegments[1];
      const sectionNames: Record<string, string> = {
        'application': 'Application',
        'documents': 'Documents',
        'interview': 'Interview'
      };

      breadcrumbs.push({
        name: sectionNames[section] || section,
        href: `/applicant/${section}`,
        current: pathSegments.length === 2
      });

      // Add step breadcrumbs for application wizard
      if (section === 'application' && pathSegments.length > 2) {
        const step = pathSegments[2];
        const stepNames: Record<string, string> = {
          'personal': 'Personal Info',
          'guardian': 'Guardian Contact',
          'program': 'Campus & Program',
          'academic': 'Academic Profile',
          'sports': 'Sports Profile',
          'documents': 'Documents',
          'motivation': 'Motivation',
          'review': 'Review'
        };

        breadcrumbs.push({
          name: stepNames[step] || `Step ${step}`,
          current: true
        });
      }
    }
  } else {
    // Default breadcrumbs
    breadcrumbs.push({
      name: 'Home',
      href: '/',
      current: pathSegments.length === 0
    });

    pathSegments.forEach((segment, index) => {
      const isLast = index === pathSegments.length - 1;
      const href = '/' + pathSegments.slice(0, index + 1).join('/');
      
      breadcrumbs.push({
        name: segment.charAt(0).toUpperCase() + segment.slice(1),
        href: isLast ? undefined : href,
        current: isLast
      });
    });
  }

  return breadcrumbs;
};

export default Breadcrumb;