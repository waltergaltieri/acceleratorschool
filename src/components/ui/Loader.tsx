import React from 'react';
import { usePortal } from '../../stores/uiStore';

export interface LoaderProps {
  size?: 'sm' | 'md' | 'lg';
  color?: 'primary' | 'secondary' | 'white';
  className?: string;
}

export const Loader: React.FC<LoaderProps> = ({
  size = 'md',
  color = 'primary',
  className = ''
}) => {
  const { isApplicantPortal } = usePortal();

  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  };

  const getColorClasses = () => {
    const themeColor = isApplicantPortal ? 'violet' : 'blue';
    
    switch (color) {
      case 'primary':
        return `text-${themeColor}-600`;
      case 'secondary':
        return 'text-gray-600';
      case 'white':
        return 'text-white';
      default:
        return `text-${themeColor}-600`;
    }
  };

  const classes = `animate-spin ${sizeClasses[size]} ${getColorClasses()} ${className}`;

  return (
    <svg
      className={classes}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
};

export interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({ size = 'md', className = '' }) => (
  <Loader size={size} className={className} />
);

export interface LoadingOverlayProps {
  isLoading: boolean;
  children: React.ReactNode;
  message?: string;
  className?: string;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  isLoading,
  children,
  message = 'Cargando...',
  className = ''
}) => (
  <div className={`relative ${className}`}>
    {children}
    {isLoading && (
      <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-10">
        <div className="flex flex-col items-center">
          <Loader size="lg" />
          {message && (
            <p className="mt-2 text-sm text-gray-600">{message}</p>
          )}
        </div>
      </div>
    )}
  </div>
);

export interface SkeletonProps {
  className?: string;
  width?: string;
  height?: string;
  rounded?: boolean;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  className = '',
  width = 'w-full',
  height = 'h-4',
  rounded = true
}) => {
  const roundedClass = rounded ? 'rounded' : '';
  const classes = `animate-pulse bg-gray-200 ${width} ${height} ${roundedClass} ${className}`;

  return <div className={classes} />;
};

export interface SkeletonTextProps {
  lines?: number;
  className?: string;
}

export const SkeletonText: React.FC<SkeletonTextProps> = ({ 
  lines = 3, 
  className = '' 
}) => (
  <div className={`space-y-2 ${className}`}>
    {Array.from({ length: lines }).map((_, index) => (
      <Skeleton
        key={index}
        width={index === lines - 1 ? 'w-3/4' : 'w-full'}
        className="h-4"
      />
    ))}
  </div>
);

export interface SkeletonCardProps {
  className?: string;
}

export const SkeletonCard: React.FC<SkeletonCardProps> = ({ className = '' }) => (
  <div className={`bg-white p-4 rounded-lg border border-gray-200 ${className}`}>
    <div className="flex items-center space-x-4">
      <Skeleton width="w-12" height="h-12" />
      <div className="flex-1">
        <Skeleton width="w-1/2" className="h-4 mb-2" />
        <Skeleton width="w-3/4" className="h-3" />
      </div>
    </div>
    <div className="mt-4">
      <SkeletonText lines={2} />
    </div>
  </div>
);

export default Loader;