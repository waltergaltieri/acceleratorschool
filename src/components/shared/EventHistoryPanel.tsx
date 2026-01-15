import React, { useEffect, useState } from 'react';
import type { HistoryEvent, HistoryEventType } from '../../types';
import { eventHistoryService } from '../../services/eventHistoryService';
import { Loader } from '../ui/Loader';
import { Card } from '../ui/Card';

interface EventHistoryPanelProps {
  applicantId?: string;
  showSearch?: boolean;
  showTypeFilter?: boolean;
  showDateFilter?: boolean;
  maxHeight?: string;
  className?: string;
}

/**
 * EventHistoryPanel Component
 * 
 * Comprehensive event history panel with filtering and search capabilities.
 * Can display events for a specific applicant or all events.
 */
export const EventHistoryPanel: React.FC<EventHistoryPanelProps> = ({
  applicantId,
  showSearch = true,
  showTypeFilter = true,
  showDateFilter = true,
  maxHeight = '600px',
  className = ''
}) => {
  const [events, setEvents] = useState<HistoryEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTypes, setSelectedTypes] = useState<HistoryEventType[]>([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Statistics
  const [stats, setStats] = useState<{
    totalEvents: number;
    eventsByType: Record<string, number>;
  } | null>(null);

  useEffect(() => {
    loadEvents();
  }, [applicantId, selectedTypes, startDate, endDate, searchQuery]);

  const loadEvents = async () => {
    setIsLoading(true);
    setError(null);

    try {
      let response;

      if (applicantId) {
        // Load events for specific applicant
        response = await eventHistoryService.getApplicantEvents(applicantId);
      } else {
        // Load all events with filters
        response = await eventHistoryService.getAllEvents({
          types: selectedTypes.length > 0 ? selectedTypes : undefined,
          dateRange: startDate && endDate ? [startDate, endDate] : undefined,
          searchQuery: searchQuery || undefined
        });
      }

      if (response.success) {
        setEvents(response.data);
        calculateStats(response.data);
      } else {
        setError(response.message || 'Failed to load events');
      }
    } catch (err) {
      setError('An error occurred while loading events');
    } finally {
      setIsLoading(false);
    }
  };

  const calculateStats = (eventList: HistoryEvent[]) => {
    const eventsByType = eventList.reduce((acc, event) => {
      acc[event.type] = (acc[event.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    setStats({
      totalEvents: eventList.length,
      eventsByType
    });
  };

  const toggleTypeFilter = (type: HistoryEventType) => {
    setSelectedTypes(prev =>
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedTypes([]);
    setStartDate('');
    setEndDate('');
  };

  const eventTypes: HistoryEventType[] = [
    'application_created',
    'application_updated',
    'document_uploaded',
    'document_approved',
    'document_rejected',
    'interview_scheduled',
    'interview_completed',
    'interview_cancelled',
    'state_changed',
    'message_sent',
    'note_added'
  ];

  const getEventIcon = (type: HistoryEventType): string => {
    const iconMap: Record<HistoryEventType, string> = {
      application_created: '📝',
      application_updated: '✏️',
      document_uploaded: '📄',
      document_approved: '✅',
      document_rejected: '❌',
      interview_scheduled: '📅',
      interview_completed: '✔️',
      interview_cancelled: '🚫',
      state_changed: '🔄',
      message_sent: '💬',
      note_added: '📌'
    };
    return iconMap[type] || '•';
  };

  const getEventColor = (type: HistoryEventType): string => {
    const colorMap: Record<HistoryEventType, string> = {
      application_created: 'text-blue-600',
      application_updated: 'text-gray-600',
      document_uploaded: 'text-purple-600',
      document_approved: 'text-green-600',
      document_rejected: 'text-red-600',
      interview_scheduled: 'text-indigo-600',
      interview_completed: 'text-teal-600',
      interview_cancelled: 'text-orange-600',
      state_changed: 'text-yellow-600',
      message_sent: 'text-cyan-600',
      note_added: 'text-pink-600'
    };
    return colorMap[type] || 'text-gray-600';
  };

  const formatDateTime = (dateString: string): string => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <div className={className}>
      {/* Filters */}
      <div className="mb-6 space-y-4">
        {/* Search */}
        {showSearch && (
          <div>
            <input
              type="text"
              placeholder="Search events..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        )}

        {/* Type filters */}
        {showTypeFilter && (
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Event Types:</p>
            <div className="flex flex-wrap gap-2">
              {eventTypes.map(type => (
                <button
                  key={type}
                  onClick={() => toggleTypeFilter(type)}
                  className={`px-3 py-1 text-xs rounded-full transition-colors ${
                    selectedTypes.includes(type)
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {getEventIcon(type)} {type.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Date range filter */}
        {showDateFilter && (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        )}

        {/* Clear filters button */}
        {(searchQuery || selectedTypes.length > 0 || startDate || endDate) && (
          <button
            onClick={clearFilters}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            Clear all filters
          </button>
        )}
      </div>

      {/* Statistics */}
      {stats && (
        <Card className="mb-6 p-4">
          <h3 className="font-semibold text-gray-900 mb-3">Statistics</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-gray-600">Total Events</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalEvents}</p>
            </div>
            {Object.entries(stats.eventsByType).slice(0, 3).map(([type, count]) => (
              <div key={type}>
                <p className="text-sm text-gray-600">{type.replace(/_/g, ' ')}</p>
                <p className="text-2xl font-bold text-gray-900">{count}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Events list */}
      {isLoading ? (
        <div className="flex justify-center items-center py-12">
          <Loader size="lg" />
        </div>
      ) : error ? (
        <div className="text-center py-12">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={loadEvents}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      ) : events.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p>No events found</p>
        </div>
      ) : (
        <div
          className="space-y-3 overflow-y-auto"
          style={{ maxHeight }}
        >
          {events.map(event => (
            <Card key={event.id} className="p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-3">
                <div className={`text-2xl ${getEventColor(event.type)}`}>
                  {getEventIcon(event.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-semibold text-gray-900">{event.title}</h4>
                    <span className="text-xs text-gray-500 whitespace-nowrap">
                      {formatDateTime(event.performedAt)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{event.description}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                    <span>
                      By: <span className="font-medium">{event.performedBy}</span>
                    </span>
                    <span className="px-2 py-0.5 bg-gray-100 rounded">
                      {event.type.replace(/_/g, ' ')}
                    </span>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default EventHistoryPanel;
