import React from 'react';
import { Badge } from '../ui/Badge';
import type { ApplicantFilterValues } from './ApplicantFilters';

interface ActiveFiltersChipsProps {
  filters: ApplicantFilterValues;
  onRemoveFilter: (filterKey: keyof ApplicantFilterValues, value?: any) => void;
  onClearAll: () => void;
}

export const ActiveFiltersChips: React.FC<ActiveFiltersChipsProps> = ({
  filters,
  onRemoveFilter,
  onClearAll
}) => {
  const hasActiveFilters = 
    filters.pipelineStates.length > 0 ||
    filters.sports.length > 0 ||
    filters.ageRange.min !== null ||
    filters.ageRange.max !== null ||
    filters.gpaRange.min !== null ||
    filters.gpaRange.max !== null ||
    filters.dateRange.from !== '' ||
    filters.dateRange.to !== '' ||
    filters.name !== '' ||
    filters.email !== '';

  if (!hasActiveFilters) {
    return null;
  }

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
      <div className="flex flex-wrap gap-2 items-center">
        <span className="text-sm font-medium text-gray-700">Filtros activos:</span>
      
      {/* Pipeline States */}
      {filters.pipelineStates.map(state => (
        <button
          key={state}
          onClick={() => onRemoveFilter('pipelineStates', state)}
          className="inline-flex items-center"
        >
          <Badge variant="default" className="cursor-pointer hover:bg-gray-300 transition-colors">
            Estado: {state}
            <svg className="w-3 h-3 ml-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </Badge>
        </button>
      ))}

      {/* Sports */}
      {filters.sports.map(sport => (
        <button
          key={sport}
          onClick={() => onRemoveFilter('sports', sport)}
          className="inline-flex items-center"
        >
          <Badge variant="default" className="cursor-pointer hover:bg-gray-300 transition-colors">
            Deporte: {sport}
            <svg className="w-3 h-3 ml-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </Badge>
        </button>
      ))}

      {/* Age Range */}
      {(filters.ageRange.min !== null || filters.ageRange.max !== null) && (
        <button
          onClick={() => onRemoveFilter('ageRange')}
          className="inline-flex items-center"
        >
          <Badge variant="default" className="cursor-pointer hover:bg-gray-300 transition-colors">
            Edad: {filters.ageRange.min}-{filters.ageRange.max === 100 ? '+' : filters.ageRange.max}
            <svg className="w-3 h-3 ml-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </Badge>
        </button>
      )}

      {/* GPA Range */}
      {(filters.gpaRange.min !== null || filters.gpaRange.max !== null) && (
        <button
          onClick={() => onRemoveFilter('gpaRange')}
          className="inline-flex items-center"
        >
          <Badge variant="default" className="cursor-pointer hover:bg-gray-300 transition-colors">
            GPA: {filters.gpaRange.min}-{filters.gpaRange.max}
            <svg className="w-3 h-3 ml-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </Badge>
        </button>
      )}

      {/* Date Range */}
      {(filters.dateRange.from !== '' || filters.dateRange.to !== '') && (
        <button
          onClick={() => onRemoveFilter('dateRange')}
          className="inline-flex items-center"
        >
          <Badge variant="default" className="cursor-pointer hover:bg-gray-300 transition-colors">
            Fecha: {filters.dateRange.from || '...'} - {filters.dateRange.to || '...'}
            <svg className="w-3 h-3 ml-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </Badge>
        </button>
      )}

      {/* Name */}
      {filters.name !== '' && (
        <button
          onClick={() => onRemoveFilter('name')}
          className="inline-flex items-center"
        >
          <Badge variant="default" className="cursor-pointer hover:bg-gray-300 transition-colors">
            Nombre: "{filters.name}"
            <svg className="w-3 h-3 ml-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </Badge>
        </button>
      )}

      {/* Email */}
      {filters.email !== '' && (
        <button
          onClick={() => onRemoveFilter('email')}
          className="inline-flex items-center"
        >
          <Badge variant="default" className="cursor-pointer hover:bg-gray-300 transition-colors">
            Email: "{filters.email}"
            <svg className="w-3 h-3 ml-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </Badge>
        </button>
      )}

      {/* Clear All Button */}
      <button
        onClick={onClearAll}
        className="ml-auto inline-flex items-center px-3 py-1 text-sm font-medium text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-colors"
      >
        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
        Limpiar todo
      </button>
    </div>
    </div>
  );
};

export default ActiveFiltersChips;
