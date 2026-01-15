import type {
  HistoryEvent,
  HistoryEventType,
  Applicant,
  ApiResponse
} from '../types';

/**
 * Event History Service
 * 
 * Provides comprehensive event logging, filtering, and search capabilities
 * for tracking all significant actions in the application.
 */
export class EventHistoryService {
  private static readonly STORAGE_KEY = 'accelerator_history_events';

  /**
   * Create a new history event
   */
  async createEvent(
    applicantId: string,
    type: HistoryEventType,
    title: string,
    description: string,
    performedBy: string = 'system',
    metadata?: Record<string, any>
  ): Promise<ApiResponse<HistoryEvent>> {
    try {
      const newEvent: HistoryEvent = {
        id: this.generateId(),
        applicantId,
        type,
        title,
        description,
        performedBy,
        performedAt: new Date().toISOString(),
        metadata: {
          ...metadata,
          timestamp: new Date().toISOString(),
          source: 'EventHistoryService'
        }
      };

      // Save event to storage
      const events = this.getEventsFromStorage();
      events.push(newEvent);
      this.saveEventsToStorage(events);

      // Update applicant's history event IDs
      await this.updateApplicantEventIds(applicantId, newEvent.id);

      return {
        success: true,
        data: newEvent,
        message: 'Event created successfully'
      };
    } catch (error) {
      return {
        success: false,
        data: null as never,
        message: 'Failed to create event',
        errors: ['STORAGE_ERROR']
      };
    }
  }

  /**
   * Get all events for a specific applicant
   */
  async getApplicantEvents(applicantId: string): Promise<ApiResponse<HistoryEvent[]>> {
    try {
      const events = this.getEventsFromStorage();
      const applicantEvents = events
        .filter(e => e.applicantId === applicantId)
        .sort((a, b) => new Date(b.performedAt).getTime() - new Date(a.performedAt).getTime());

      return {
        success: true,
        data: applicantEvents,
        message: `Retrieved ${applicantEvents.length} events`
      };
    } catch (error) {
      return {
        success: false,
        data: [],
        message: 'Failed to retrieve events',
        errors: ['STORAGE_ERROR']
      };
    }
  }

  /**
   * Get all events with optional filtering
   */
  async getAllEvents(filters?: {
    applicantIds?: string[];
    types?: HistoryEventType[];
    performedBy?: string[];
    dateRange?: [string, string];
    searchQuery?: string;
  }): Promise<ApiResponse<HistoryEvent[]>> {
    try {
      let events = this.getEventsFromStorage();

      // Apply filters
      if (filters) {
        if (filters.applicantIds && filters.applicantIds.length > 0) {
          events = events.filter(e => filters.applicantIds!.includes(e.applicantId));
        }

        if (filters.types && filters.types.length > 0) {
          events = events.filter(e => filters.types!.includes(e.type));
        }

        if (filters.performedBy && filters.performedBy.length > 0) {
          events = events.filter(e => filters.performedBy!.includes(e.performedBy));
        }

        if (filters.dateRange) {
          const [startDate, endDate] = filters.dateRange;
          events = events.filter(e => {
            const eventDate = new Date(e.performedAt);
            return eventDate >= new Date(startDate) && eventDate <= new Date(endDate);
          });
        }

        if (filters.searchQuery) {
          const query = filters.searchQuery.toLowerCase();
          events = events.filter(e =>
            e.title.toLowerCase().includes(query) ||
            e.description.toLowerCase().includes(query) ||
            e.type.toLowerCase().includes(query)
          );
        }
      }

      // Sort by date (most recent first)
      events.sort((a, b) => new Date(b.performedAt).getTime() - new Date(a.performedAt).getTime());

      return {
        success: true,
        data: events,
        message: `Retrieved ${events.length} events`
      };
    } catch (error) {
      return {
        success: false,
        data: [],
        message: 'Failed to retrieve events',
        errors: ['STORAGE_ERROR']
      };
    }
  }

  /**
   * Search events by query string
   */
  async searchEvents(query: string): Promise<ApiResponse<HistoryEvent[]>> {
    return this.getAllEvents({ searchQuery: query });
  }

  /**
   * Filter events by type
   */
  async filterEventsByType(types: HistoryEventType[]): Promise<ApiResponse<HistoryEvent[]>> {
    return this.getAllEvents({ types });
  }

  /**
   * Get events within a date range
   */
  async getEventsByDateRange(startDate: string, endDate: string): Promise<ApiResponse<HistoryEvent[]>> {
    return this.getAllEvents({ dateRange: [startDate, endDate] });
  }

  /**
   * Get events performed by specific users
   */
  async getEventsByPerformer(performedBy: string[]): Promise<ApiResponse<HistoryEvent[]>> {
    return this.getAllEvents({ performedBy });
  }

  /**
   * Get event statistics for an applicant
   */
  async getApplicantEventStats(applicantId: string): Promise<ApiResponse<{
    totalEvents: number;
    eventsByType: Record<HistoryEventType, number>;
    recentEvents: HistoryEvent[];
    firstEvent: HistoryEvent | null;
    lastEvent: HistoryEvent | null;
  }>> {
    try {
      const response = await this.getApplicantEvents(applicantId);
      
      if (!response.success) {
        return {
          success: false,
          data: null as never,
          message: 'Failed to get event statistics',
          errors: response.errors
        };
      }

      const events = response.data;
      
      // Count events by type
      const eventsByType = events.reduce((acc, event) => {
        acc[event.type] = (acc[event.type] || 0) + 1;
        return acc;
      }, {} as Record<HistoryEventType, number>);

      // Get recent events (last 5)
      const recentEvents = events.slice(0, 5);

      // Get first and last events
      const sortedByDate = [...events].sort((a, b) => 
        new Date(a.performedAt).getTime() - new Date(b.performedAt).getTime()
      );

      return {
        success: true,
        data: {
          totalEvents: events.length,
          eventsByType,
          recentEvents,
          firstEvent: sortedByDate[0] || null,
          lastEvent: sortedByDate[sortedByDate.length - 1] || null
        },
        message: 'Event statistics retrieved successfully'
      };
    } catch (error) {
      return {
        success: false,
        data: null as never,
        message: 'Failed to get event statistics',
        errors: ['CALCULATION_ERROR']
      };
    }
  }

  /**
   * Delete events for an applicant (for cleanup)
   */
  async deleteApplicantEvents(applicantId: string): Promise<ApiResponse<boolean>> {
    try {
      const events = this.getEventsFromStorage();
      const filteredEvents = events.filter(e => e.applicantId !== applicantId);
      this.saveEventsToStorage(filteredEvents);

      return {
        success: true,
        data: true,
        message: 'Events deleted successfully'
      };
    } catch (error) {
      return {
        success: false,
        data: false,
        message: 'Failed to delete events',
        errors: ['STORAGE_ERROR']
      };
    }
  }

  /**
   * Get event timeline grouped by date
   */
  async getEventTimeline(applicantId: string): Promise<ApiResponse<{
    date: string;
    events: HistoryEvent[];
  }[]>> {
    try {
      const response = await this.getApplicantEvents(applicantId);
      
      if (!response.success) {
        return {
          success: false,
          data: [],
          message: 'Failed to get event timeline',
          errors: response.errors
        };
      }

      const events = response.data;
      
      // Group events by date
      const groupedByDate = events.reduce((acc, event) => {
        const date = new Date(event.performedAt).toISOString().split('T')[0];
        if (!acc[date]) {
          acc[date] = [];
        }
        acc[date].push(event);
        return acc;
      }, {} as Record<string, HistoryEvent[]>);

      // Convert to array and sort by date (most recent first)
      const timeline = Object.entries(groupedByDate)
        .map(([date, events]) => ({ date, events }))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      return {
        success: true,
        data: timeline,
        message: 'Event timeline retrieved successfully'
      };
    } catch (error) {
      return {
        success: false,
        data: [],
        message: 'Failed to get event timeline',
        errors: ['CALCULATION_ERROR']
      };
    }
  }

  // ===== HELPER METHODS =====

  private getEventsFromStorage(): HistoryEvent[] {
    try {
      const data = localStorage.getItem(EventHistoryService.STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error reading events from localStorage:', error);
      return [];
    }
  }

  private saveEventsToStorage(events: HistoryEvent[]): void {
    try {
      localStorage.setItem(EventHistoryService.STORAGE_KEY, JSON.stringify(events));
    } catch (error) {
      console.error('Error saving events to localStorage:', error);
      throw new Error('Storage quota exceeded');
    }
  }

  private async updateApplicantEventIds(applicantId: string, eventId: string): Promise<void> {
    try {
      const applicantsData = localStorage.getItem('accelerator_applicants');
      if (!applicantsData) return;

      const applicants: Applicant[] = JSON.parse(applicantsData);
      const applicantIndex = applicants.findIndex(a => a.id === applicantId);

      if (applicantIndex !== -1) {
        if (!applicants[applicantIndex].historyEventIds.includes(eventId)) {
          applicants[applicantIndex].historyEventIds.push(eventId);
          applicants[applicantIndex].updatedAt = new Date().toISOString();
          localStorage.setItem('accelerator_applicants', JSON.stringify(applicants));
        }
      }
    } catch (error) {
      console.error('Error updating applicant event IDs:', error);
    }
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2, 11);
  }
}

// ===== EXPORT SINGLETON INSTANCE =====

export const eventHistoryService = new EventHistoryService();
export default eventHistoryService;
