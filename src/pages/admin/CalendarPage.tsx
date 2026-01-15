import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';
import { FormField } from '../../components/ui/FormField';
import { Badge } from '../../components/ui/Badge';
import { Loader } from '../../components/ui/Loader';
import { useApplicantStore } from '../../stores/applicantStore';
import { useToasts } from '../../stores/uiStore';
import { mockApiService } from '../../services';
import type { Interview, Applicant, Campus } from '../../types';

interface CalendarEvent extends Interview {
  applicant?: Applicant;
}

interface CreateInterviewData {
  applicantId: string;
  scheduledAt: string;
  duration: number;
  interviewerName: string;
  interviewerId: string;
}

const CalendarPage: React.FC = () => {
  const [interviews, setInterviews] = useState<CalendarEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'week' | 'day'>('week');
  const [selectedCampus, setSelectedCampus] = useState<Campus | 'all'>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [selectedInterview, setSelectedInterview] = useState<CalendarEvent | null>(null);

  const { applicants, fetchApplicants } = useApplicantStore();
  const { addToast } = useToasts();

  // Form state for creating interviews
  const [createForm, setCreateForm] = useState<CreateInterviewData>({
    applicantId: '',
    scheduledAt: '',
    duration: 45,
    interviewerName: '',
    interviewerId: 'current_user'
  });

  // Form state for rescheduling
  const [rescheduleForm, setRescheduleForm] = useState({
    scheduledAt: ''
  });

  const campuses: Campus[] = ['Raleigh', 'Houston', 'Malaga', 'DC Metro', 'Orange County'];

  // Load data on component mount
  useEffect(() => {
    loadData();
  }, [selectedCampus]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      // Fetch applicants if not already loaded
      if (applicants.length === 0) {
        await fetchApplicants();
      }

      // Fetch interviews with campus filter
      const filters = selectedCampus !== 'all' ? { campus: [selectedCampus] } : undefined;
      const response = await mockApiService.getAllInterviews(filters);

      if (response.success) {
        // Enrich interviews with applicant data
        const enrichedInterviews = response.data.map(interview => {
          const applicant = applicants.find(a => a.id === interview.applicantId);
          return { ...interview, applicant };
        });
        setInterviews(enrichedInterviews);
      } else {
        addToast({
          type: 'error',
          title: 'Error',
          message: 'Failed to load interviews',
          createdAt: new Date().toISOString()
        });
      }
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'Failed to load calendar data',
        createdAt: new Date().toISOString()
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Get interviews for the current view
  const visibleInterviews = useMemo(() => {
    const startOfWeek = new Date(selectedDate);
    startOfWeek.setDate(selectedDate.getDate() - selectedDate.getDay());
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + (viewMode === 'week' ? 6 : 0));
    endOfWeek.setHours(23, 59, 59, 999);

    return interviews.filter(interview => {
      const interviewDate = new Date(interview.scheduledAt);
      return interviewDate >= startOfWeek && interviewDate <= endOfWeek;
    });
  }, [interviews, selectedDate, viewMode]);

  // Generate time slots for the calendar grid
  const timeSlots = useMemo(() => {
    const slots = [];
    for (let hour = 9; hour <= 17; hour++) {
      slots.push(`${hour.toString().padStart(2, '0')}:00`);
      if (hour < 17) {
        slots.push(`${hour.toString().padStart(2, '0')}:30`);
      }
    }
    return slots;
  }, []);

  // Generate days for the current view
  const viewDays = useMemo(() => {
    const days = [];
    const startDate = new Date(selectedDate);
    
    if (viewMode === 'week') {
      startDate.setDate(selectedDate.getDate() - selectedDate.getDay());
      for (let i = 0; i < 7; i++) {
        const day = new Date(startDate);
        day.setDate(startDate.getDate() + i);
        days.push(day);
      }
    } else {
      days.push(new Date(selectedDate));
    }
    
    return days;
  }, [selectedDate, viewMode]);

  const handleCreateInterview = async () => {
    if (!createForm.applicantId || !createForm.scheduledAt || !createForm.interviewerName) {
      addToast({
        type: 'error',
        title: 'Validation Error',
        message: 'Please fill in all required fields',
        createdAt: new Date().toISOString()
      });
      return;
    }

    try {
      const response = await mockApiService.scheduleInterview(createForm.applicantId, {
        scheduledAt: createForm.scheduledAt,
        duration: createForm.duration,
        interviewerName: createForm.interviewerName,
        interviewerId: createForm.interviewerId
      });

      if (response.success) {
        addToast({
          type: 'success',
          title: 'Success',
          message: 'Interview scheduled successfully',
          createdAt: new Date().toISOString()
        });
        setShowCreateModal(false);
        setCreateForm({
          applicantId: '',
          scheduledAt: '',
          duration: 45,
          interviewerName: '',
          interviewerId: 'current_user'
        });
        loadData();
      } else {
        addToast({
          type: 'error',
          title: 'Error',
          message: response.message || 'Failed to schedule interview',
          createdAt: new Date().toISOString()
        });
      }
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'Failed to schedule interview',
        createdAt: new Date().toISOString()
      });
    }
  };

  const handleRescheduleInterview = async () => {
    if (!selectedInterview || !rescheduleForm.scheduledAt) {
      addToast({
        type: 'error',
        title: 'Validation Error',
        message: 'Please select a new date and time',
        createdAt: new Date().toISOString()
      });
      return;
    }

    try {
      const response = await mockApiService.rescheduleInterview(
        selectedInterview.id,
        rescheduleForm.scheduledAt
      );

      if (response.success) {
        addToast({
          type: 'success',
          title: 'Success',
          message: 'Interview rescheduled successfully',
          createdAt: new Date().toISOString()
        });
        setShowRescheduleModal(false);
        setSelectedInterview(null);
        setRescheduleForm({ scheduledAt: '' });
        loadData();
      } else {
        addToast({
          type: 'error',
          title: 'Error',
          message: response.message || 'Failed to reschedule interview',
          createdAt: new Date().toISOString()
        });
      }
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'Failed to reschedule interview',
        createdAt: new Date().toISOString()
      });
    }
  };

  const handleCancelInterview = async (interview: CalendarEvent) => {
    if (!confirm('Are you sure you want to cancel this interview?')) {
      return;
    }

    try {
      const response = await mockApiService.cancelInterview(interview.id, 'Cancelled by admin');

      if (response.success) {
        addToast({
          type: 'success',
          title: 'Success',
          message: 'Interview cancelled successfully',
          createdAt: new Date().toISOString()
        });
        loadData();
      } else {
        addToast({
          type: 'error',
          title: 'Error',
          message: response.message || 'Failed to cancel interview',
          createdAt: new Date().toISOString()
        });
      }
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'Failed to cancel interview',
        createdAt: new Date().toISOString()
      });
    }
  };

  const navigateDate = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedDate);
    const increment = viewMode === 'week' ? 7 : 1;
    
    if (direction === 'prev') {
      newDate.setDate(selectedDate.getDate() - increment);
    } else {
      newDate.setDate(selectedDate.getDate() + increment);
    }
    
    setSelectedDate(newDate);
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  const getInterviewsForTimeSlot = (day: Date, timeSlot: string) => {
    const [hour, minute] = timeSlot.split(':').map(Number);
    const slotStart = new Date(day);
    slotStart.setHours(hour, minute, 0, 0);
    
    const slotEnd = new Date(slotStart);
    slotEnd.setMinutes(slotStart.getMinutes() + 30);

    return visibleInterviews.filter(interview => {
      const interviewDate = new Date(interview.scheduledAt);
      return interviewDate >= slotStart && interviewDate < slotEnd;
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'rescheduled': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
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
          <h1 className="text-2xl font-bold text-gray-900">Interview Calendar</h1>
          <p className="text-gray-600">Manage interview scheduling and appointments</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          Schedule Interview
        </Button>
      </div>

        {/* Controls */}
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {/* Campus Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Campus
                </label>
                <select
                  value={selectedCampus}
                  onChange={(e) => setSelectedCampus(e.target.value as Campus | 'all')}
                  className="border border-gray-300 rounded-md px-3 py-2 text-sm"
                >
                  <option value="all">All Campuses</option>
                  {campuses.map(campus => (
                    <option key={campus} value={campus}>{campus}</option>
                  ))}
                </select>
              </div>

              {/* View Mode */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  View
                </label>
                <div className="flex border border-gray-300 rounded-md">
                  <button
                    onClick={() => setViewMode('week')}
                    className={`px-3 py-2 text-sm ${
                      viewMode === 'week'
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    Week
                  </button>
                  <button
                    onClick={() => setViewMode('day')}
                    className={`px-3 py-2 text-sm border-l border-gray-300 ${
                      viewMode === 'day'
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    Day
                  </button>
                </div>
              </div>
            </div>

            {/* Date Navigation */}
            <div className="flex items-center space-x-4">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigateDate('prev')}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </Button>
              
              <div className="text-lg font-semibold text-gray-900">
                {viewMode === 'week' 
                  ? `${formatDate(viewDays[0])} - ${formatDate(viewDays[6])}`
                  : formatDate(selectedDate)
                }
              </div>
              
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigateDate('next')}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Button>
              
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSelectedDate(new Date())}
              >
                Today
              </Button>
            </div>
          </div>
        </Card>

        {/* Calendar Grid */}
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <div className="min-w-full">
              {/* Header Row */}
              <div className="grid grid-cols-8 border-b border-gray-200">
                <div className="p-3 text-sm font-medium text-gray-500">Time</div>
                {viewDays.map((day, index) => (
                  <div key={index} className="p-3 text-sm font-medium text-gray-900 text-center border-l border-gray-200">
                    {formatDate(day)}
                  </div>
                ))}
              </div>

              {/* Time Slots */}
              {timeSlots.map((timeSlot) => (
                <div key={timeSlot} className="grid grid-cols-8 border-b border-gray-100">
                  <div className="p-3 text-sm text-gray-500 border-r border-gray-200">
                    {timeSlot}
                  </div>
                  {viewDays.map((day, dayIndex) => {
                    const dayInterviews = getInterviewsForTimeSlot(day, timeSlot);
                    return (
                      <div key={dayIndex} className="p-1 border-l border-gray-100 min-h-[60px]">
                        {dayInterviews.map(interview => (
                          <div
                            key={interview.id}
                            className={`p-2 rounded text-xs mb-1 cursor-pointer hover:opacity-80 ${getStatusColor(interview.status)}`}
                            onClick={() => {
                              setSelectedInterview(interview);
                              setShowRescheduleModal(true);
                            }}
                          >
                            <div className="font-medium">
                              {interview.applicant ? 
                                `${interview.applicant.firstName} ${interview.applicant.lastName}` :
                                'Unknown Applicant'
                              }
                            </div>
                            <div className="text-xs opacity-75">
                              {formatTime(interview.scheduledAt)} • {interview.duration}min
                            </div>
                            <div className="text-xs opacity-75">
                              {interview.interviewerName}
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Interview Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4">
            <div className="text-2xl font-bold text-blue-600">
              {interviews.filter(i => i.status === 'scheduled').length}
            </div>
            <div className="text-sm text-gray-600">Scheduled</div>
          </Card>
          <Card className="p-4">
            <div className="text-2xl font-bold text-green-600">
              {interviews.filter(i => i.status === 'completed').length}
            </div>
            <div className="text-sm text-gray-600">Completed</div>
          </Card>
          <Card className="p-4">
            <div className="text-2xl font-bold text-yellow-600">
              {interviews.filter(i => i.status === 'rescheduled').length}
            </div>
            <div className="text-sm text-gray-600">Rescheduled</div>
          </Card>
          <Card className="p-4">
            <div className="text-2xl font-bold text-red-600">
              {interviews.filter(i => i.status === 'cancelled').length}
            </div>
            <div className="text-sm text-gray-600">Cancelled</div>
          </Card>
        </div>

        {/* Create Interview Modal */}
        <Modal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          title="Schedule New Interview"
        >
        <div className="space-y-4">
          <FormField
            label="Applicant"
            required
            error=""
          >
            <select
              value={createForm.applicantId}
              onChange={(e) => setCreateForm(prev => ({ ...prev, applicantId: e.target.value }))}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            >
              <option value="">Select an applicant</option>
              {applicants
                .filter(a => a.pipelineState === 'Preseleccionado' || a.pipelineState === 'En revisión')
                .map(applicant => (
                  <option key={applicant.id} value={applicant.id}>
                    {applicant.firstName} {applicant.lastName} - {applicant.campus}
                  </option>
                ))
              }
            </select>
          </FormField>

          <FormField
            label="Date & Time"
            required
            error=""
          >
            <input
              type="datetime-local"
              value={createForm.scheduledAt}
              onChange={(e) => setCreateForm(prev => ({ ...prev, scheduledAt: e.target.value }))}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
              min={new Date().toISOString().slice(0, 16)}
            />
          </FormField>

          <FormField
            label="Duration (minutes)"
            required
            error=""
          >
            <select
              value={createForm.duration}
              onChange={(e) => setCreateForm(prev => ({ ...prev, duration: parseInt(e.target.value) }))}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            >
              <option value={30}>30 minutes</option>
              <option value={45}>45 minutes</option>
              <option value={60}>60 minutes</option>
            </select>
          </FormField>

          <FormField
            label="Interviewer Name"
            required
            error=""
          >
            <input
              type="text"
              value={createForm.interviewerName}
              onChange={(e) => setCreateForm(prev => ({ ...prev, interviewerName: e.target.value }))}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
              placeholder="Enter interviewer name"
            />
          </FormField>

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              variant="secondary"
              onClick={() => setShowCreateModal(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleCreateInterview}>
              Schedule Interview
            </Button>
          </div>
        </div>
      </Modal>

      {/* Reschedule/Manage Interview Modal */}
      <Modal
        isOpen={showRescheduleModal}
        onClose={() => {
          setShowRescheduleModal(false);
          setSelectedInterview(null);
        }}
        title="Manage Interview"
      >
        {selectedInterview && (
          <div className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-medium text-gray-900">
                {selectedInterview.applicant ? 
                  `${selectedInterview.applicant.firstName} ${selectedInterview.applicant.lastName}` :
                  'Unknown Applicant'
                }
              </h3>
              <p className="text-sm text-gray-600">
                Current: {new Date(selectedInterview.scheduledAt).toLocaleString()}
              </p>
              <p className="text-sm text-gray-600">
                Interviewer: {selectedInterview.interviewerName}
              </p>
              <Badge className={getStatusColor(selectedInterview.status)}>
                {selectedInterview.status}
              </Badge>
            </div>

            <FormField
              label="New Date & Time"
              error=""
            >
              <input
                type="datetime-local"
                value={rescheduleForm.scheduledAt}
                onChange={(e) => setRescheduleForm(prev => ({ ...prev, scheduledAt: e.target.value }))}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
                min={new Date().toISOString().slice(0, 16)}
              />
            </FormField>

            <div className="flex justify-between pt-4">
              <Button
                variant="danger"
                onClick={() => handleCancelInterview(selectedInterview)}
              >
                Cancel Interview
              </Button>
              <div className="flex space-x-3">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setShowRescheduleModal(false);
                    setSelectedInterview(null);
                  }}
                >
                  Close
                </Button>
                <Button onClick={handleRescheduleInterview}>
                  Reschedule
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default CalendarPage;