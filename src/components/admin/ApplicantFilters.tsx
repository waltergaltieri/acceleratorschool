import React, { useState, useEffect } from 'react';
import type { PipelineState } from '../../types';

export interface ApplicantFilterValues {
  pipelineStates: PipelineState[];
  sports: string[];
  ageRange: { min: number | null; max: number | null };
  gpaRange: { min: number | null; max: number | null };
  dateRange: { from: string; to: string };
  name: string;
  email: string;
}

interface ApplicantFiltersProps {
  filters: ApplicantFilterValues;
  onFiltersChange: (filters: ApplicantFilterValues) => void;
  availableSports: string[];
  onClearFilters: () => void;
}

export const ApplicantFilters: React.FC<ApplicantFiltersProps> = ({
  filters,
  onFiltersChange
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [localFilters, setLocalFilters] = useState(filters);

  // Debounce text inputs
  useEffect(() => {
    const timer = setTimeout(() => {
      onFiltersChange(localFilters);
    }, 300);

    return () => clearTimeout(timer);
  }, [localFilters.name, localFilters.email]);

  // Immediate update for other filters
  const updateFilter = (key: keyof ApplicantFilterValues, value: any) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
    
    // Immediate update for non-text filters
    if (key !== 'name' && key !== 'email') {
      onFiltersChange(newFilters);
    }
  };

  const gpaRanges = [
    { label: '<2.0', min: 0, max: 2.0 },
    { label: '2.0-2.5', min: 2.0, max: 2.5 },
    { label: '2.5-3.0', min: 2.5, max: 3.0 },
    { label: '3.0-3.5', min: 3.0, max: 3.5 },
    { label: '3.5+', min: 3.5, max: 4.0 }
  ];

  return (
    <div className="space-y-4">
      {/* Advanced Filters Toggle */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center space-x-2 text-sm font-medium text-blue-600 hover:text-blue-800"
        >
          <svg 
            className={`w-4 h-4 transition-transform ${showAdvanced ? 'rotate-180' : ''}`}
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
          <span>{showAdvanced ? 'Ocultar' : 'Más'} filtros</span>
        </button>
      </div>

      {/* Advanced Filters - Collapsible */}
      {showAdvanced && (
        <div className="pt-4 space-y-4 animate-fadeIn">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* GPA Range Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Promedio / GPA
              </label>
              <div className="space-y-2">
                {gpaRanges.map(range => (
                  <label key={range.label} className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                    <input
                      type="radio"
                      name="gpaRange"
                      checked={localFilters.gpaRange.min === range.min && localFilters.gpaRange.max === range.max}
                      onChange={() => updateFilter('gpaRange', { min: range.min, max: range.max })}
                      className="border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">{range.label}</span>
                  </label>
                ))}
                {(localFilters.gpaRange.min !== null || localFilters.gpaRange.max !== null) && (
                  <button
                    onClick={() => updateFilter('gpaRange', { min: null, max: null })}
                    className="text-xs text-blue-600 hover:text-blue-800 ml-6"
                  >
                    Limpiar GPA
                  </button>
                )}
              </div>
            </div>

            {/* Date Range Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rango de Fechas (Creación)
              </label>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Desde</label>
                  <input
                    type="date"
                    value={localFilters.dateRange.from}
                    onChange={(e) => updateFilter('dateRange', { ...localFilters.dateRange, from: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Hasta</label>
                  <input
                    type="date"
                    value={localFilters.dateRange.to}
                    onChange={(e) => updateFilter('dateRange', { ...localFilters.dateRange, to: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApplicantFilters;
