import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Loader } from '../../components/ui/Loader';
import { Modal } from '../../components/ui/Modal';
import { ApplicantTable } from '../../components/admin/ApplicantTable';
import { useApplicantStore, useApplicantBulkOperations } from '../../stores/applicantStore';
import { useUIStore } from '../../stores/uiStore';
import { aiSearchService, type AISearchResult, type CandidateRanking } from '../../services/aiSearchService';
import type { Applicant, PipelineState } from '../../types';

interface ApplicantFilterValues {
  pipelineStates: PipelineState[];
  sports: string[];
  ageRange: { min: number | null; max: number | null };
  gpaRange: { min: number | null; max: number | null };
  dateRange: { from: string; to: string };
  name: string;
  email: string;
}

const ApplicantTablePage: React.FC = () => {
  const { applicants, isLoading, fetchApplicants } = useApplicantStore();
  const { bulkUpdateState, bulkAddTags } = useApplicantBulkOperations();
  const { addToast } = useUIStore();

  // Filter state
  const [filters, setFilters] = useState<ApplicantFilterValues>({
    pipelineStates: [],
    sports: [],
    ageRange: { min: null, max: null },
    gpaRange: { min: null, max: null },
    dateRange: { from: '', to: '' },
    name: '',
    email: ''
  });

  // Selection and bulk actions
  const [selectedApplicants, setSelectedApplicants] = useState<string[]>([]);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [bulkActionType, setBulkActionType] = useState<'state' | 'tags' | null>(null);
  const [bulkActionValue, setBulkActionValue] = useState('');

  // AI Search state
  const [aiSearchQuery, setAiSearchQuery] = useState('');
  const [aiSearchResult, setAiSearchResult] = useState<AISearchResult | null>(null);
  const [isAiSearching, setIsAiSearching] = useState(false);
  const [showAiResults, setShowAiResults] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<CandidateRanking | null>(null);
  const [showAiAnalysis, setShowAiAnalysis] = useState(false);
  const [showAiSearch, setShowAiSearch] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Sorting state
  const [sortField, setSortField] = useState<keyof Applicant>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Load applicants on mount
  useEffect(() => {
    if (applicants.length === 0) {
      fetchApplicants();
    }
  }, [applicants.length, fetchApplicants]);

  // Calculate age from dateOfBirth
  const calculateAge = (dateOfBirth: string): number => {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  // Apply filters to applicants
  const filteredApplicants = useMemo(() => {
    let filtered = [...applicants];

    // Pipeline State filter
    if (filters.pipelineStates.length > 0) {
      filtered = filtered.filter(a => filters.pipelineStates.includes(a.pipelineState));
    }

    // Sport filter
    if (filters.sports.length > 0) {
      filtered = filtered.filter(a => 
        a.primarySport && filters.sports.includes(a.primarySport)
      );
    }

    // Age range filter
    if (filters.ageRange.min !== null || filters.ageRange.max !== null) {
      filtered = filtered.filter(a => {
        const age = calculateAge(a.dateOfBirth);
        const minAge = filters.ageRange.min ?? 0;
        const maxAge = filters.ageRange.max ?? 200;
        return age >= minAge && age <= maxAge;
      });
    }

    // GPA range filter
    if (filters.gpaRange.min !== null || filters.gpaRange.max !== null) {
      filtered = filtered.filter(a => {
        if (!a.gpa) return false;
        const minGpa = filters.gpaRange.min ?? 0;
        const maxGpa = filters.gpaRange.max ?? 4.0;
        return a.gpa >= minGpa && a.gpa <= maxGpa;
      });
    }

    // Date range filter
    if (filters.dateRange.from !== '' || filters.dateRange.to !== '') {
      filtered = filtered.filter(a => {
        const createdDate = new Date(a.createdAt);
        const fromDate = filters.dateRange.from ? new Date(filters.dateRange.from) : new Date('1900-01-01');
        const toDate = filters.dateRange.to ? new Date(filters.dateRange.to) : new Date('2100-12-31');
        return createdDate >= fromDate && createdDate <= toDate;
      });
    }

    // Name filter
    if (filters.name !== '') {
      const searchName = filters.name.toLowerCase();
      filtered = filtered.filter(a => 
        a.firstName.toLowerCase().includes(searchName) ||
        a.lastName.toLowerCase().includes(searchName) ||
        `${a.firstName} ${a.lastName}`.toLowerCase().includes(searchName)
      );
    }

    // Email filter
    if (filters.email !== '') {
      const searchEmail = filters.email.toLowerCase();
      filtered = filtered.filter(a => 
        a.email.toLowerCase().includes(searchEmail)
      );
    }

    return filtered;
  }, [applicants, filters]);

  // Sort applicants
  const sortedApplicants = useMemo(() => {
    const sorted = [...filteredApplicants];
    
    sorted.sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];

      // Handle null/undefined values
      if (aValue === null || aValue === undefined) return 1;
      if (bValue === null || bValue === undefined) return -1;

      // Convert to comparable values
      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = (bValue as string).toLowerCase();
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return sorted;
  }, [filteredApplicants, sortField, sortDirection]);

  // Final displayed applicants (AI results or filtered/sorted)
  const displayedApplicants = useMemo(() => {
    if (showAiResults && aiSearchResult) {
      return aiSearchResult.results.map(r => r.applicant);
    }
    return sortedApplicants;
  }, [showAiResults, aiSearchResult, sortedApplicants]);

  // Get available sports for filter
  const availableSports = useMemo(() => {
    const sports = new Set<string>();
    applicants.forEach(a => {
      if (a.primarySport) sports.add(a.primarySport);
    });
    return Array.from(sports).sort();
  }, [applicants]);

  // Handle AI Search
  const handleAiSearch = useCallback(async () => {
    if (!aiSearchQuery.trim() || applicants.length === 0) return;

    setIsAiSearching(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const result = aiSearchService.searchCandidates(aiSearchQuery, applicants);
    setAiSearchResult(result);
    setShowAiResults(true);
    setIsAiSearching(false);
  }, [aiSearchQuery, applicants]);

  const handleSampleQuery = useCallback((query: string) => {
    setAiSearchQuery(query);
  }, []);

  const handleBackToFullList = useCallback(() => {
    setShowAiResults(false);
    setAiSearchResult(null);
    setSelectedCandidate(null);
    setShowAiAnalysis(false);
  }, []);

  // Handle filter changes
  const handleClearFilters = useCallback(() => {
    setFilters({
      pipelineStates: [],
      sports: [],
      ageRange: { min: null, max: null },
      gpaRange: { min: null, max: null },
      dateRange: { from: '', to: '' },
      name: '',
      email: ''
    });
  }, []);

  const handleRemoveFilter = useCallback((filterKey: keyof ApplicantFilterValues, value?: any) => {
    setFilters(prevFilters => {
      const newFilters = { ...prevFilters };
      
      switch (filterKey) {
        case 'pipelineStates':
          newFilters.pipelineStates = newFilters.pipelineStates.filter(s => s !== value);
          break;
        case 'sports':
          newFilters.sports = newFilters.sports.filter(s => s !== value);
          break;
        case 'ageRange':
          newFilters.ageRange = { min: null, max: null };
          break;
        case 'gpaRange':
          newFilters.gpaRange = { min: null, max: null };
          break;
        case 'dateRange':
          newFilters.dateRange = { from: '', to: '' };
          break;
        case 'name':
          newFilters.name = '';
          break;
        case 'email':
          newFilters.email = '';
          break;
      }
      
      return newFilters;
    });
  }, []);

  // Handle sorting
  const handleSort = useCallback((field: keyof Applicant) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  }, [sortField]);

  // Handle selection
  const handleSelectAll = useCallback((checked: boolean) => {
    if (checked) {
      setSelectedApplicants(displayedApplicants.map(a => a.id));
    } else {
      setSelectedApplicants([]);
    }
  }, [displayedApplicants]);

  const handleSelectApplicant = useCallback((applicantId: string, checked: boolean) => {
    setSelectedApplicants(prev => {
      if (checked) {
        return [...prev, applicantId];
      } else {
        return prev.filter(id => id !== applicantId);
      }
    });
  }, []);

  // Handle bulk actions
  const handleBulkAction = async () => {
    if (!bulkActionType || !bulkActionValue || selectedApplicants.length === 0) {
      return;
    }

    try {
      if (bulkActionType === 'state') {
        await bulkUpdateState(selectedApplicants, bulkActionValue as PipelineState);
        addToast({
          type: 'success',
          title: 'Estado actualizado',
          message: `Se actualizó el estado de ${selectedApplicants.length} aplicantes`,
          createdAt: new Date().toISOString()
        });
      } else if (bulkActionType === 'tags') {
        const tagsToAdd = bulkActionValue.split(',').map(tag => tag.trim()).filter(Boolean);
        await bulkAddTags(selectedApplicants, tagsToAdd);
        addToast({
          type: 'success',
          title: 'Etiquetas añadidas',
          message: `Se añadieron etiquetas a ${selectedApplicants.length} aplicantes`,
          createdAt: new Date().toISOString()
        });
      }

      setSelectedApplicants([]);
      setShowBulkActions(false);
      setBulkActionType(null);
      setBulkActionValue('');
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo completar la acción masiva',
        createdAt: new Date().toISOString()
      });
    }
  };

  // Create AI rankings map for table
  const aiRankingsMap = useMemo(() => {
    if (!showAiResults || !aiSearchResult) return undefined;
    
    const map = new Map<string, { score: number; rank: number }>();
    aiSearchResult.results.forEach((result, index) => {
      map.set(result.applicant.id, {
        score: result.score,
        rank: index + 1
      });
    });
    return map;
  }, [showAiResults, aiSearchResult]);

  // Utility function for AI analysis modal
  const getScoreColor = (score: number): string => {
    if (score >= 80) return 'text-green-600 bg-green-50';
    if (score >= 60) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Aplicantes</h1>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Dev: Reset Data Button */}
          {import.meta.env.DEV && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                if (confirm('¿Limpiar datos y recargar 50 aplicantes de prueba?')) {
                  localStorage.clear();
                  window.location.reload();
                }
              }}
              className="text-xs"
            >
              🔄 Reset Data
            </Button>
          )}
          
          {selectedApplicants.length > 0 && (
            <>
              <span className="text-sm text-gray-600">
                {selectedApplicants.length} seleccionados
              </span>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setShowBulkActions(true)}
              >
                Acciones masivas
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSelectedApplicants([])}
              >
                Limpiar selección
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Main Search Bar */}
      <Card className="p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search Input */}
          <div className="flex-1">
            <div className="relative">
              <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={filters.name}
                onChange={(e) => setFilters({ ...filters, name: e.target.value })}
                placeholder="Buscar por nombre o email..."
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              />
            </div>
          </div>

          {/* Quick Filter Buttons */}
          <div className="flex flex-wrap gap-2">
            {/* State Filter Dropdown */}
            <div className="relative">
              <select
                value=""
                onChange={(e) => {
                  if (e.target.value) {
                    const newStates = filters.pipelineStates.includes(e.target.value as PipelineState)
                      ? filters.pipelineStates.filter(s => s !== e.target.value)
                      : [...filters.pipelineStates, e.target.value as PipelineState];
                    setFilters({ ...filters, pipelineStates: newStates });
                  }
                }}
                className="appearance-none pl-3 pr-8 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white cursor-pointer hover:bg-gray-50"
              >
                <option value="">Estado ({filters.pipelineStates.length})</option>
                {['Nuevo', 'En revisión', 'Docs incompletos', 'Preseleccionado', 'Entrevista agendada', 'Evaluación final', 'Aceptado', 'Rechazado', 'En espera'].map(state => (
                  <option key={state} value={state}>
                    {filters.pipelineStates.includes(state as PipelineState) ? '✓ ' : ''}{state}
                  </option>
                ))}
              </select>
            </div>

            {/* Sport Filter Dropdown */}
            <div className="relative">
              <select
                value=""
                onChange={(e) => {
                  if (e.target.value) {
                    const newSports = filters.sports.includes(e.target.value)
                      ? filters.sports.filter(s => s !== e.target.value)
                      : [...filters.sports, e.target.value];
                    setFilters({ ...filters, sports: newSports });
                  }
                }}
                className="appearance-none pl-3 pr-8 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white cursor-pointer hover:bg-gray-50"
              >
                <option value="">Deporte ({filters.sports.length})</option>
                {availableSports.map(sport => (
                  <option key={sport} value={sport}>
                    {filters.sports.includes(sport) ? '✓ ' : ''}{sport}
                  </option>
                ))}
              </select>
            </div>

            {/* Age Filter Dropdown */}
            <div className="relative">
              <select
                value={filters.ageRange.min !== null ? `${filters.ageRange.min}-${filters.ageRange.max}` : ''}
                onChange={(e) => {
                  if (e.target.value) {
                    const [min, max] = e.target.value.split('-').map(Number);
                    setFilters({ ...filters, ageRange: { min, max } });
                  } else {
                    setFilters({ ...filters, ageRange: { min: null, max: null } });
                  }
                }}
                className="appearance-none pl-3 pr-8 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white cursor-pointer hover:bg-gray-50"
              >
                <option value="">Edad</option>
                <option value="10-12">10-12 años</option>
                <option value="13-15">13-15 años</option>
                <option value="16-18">16-18 años</option>
                <option value="18-100">18+ años</option>
              </select>
            </div>

            {/* More Filters Button */}
            <Button
              variant="secondary"
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              className="whitespace-nowrap"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
              Más filtros
            </Button>

            {/* AI Search Button */}
            <Button
              onClick={() => setShowAiSearch(!showAiSearch)}
              className="whitespace-nowrap bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Búsqueda IA
            </Button>
          </div>
        </div>
      </Card>

      {/* AI Search Panel */}
      {showAiSearch && (
        <Card className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-900 flex items-center">
                <svg className="w-5 h-5 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Búsqueda Inteligente con IA
              </h3>
              <button
                onClick={() => setShowAiSearch(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="flex gap-3">
              <input
                type="text"
                value={aiSearchQuery}
                onChange={(e) => setAiSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAiSearch()}
                placeholder="Describe el candidato ideal en lenguaje natural..."
                className="flex-1 px-4 py-3 border border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white"
                disabled={isAiSearching}
              />
              <Button 
                onClick={handleAiSearch}
                disabled={!aiSearchQuery.trim() || isAiSearching || applicants.length === 0}
                className="px-6 whitespace-nowrap bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
              >
                {isAiSearching ? (
                  <>
                    <Loader size="sm" className="mr-2" />
                    Analizando...
                  </>
                ) : (
                  'Buscar'
                )}
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="text-xs text-gray-600">Prueba:</span>
              {aiSearchService.getSampleQueries().slice(0, 3).map((query, index) => (
                <button
                  key={index}
                  onClick={() => handleSampleQuery(query)}
                  className="px-3 py-1 text-xs bg-white hover:bg-purple-100 border border-purple-200 rounded-full transition-colors"
                  disabled={isAiSearching}
                >
                  {query}
                </button>
              ))}
            </div>
          </div>
        </Card>
      )}

      {/* Advanced Filters Panel */}
      {showAdvancedFilters && (
        <Card className="p-4 bg-gray-50">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-900">Filtros Avanzados</h3>
              <button
                onClick={() => setShowAdvancedFilters(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Email Search */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  value={filters.email}
                  onChange={(e) => setFilters({ ...filters, email: e.target.value })}
                  placeholder="Buscar por email..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                />
              </div>

              {/* GPA Range */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-2">GPA / Promedio</label>
                <select
                  value={filters.gpaRange.min !== null ? `${filters.gpaRange.min}-${filters.gpaRange.max}` : ''}
                  onChange={(e) => {
                    if (e.target.value) {
                      const [min, max] = e.target.value.split('-').map(Number);
                      setFilters({ ...filters, gpaRange: { min, max } });
                    } else {
                      setFilters({ ...filters, gpaRange: { min: null, max: null } });
                    }
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                >
                  <option value="">Todos</option>
                  <option value="0-2.0">&lt; 2.0</option>
                  <option value="2.0-2.5">2.0 - 2.5</option>
                  <option value="2.5-3.0">2.5 - 3.0</option>
                  <option value="3.0-3.5">3.0 - 3.5</option>
                  <option value="3.5-4.0">3.5+</option>
                </select>
              </div>

              {/* Date Range */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-2">Fecha de Creación</label>
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={filters.dateRange.from}
                    onChange={(e) => setFilters({ ...filters, dateRange: { ...filters.dateRange, from: e.target.value } })}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  />
                  <input
                    type="date"
                    value={filters.dateRange.to}
                    onChange={(e) => setFilters({ ...filters, dateRange: { ...filters.dateRange, to: e.target.value } })}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  />
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Active Filters Chips - Always visible below header */}
      {(filters.pipelineStates.length > 0 || 
        filters.sports.length > 0 || 
        filters.ageRange.min !== null || 
        filters.gpaRange.min !== null || 
        filters.dateRange.from !== '' || 
        filters.name !== '' || 
        filters.email !== '') && (
        <div className="flex flex-wrap items-center gap-2 px-1">
          <span className="text-xs font-medium text-gray-600">Filtros:</span>
          
          {/* Name Filter */}
          {filters.name && (
            <button
              onClick={() => handleRemoveFilter('name')}
              className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium hover:bg-blue-200 transition-colors"
            >
              Nombre: "{filters.name}"
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}

          {/* Email Filter */}
          {filters.email && (
            <button
              onClick={() => handleRemoveFilter('email')}
              className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium hover:bg-blue-200 transition-colors"
            >
              Email: "{filters.email}"
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}

          {/* Pipeline States */}
          {filters.pipelineStates.map(state => (
            <button
              key={state}
              onClick={() => handleRemoveFilter('pipelineStates', state)}
              className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium hover:bg-green-200 transition-colors"
            >
              {state}
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          ))}

          {/* Sports */}
          {filters.sports.map(sport => (
            <button
              key={sport}
              onClick={() => handleRemoveFilter('sports', sport)}
              className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-medium hover:bg-purple-200 transition-colors"
            >
              {sport}
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          ))}

          {/* Age Range */}
          {filters.ageRange.min !== null && (
            <button
              onClick={() => handleRemoveFilter('ageRange')}
              className="inline-flex items-center gap-1 px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-xs font-medium hover:bg-orange-200 transition-colors"
            >
              Edad: {filters.ageRange.min}-{filters.ageRange.max === 100 ? '+' : filters.ageRange.max}
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}

          {/* GPA Range */}
          {filters.gpaRange.min !== null && (
            <button
              onClick={() => handleRemoveFilter('gpaRange')}
              className="inline-flex items-center gap-1 px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium hover:bg-yellow-200 transition-colors"
            >
              GPA: {filters.gpaRange.min}-{filters.gpaRange.max}
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}

          {/* Date Range */}
          {(filters.dateRange.from || filters.dateRange.to) && (
            <button
              onClick={() => handleRemoveFilter('dateRange')}
              className="inline-flex items-center gap-1 px-3 py-1 bg-pink-100 text-pink-800 rounded-full text-xs font-medium hover:bg-pink-200 transition-colors"
            >
              Fecha: {filters.dateRange.from || '...'} - {filters.dateRange.to || '...'}
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}

          {/* Clear All */}
          <button
            onClick={handleClearFilters}
            className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium hover:bg-red-200 transition-colors ml-auto"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            Limpiar todo
          </button>
        </div>
      )}

      {/* Results Indicator */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-4">
          <p className="text-sm text-gray-700 font-medium">
            {displayedApplicants.length} {displayedApplicants.length === 1 ? 'resultado' : 'resultados'}
            {!showAiResults && applicants.length !== displayedApplicants.length && (
              <span className="text-gray-500 font-normal"> de {applicants.length}</span>
            )}
          </p>
          
          {showAiResults && (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-purple-100 to-blue-100 border border-purple-300 rounded-full">
                <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <span className="text-xs font-semibold text-purple-800">Modo IA Activo</span>
              </div>
              <span className="text-xs text-gray-600 italic">
                Rankeados por compatibilidad
              </span>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleBackToFullList}
              >
                ← Volver
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      {displayedApplicants.length > 0 ? (
        <ApplicantTable
          applicants={displayedApplicants}
          selectedApplicants={selectedApplicants}
          onSelectAll={handleSelectAll}
          onSelectApplicant={handleSelectApplicant}
          sortField={sortField}
          sortDirection={sortDirection}
          onSort={handleSort}
          showAiRanking={showAiResults}
          aiRankings={aiRankingsMap}
        />
      ) : (
        <Card className="p-12 text-center">
          <div className="max-w-md mx-auto">
            <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No se encontraron resultados
            </h3>
            <p className="text-gray-600 mb-4">
              {showAiResults 
                ? 'La búsqueda con IA no encontró candidatos que coincidan con tu consulta.'
                : 'No hay aplicantes que coincidan con los filtros seleccionados.'
              }
            </p>
            <Button
              variant="secondary"
              onClick={showAiResults ? handleBackToFullList : handleClearFilters}
            >
              {showAiResults ? 'Volver al listado completo' : 'Limpiar filtros'}
            </Button>
          </div>
        </Card>
      )}

      {/* Bulk Actions Modal */}
      <Modal
        isOpen={showBulkActions}
        onClose={() => setShowBulkActions(false)}
        title="Acciones Masivas"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Aplicar acción a {selectedApplicants.length} aplicantes seleccionados
          </p>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tipo de acción
            </label>
            <select
              value={bulkActionType || ''}
              onChange={(e) => setBulkActionType(e.target.value as 'state' | 'tags' | null)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Seleccionar acción...</option>
              <option value="state">Cambiar estado</option>
              <option value="tags">Añadir etiquetas</option>
            </select>
          </div>
          
          {bulkActionType === 'state' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nuevo estado
              </label>
              <select
                value={bulkActionValue}
                onChange={(e) => setBulkActionValue(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Seleccionar estado...</option>
                <option value="Nuevo">Nuevo</option>
                <option value="En revisión">En revisión</option>
                <option value="Docs incompletos">Docs incompletos</option>
                <option value="Preseleccionado">Preseleccionado</option>
                <option value="Entrevista agendada">Entrevista agendada</option>
                <option value="Evaluación final">Evaluación final</option>
                <option value="Aceptado">Aceptado</option>
                <option value="Rechazado">Rechazado</option>
                <option value="En espera">En espera</option>
              </select>
            </div>
          )}
          
          {bulkActionType === 'tags' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Etiquetas (separadas por comas)
              </label>
              <input
                type="text"
                value={bulkActionValue}
                onChange={(e) => setBulkActionValue(e.target.value)}
                placeholder="Ej: High Priority, International"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}
          
          <div className="flex justify-end space-x-3 pt-4">
            <Button
              variant="secondary"
              onClick={() => setShowBulkActions(false)}
            >
              Cancelar
            </Button>
            <Button
              variant="primary"
              onClick={handleBulkAction}
              disabled={!bulkActionType || !bulkActionValue}
            >
              Aplicar acción
            </Button>
          </div>
        </div>
      </Modal>

      {/* AI Analysis Modal */}
      <Modal
        isOpen={showAiAnalysis}
        onClose={() => {
          setShowAiAnalysis(false);
          setSelectedCandidate(null);
        }}
        title="Análisis IA del Candidato"
      >
        {selectedCandidate && (
          <div className="space-y-4">
            {/* Candidate Header */}
            <Card className="p-4 bg-blue-50 border-blue-200">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-gray-900">
                  {selectedCandidate.applicant.firstName} {selectedCandidate.applicant.lastName}
                </h4>
                <div className={`px-3 py-1 rounded-full text-sm font-semibold ${getScoreColor(selectedCandidate.score)}`}>
                  {selectedCandidate.score}% match
                </div>
              </div>
              <p className="text-sm text-gray-700">{selectedCandidate.explanation}</p>
            </Card>

            {/* Strengths */}
            <Card className="p-4">
              <h5 className="font-semibold text-green-700 mb-3 flex items-center">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Fortalezas
              </h5>
              <ul className="space-y-2">
                {selectedCandidate.strengths.map((strength, index) => (
                  <li key={index} className="text-sm text-gray-700 flex items-start">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    {strength}
                  </li>
                ))}
              </ul>
            </Card>

            {/* Risks */}
            <Card className="p-4">
              <h5 className="font-semibold text-yellow-700 mb-3 flex items-center">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                Riesgos Potenciales
              </h5>
              <ul className="space-y-2">
                {selectedCandidate.risks.map((risk, index) => (
                  <li key={index} className="text-sm text-gray-700 flex items-start">
                    <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    {risk}
                  </li>
                ))}
              </ul>
            </Card>

            {/* Interview Questions */}
            <Card className="p-4">
              <h5 className="font-semibold text-blue-700 mb-3 flex items-center">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Preguntas Sugeridas para Entrevista
              </h5>
              <ul className="space-y-3">
                {selectedCandidate.interviewQuestions.map((question, index) => (
                  <li key={index} className="text-sm text-gray-700 p-3 bg-gray-50 rounded-lg">
                    <span className="font-medium text-blue-600">Q{index + 1}:</span> {question}
                  </li>
                ))}
              </ul>
            </Card>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <Link to={`/admin/applicants/${selectedCandidate.applicant.id}`} className="flex-1">
                <Button variant="primary" className="w-full">
                  Ver Perfil Completo
                </Button>
              </Link>
              <Button 
                variant="secondary" 
                className="flex-1"
                onClick={() => {
                  setShowAiAnalysis(false);
                  setSelectedCandidate(null);
                }}
              >
                Cerrar
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ApplicantTablePage;
