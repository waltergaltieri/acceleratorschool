import React, { useState, useEffect, useRef } from 'react';
import { Input, Select } from './FormField';
import { Button } from './Button';
import { Badge } from './Badge';
import type { Campus, ProgramType, PipelineState } from '../../types';

export interface FilterOption {
  value: string;
  label: string;
  count?: number;
}

export interface SearchFilterProps {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  filters?: {
    campus?: Campus[];
    programType?: ProgramType[];
    pipelineState?: PipelineState[];
    tags?: string[];
    scoreRange?: [number, number];
    dateRange?: [string, string];
  };
  onFiltersChange?: (filters: any) => void;
  availableOptions?: {
    campuses?: FilterOption[];
    programTypes?: FilterOption[];
    pipelineStates?: FilterOption[];
    tags?: FilterOption[];
  };
  placeholder?: string;
  showAdvancedFilters?: boolean;
  className?: string;
}

export const SearchFilter: React.FC<SearchFilterProps> = ({
  searchValue = '',
  onSearchChange,
  filters = {},
  onFiltersChange,
  availableOptions = {},
  placeholder = 'Buscar aplicantes...',
  showAdvancedFilters = true,
  className = ''
}) => {
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const [localFilters, setLocalFilters] = useState(filters);
  const [searchInput, setSearchInput] = useState(searchValue);
  const searchRef = useRef<HTMLInputElement>(null);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      onSearchChange?.(searchInput);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput, onSearchChange]);

  // Update local filters when props change
  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const updateFilter = (key: string, value: any) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
    onFiltersChange?.(newFilters);
  };

  const addToArrayFilter = (key: string, value: string) => {
    const currentArray = (localFilters as any)[key] || [];
    if (!currentArray.includes(value)) {
      updateFilter(key, [...currentArray, value]);
    }
  };

  const removeFromArrayFilter = (key: string, value: string) => {
    const currentArray = (localFilters as any)[key] || [];
    updateFilter(key, currentArray.filter((item: string) => item !== value));
  };

  const clearAllFilters = () => {
    const clearedFilters = {};
    setLocalFilters(clearedFilters);
    onFiltersChange?.(clearedFilters);
  };

  const getActiveFilterCount = () => {
    return Object.values(localFilters).reduce((count, value) => {
      if (Array.isArray(value)) {
        return count + value.length;
      } else if (value !== undefined && value !== null && value !== '') {
        return count + 1;
      }
      return count;
    }, 0);
  };

  const activeFilterCount = getActiveFilterCount();

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Search bar */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg
            className="h-5 w-5 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
        <Input
          ref={searchRef}
          type="text"
          placeholder={placeholder}
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="pl-10 pr-4"
        />
        {searchInput && (
          <button
            onClick={() => setSearchInput('')}
            className="absolute inset-y-0 right-0 pr-3 flex items-center"
          >
            <svg
              className="h-5 w-5 text-gray-400 hover:text-gray-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>

      {/* Quick filters and advanced toggle */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {/* Active filter badges */}
          {localFilters.campus?.map((campus) => (
            <Badge
              key={`campus-${campus}`}
              variant="info"
              className="cursor-pointer"
            >
              {campus}
              <button
                onClick={() => removeFromArrayFilter('campus', campus)}
                className="ml-1 hover:text-red-600"
              >
                ×
              </button>
            </Badge>
          ))}
          
          {localFilters.programType?.map((program) => (
            <Badge
              key={`program-${program}`}
              variant="info"
              className="cursor-pointer"
            >
              {program}
              <button
                onClick={() => removeFromArrayFilter('programType', program)}
                className="ml-1 hover:text-red-600"
              >
                ×
              </button>
            </Badge>
          ))}

          {localFilters.pipelineState?.map((state) => (
            <Badge
              key={`state-${state}`}
              variant="pipeline"
              pipelineState={state}
              className="cursor-pointer"
            >
              {state}
              <button
                onClick={() => removeFromArrayFilter('pipelineState', state)}
                className="ml-1 hover:text-red-600"
              >
                ×
              </button>
            </Badge>
          ))}

          {activeFilterCount > 0 && (
            <Button
              variant="secondary"
              size="sm"
              onClick={clearAllFilters}
            >
              Limpiar filtros ({activeFilterCount})
            </Button>
          )}
        </div>

        {showAdvancedFilters && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsAdvancedOpen(!isAdvancedOpen)}
          >
            Filtros avanzados
            <svg
              className={`ml-2 h-4 w-4 transition-transform ${
                isAdvancedOpen ? 'rotate-180' : ''
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </Button>
        )}
      </div>

      {/* Advanced filters */}
      {isAdvancedOpen && (
        <div className="bg-gray-50 rounded-lg p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Campus filter */}
            {availableOptions.campuses && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Campus
                </label>
                <Select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) {
                      addToArrayFilter('campus', e.target.value);
                    }
                  }}
                  options={[
                    { value: '', label: 'Seleccionar campus...' },
                    ...availableOptions.campuses.map(option => ({
                      value: option.value,
                      label: `${option.label}${option.count ? ` (${option.count})` : ''}`
                    }))
                  ]}
                />
              </div>
            )}

            {/* Program Type filter */}
            {availableOptions.programTypes && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tipo de Programa
                </label>
                <Select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) {
                      addToArrayFilter('programType', e.target.value);
                    }
                  }}
                  options={[
                    { value: '', label: 'Seleccionar programa...' },
                    ...availableOptions.programTypes.map(option => ({
                      value: option.value,
                      label: `${option.label}${option.count ? ` (${option.count})` : ''}`
                    }))
                  ]}
                />
              </div>
            )}

            {/* Pipeline State filter */}
            {availableOptions.pipelineStates && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Estado
                </label>
                <Select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) {
                      addToArrayFilter('pipelineState', e.target.value);
                    }
                  }}
                  options={[
                    { value: '', label: 'Seleccionar estado...' },
                    ...availableOptions.pipelineStates.map(option => ({
                      value: option.value,
                      label: `${option.label}${option.count ? ` (${option.count})` : ''}`
                    }))
                  ]}
                />
              </div>
            )}

            {/* Score range */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Puntuación mínima
              </label>
              <Input
                type="number"
                min="0"
                max="100"
                placeholder="0-100"
                value={localFilters.scoreRange?.[0] || ''}
                onChange={(e) => {
                  const value = e.target.value ? parseInt(e.target.value) : undefined;
                  updateFilter('scoreRange', value ? [value, localFilters.scoreRange?.[1] || 100] : undefined);
                }}
              />
            </div>

            {/* Date range */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fecha desde
              </label>
              <Input
                type="date"
                value={localFilters.dateRange?.[0] || ''}
                onChange={(e) => {
                  const value = e.target.value;
                  updateFilter('dateRange', value ? [value, localFilters.dateRange?.[1] || ''] : undefined);
                }}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fecha hasta
              </label>
              <Input
                type="date"
                value={localFilters.dateRange?.[1] || ''}
                onChange={(e) => {
                  const value = e.target.value;
                  updateFilter('dateRange', value ? [localFilters.dateRange?.[0] || '', value] : undefined);
                }}
              />
            </div>
          </div>

          {/* Tags filter */}
          {availableOptions.tags && availableOptions.tags.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Etiquetas
              </label>
              <div className="flex flex-wrap gap-2">
                {availableOptions.tags.map((tag) => {
                  const isSelected = localFilters.tags?.includes(tag.value);
                  return (
                    <button
                      key={tag.value}
                      onClick={() => {
                        if (isSelected) {
                          removeFromArrayFilter('tags', tag.value);
                        } else {
                          addToArrayFilter('tags', tag.value);
                        }
                      }}
                      className={`
                        px-3 py-1 rounded-full text-sm font-medium transition-colors
                        ${isSelected
                          ? 'bg-blue-100 text-blue-800 border border-blue-300'
                          : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                        }
                      `}
                    >
                      {tag.label}
                      {tag.count && ` (${tag.count})`}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchFilter;