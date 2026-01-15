import React from 'react';
import type { PipelineState } from '../../types';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info' | 'pipeline';
  size?: 'sm' | 'md' | 'lg';
  pipelineState?: PipelineState;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'md',
  pipelineState,
  className = ''
}) => {
  const baseClasses = 'inline-flex items-center font-medium rounded-full';

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-0.5 text-sm',
    lg: 'px-3 py-1 text-sm'
  };

  const getPipelineStateStyles = (state: PipelineState) => {
    switch (state) {
      case 'Nuevo':
        return 'bg-blue-100 text-blue-800';
      case 'En revisión':
        return 'bg-yellow-100 text-yellow-800';
      case 'Docs incompletos':
        return 'bg-orange-100 text-orange-800';
      case 'Preseleccionado':
        return 'bg-purple-100 text-purple-800';
      case 'Entrevista agendada':
        return 'bg-indigo-100 text-indigo-800';
      case 'Evaluación final':
        return 'bg-pink-100 text-pink-800';
      case 'Aceptado':
        return 'bg-green-100 text-green-800';
      case 'Rechazado':
        return 'bg-red-100 text-red-800';
      case 'En espera':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getVariantStyles = (variant: string) => {
    switch (variant) {
      case 'success':
        return 'bg-green-100 text-green-800';
      case 'warning':
        return 'bg-yellow-100 text-yellow-800';
      case 'error':
        return 'bg-red-100 text-red-800';
      case 'info':
        return 'bg-blue-100 text-blue-800';
      case 'pipeline':
        return pipelineState ? getPipelineStateStyles(pipelineState) : 'bg-gray-100 text-gray-800';
      case 'default':
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const classes = `${baseClasses} ${sizeClasses[size]} ${getVariantStyles(variant)} ${className}`;

  return (
    <span className={classes}>
      {children}
    </span>
  );
};

// Convenience components for specific use cases
export const PipelineBadge: React.FC<{ state: PipelineState; size?: 'sm' | 'md' | 'lg' }> = ({ 
  state, 
  size = 'md' 
}) => (
  <Badge variant="pipeline" pipelineState={state} size={size}>
    {state}
  </Badge>
);

export const StatusBadge: React.FC<{ 
  status: 'active' | 'inactive' | 'pending' | 'approved' | 'rejected';
  size?: 'sm' | 'md' | 'lg';
}> = ({ status, size = 'md' }) => {
  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'active':
      case 'approved':
        return 'success';
      case 'pending':
        return 'warning';
      case 'rejected':
      case 'inactive':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return 'Activo';
      case 'inactive':
        return 'Inactivo';
      case 'pending':
        return 'Pendiente';
      case 'approved':
        return 'Aprobado';
      case 'rejected':
        return 'Rechazado';
      default:
        return status;
    }
  };

  return (
    <Badge variant={getStatusVariant(status)} size={size}>
      {getStatusText(status)}
    </Badge>
  );
};

export default Badge;