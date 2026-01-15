import React, { useEffect, useState } from 'react';
import type { HistoryEvent, HistoryEventType } from '../../types';
import { eventHistoryService } from '../../services/eventHistoryService';
import { Badge } from '../ui/Badge';
import { Loader } from '../ui/Loader';

interface EventTimelineProps {
  applicantId: string;
  maxEvents?: number;
  showFilters?: boolean;
  className?: string;
}

/**
 * EventTimeline Component
 * 
 * Displays a chronological timeline of events for an applicant.
 * Supports filtering by event type and searching.
 */
export const EventTimeline: React.FC<EventTimelineProps> = ({
  applicantId,
  maxEvents,
  showFilters = false,
  className = ''
}) => {
  const [events, setEvents] = useState<HistoryEvent[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<HistoryEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTypes, setSelectedTypes] = useState<HistoryEventType[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadEvents();
  }, [applicantId]);

  useEffect(() => {
    applyFilters();
  }, [events, selectedTypes, searchQuery]);

  const loadEvents = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await eventHistoryService.getApplicantEvents(applicantId);
      
      if (response.success) {
        setEvents(response.data);
      } else {
        setError(response.message || 'Failed to load events');
      }
    } catch (err) {
      setError('An error occurred while loading events');
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...events];

    // Filter by type
    if (selectedTypes.length > 0) {
      filtered = filtered.filter(e => selectedTypes.includes(e.type));
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(e =>
        e.title.toLowerCase().includes(query) ||
        e.description.toLowerCase().includes(query)
      );
    }

    // Limit number of events if specified
    if (maxEvents && maxEvents > 0) {
      filtered = filtered.slice(0, maxEvents);
    }

    setFilteredEvents(filtered);
  };

  const toggleTypeFilter = (type: HistoryEventType) => {
    setSelectedTypes(prev =>
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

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
      application_created: 'bg-blue-100 text-blue-800',
      application_updated: 'bg-gray-100 text-gray-800',
      document_uploaded: 'bg-purple-100 text-purple-800',
      document_approved: 'bg-green-100 text-green-800',
      document_rejected: 'bg-red-100 text-red-800',
      interview_scheduled: 'bg-indigo-100 text-indigo-800',
      interview_completed: 'bg-teal-100 text-teal-800',
      interview_cancelled: 'bg-orange-100 text-orange-800',
      state_changed: 'bg-yellow-100 text-yellow-800',
      message_sent: 'bg-cyan-100 text-cyan-800',
      note_added: 'bg-pink-100 text-pink-800'
    };
    return colorMap[type] || 'bg-gray-100 text-gray-800';
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
  };

  const formatTime = (dateString: string): string => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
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

  if (isLoading) {
    return (
      <div className={`flex justify-center items-center py-8 ${className}`}>
        <Loader size="md" />
      </div>
    );
  }

  if (error) {
    return (
      <div className={`text-center py-8 ${className}`}>
        <p className="text-red-600">{error}</p>
        <button
          onClick={loadEvents}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className={className}>
      {showFilters && (
        <div className="mb-6 space-y-4">
          {/* Search */}
          <div>
            <input
              type="text"
              placeholder="Search events..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Type filters */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Filter by type:</p>
            <div className="flex flex-wrap gap-2">
              {eventTypes.map(type => (
                <button
                  key={type}
                  onClick={() => toggleTypeFilter(type)}
                  className={`px-3 py-1 text-xs rounded-full transition-colors ${
                    selectedTypes.includes(type)
                      ? getEventColor(type)
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {getEventIcon(type)} {type.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Timeline */}
      {filteredEvents.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <p>No events found</p>
        </div>
      ) : (
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200" />

          {/* Events */}
          <div className="space-y-6">
            {filteredEvents.map((event) => (
              <div key={event.id} className="relative pl-12">
                {/* Timeline dot */}
                <div className={`absolute left-0 w-8 h-8 rounded-full flex items-center justify-center text-lg ${getEventColor(event.type)}`}>
                  {getEventIcon(event.type)}
                </div>

                {/* Event content */}
                <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">{event.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">{event.description}</p>
                    </div>
                    <Badge variant="default" className="ml-4 text-xs">
                      {event.type.replace(/_/g, ' ')}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between text-xs text-gray-500 mt-3">
                    <span>
                      By: <span className="font-medium">{event.performedBy}</span>
                    </span>
                    <span title={new Date(event.performedAt).toLocaleString()}>
                      {formatDate(event.performedAt)} at {formatTime(event.performedAt)}
                    </span>
                  </div>

                  {/* Metadata */}
                  {event.metadata && Object.keys(event.metadata).length > 0 && (
                    <details className="mt-3">
                      <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-700">
                        View details
                      </summary>
                      <pre className="mt-2 text-xs bg-gray-50 p-2 rounded overflow-x-auto">
                        {JSON.stringify(event.metadata, null, 2)}
                      </pre>
                    </details>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Show more indicator */}
      {maxEvents && events.length > maxEvents && (
        <div className="text-center mt-6">
          <p className="text-sm text-gray-500">
            Showing {Math.min(maxEvents, filteredEvents.length)} of {events.length} events
          </p>
        </div>
      )}
    </div>
  );
};

export default EventTimeline;
