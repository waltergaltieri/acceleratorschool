import React, { useState, useEffect, useMemo } from 'react';
import { Calendar } from '../ui/Calendar';
import type { TimeSlot } from '../ui/Calendar';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { InterviewReminder } from './InterviewReminder';
import { useApplicantStore } from '../../stores/applicantStore';
import { useAuthStore } from '../../stores/authStore';
import { useToasts } from '../../stores/uiStore';
import { mockApiService } from '../../services';
import type { Interview } from '../../types';

export interface InterviewSchedulerProps {
  className?: string;
}

export const InterviewScheduler: React.FC<InterviewSchedulerProps> = ({
  className = ''
}) => {
  const { user } = useAuthStore();
  const { selectedApplicant, updateApplicant } = useApplicantStore();
  const { addToast } = useToasts();

  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [existingInterview, setExistingInterview] = useState<Interview | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

  // Get current applicant (for applicant portal) or selected applicant (for admin portal)
  const currentApplicant = user?.role === 'Applicant' ? 
    // In a real app, we'd get the current applicant from auth
    selectedApplicant : 
    selectedApplicant;

  // Generate mock available time slots
  const generateAvailableSlots = useMemo(() => {
    const slots: TimeSlot[] = [];
    const today = new Date();
    
    // Generate slots for the next 30 days
    for (let i = 1; i <= 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      
      // Skip weekends
      if (date.getDay() === 0 || date.getDay() === 6) continue;
      
      // Generate time slots for each day (9 AM to 5 PM, 1-hour slots)
      const timeSlots = [
        { start: '09:00', end: '10:00' },
        { start: '10:00', end: '11:00' },
        { start: '11:00', end: '12:00' },
        { start: '14:00', end: '15:00' },
        { start: '15:00', end: '16:00' },
        { start: '16:00', end: '17:00' }
      ];

      timeSlots.forEach((timeSlot) => {
        // Randomly make some slots unavailable (simulate booking)
        const isAvailable = Math.random() > 0.3;
        
        slots.push({
          id: `slot_${date.toISOString().split('T')[0]}_${timeSlot.start}`,
          date: new Date(date),
          startTime: timeSlot.start,
          endTime: timeSlot.end,
          isAvailable
        });
      });
    }
    
    return slots;
  }, []);

  // Load existing interview and available slots
  useEffect(() => {
    if (!currentApplicant) return;

    const loadInterviewData = async () => {
      setIsLoading(true);
      
      try {
        // Load existing interviews
        const interviewsResponse = await mockApiService.getInterviews(currentApplicant.id);
        if (interviewsResponse.success && interviewsResponse.data.length > 0) {
          // Get the most recent scheduled interview
          const scheduledInterview = interviewsResponse.data
            .filter(i => i.status === 'scheduled')
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
          
          setExistingInterview(scheduledInterview || null);
        }

        // Set available slots
        setAvailableSlots(generateAvailableSlots);
      } catch (error) {
        console.error('Error loading interview data:', error);
        addToast({
          type: 'error',
          title: 'Error',
          message: 'Failed to load interview information',
          createdAt: new Date().toISOString()
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadInterviewData();
  }, [currentApplicant, generateAvailableSlots, addToast]);

  const handleSlotSelect = (slot: TimeSlot) => {
    if (!slot.isAvailable) return;
    setSelectedSlot(slot);
  };

  const handleScheduleInterview = async () => {
    if (!selectedSlot || !currentApplicant) return;

    setIsLoading(true);
    
    try {
      const interviewData = {
        scheduledAt: new Date(
          selectedSlot.date.getFullYear(),
          selectedSlot.date.getMonth(),
          selectedSlot.date.getDate(),
          parseInt(selectedSlot.startTime.split(':')[0]),
          parseInt(selectedSlot.startTime.split(':')[1])
        ).toISOString(),
        duration: 45,
        interviewerName: 'Sarah Johnson',
        interviewerId: 'staff_001'
      };

      const response = await mockApiService.scheduleInterview(currentApplicant.id, interviewData);
      
      if (response.success) {
        setExistingInterview(response.data);
        setSelectedSlot(null);
        setShowConfirmModal(false);
        
        // Update applicant state if needed
        if (currentApplicant.pipelineState === 'Preseleccionado') {
          await updateApplicant(currentApplicant.id, {
            pipelineState: 'Entrevista agendada'
          });
        }

        addToast({
          type: 'success',
          title: 'Interview Scheduled',
          message: 'Your interview has been successfully scheduled!',
          createdAt: new Date().toISOString()
        });
      } else {
        throw new Error(response.message || 'Failed to schedule interview');
      }
    } catch (error) {
      console.error('Error scheduling interview:', error);
      addToast({
        type: 'error',
        title: 'Scheduling Failed',
        message: error instanceof Error ? error.message : 'Failed to schedule interview',
        createdAt: new Date().toISOString()
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRescheduleInterview = async () => {
    if (!selectedSlot || !existingInterview || !currentApplicant) return;

    setIsLoading(true);
    
    try {
      // Update existing interview
      const updatedInterview = {
        ...existingInterview,
        scheduledAt: new Date(
          selectedSlot.date.getFullYear(),
          selectedSlot.date.getMonth(),
          selectedSlot.date.getDate(),
          parseInt(selectedSlot.startTime.split(':')[0]),
          parseInt(selectedSlot.startTime.split(':')[1])
        ).toISOString(),
        status: 'rescheduled' as const,
        updatedAt: new Date().toISOString()
      };

      // For simplicity, we'll create a new interview record
      const interviewData = {
        scheduledAt: updatedInterview.scheduledAt,
        duration: 45,
        interviewerName: existingInterview.interviewerName || 'Sarah Johnson',
        interviewerId: existingInterview.interviewerId || 'staff_001'
      };

      const response = await mockApiService.scheduleInterview(currentApplicant.id, interviewData);
      
      if (response.success) {
        setExistingInterview(response.data);
        setSelectedSlot(null);
        setShowRescheduleModal(false);

        addToast({
          type: 'success',
          title: 'Interview Rescheduled',
          message: 'Your interview has been successfully rescheduled!',
          createdAt: new Date().toISOString()
        });
      } else {
        throw new Error(response.message || 'Failed to reschedule interview');
      }
    } catch (error) {
      console.error('Error rescheduling interview:', error);
      addToast({
        type: 'error',
        title: 'Rescheduling Failed',
        message: error instanceof Error ? error.message : 'Failed to reschedule interview',
        createdAt: new Date().toISOString()
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelInterview = async () => {
    if (!existingInterview || !currentApplicant) return;

    setIsLoading(true);
    
    try {
      // Update applicant to remove interview reference
      await updateApplicant(currentApplicant.id, {
        pipelineState: 'Preseleccionado' // Move back to preselected
      });

      setExistingInterview(null);
      setShowCancelModal(false);

      addToast({
        type: 'success',
        title: 'Interview Cancelled',
        message: 'Your interview has been cancelled successfully.',
        createdAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error cancelling interview:', error);
      addToast({
        type: 'error',
        title: 'Cancellation Failed',
        message: error instanceof Error ? error.message : 'Failed to cancel interview',
        createdAt: new Date().toISOString()
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatDateTime = (dateTime: string) => {
    const date = new Date(dateTime);
    return {
      date: date.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      }),
      time: date.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      })
    };
  };

  const isUpcoming = (dateTime: string) => {
    return new Date(dateTime) > new Date();
  };

  if (!currentApplicant) {
    return (
      <Card className={className}>
        <CardContent>
          <p className="text-gray-500 text-center py-8">
            No applicant selected
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={className}>
      {/* Interview Reminder */}
      {existingInterview && (
        <InterviewReminder interview={existingInterview} className="mb-6" />
      )}

      {/* Existing Interview Display */}
      {existingInterview && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Scheduled Interview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Badge variant={existingInterview.status === 'scheduled' ? 'success' : 'warning'}>
                    {existingInterview.status}
                  </Badge>
                  {isUpcoming(existingInterview.scheduledAt) && (
                    <Badge variant="info">Upcoming</Badge>
                  )}
                </div>
                
                <div className="space-y-1">
                  <p className="font-medium text-gray-900">
                    {formatDateTime(existingInterview.scheduledAt).date}
                  </p>
                  <p className="text-gray-600">
                    {formatDateTime(existingInterview.scheduledAt).time}
                  </p>
                  <p className="text-sm text-gray-500">
                    Duration: {existingInterview.duration} minutes
                  </p>
                  {existingInterview.interviewerName && (
                    <p className="text-sm text-gray-500">
                      Interviewer: {existingInterview.interviewerName}
                    </p>
                  )}
                </div>

                {existingInterview.meetingLink && (
                  <div className="pt-2">
                    <a
                      href={existingInterview.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center text-violet-600 hover:text-violet-700 text-sm font-medium"
                    >
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                      Join Meeting
                    </a>
                  </div>
                )}
              </div>

              <div className="flex space-x-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowRescheduleModal(true)}
                  disabled={isLoading}
                >
                  Reschedule
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setShowCancelModal(true)}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Schedule New Interview or Show Calendar for Rescheduling */}
      {(!existingInterview || showRescheduleModal) && (
        <Card>
          <CardHeader>
            <CardTitle>
              {existingInterview ? 'Reschedule Interview' : 'Schedule Interview'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-gray-600">
                Select an available time slot for your interview:
              </p>

              <Calendar
                availableSlots={availableSlots}
                selectedSlot={selectedSlot}
                onSlotSelect={handleSlotSelect}
              />

              {selectedSlot && (
                <div className="bg-violet-50 border border-violet-200 rounded-lg p-4">
                  <h4 className="font-medium text-violet-900 mb-2">Selected Time Slot</h4>
                  <p className="text-violet-700">
                    {selectedSlot.date.toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </p>
                  <p className="text-violet-700">
                    {selectedSlot.startTime} - {selectedSlot.endTime}
                  </p>
                </div>
              )}

              <div className="flex justify-end space-x-3">
                {showRescheduleModal && (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setShowRescheduleModal(false);
                      setSelectedSlot(null);
                    }}
                    disabled={isLoading}
                  >
                    Cancel
                  </Button>
                )}
                <Button
                  onClick={() => {
                    if (existingInterview) {
                      setShowRescheduleModal(true);
                    } else {
                      setShowConfirmModal(true);
                    }
                  }}
                  disabled={!selectedSlot || isLoading}
                  isLoading={isLoading}
                >
                  {existingInterview ? 'Reschedule Interview' : 'Schedule Interview'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Confirmation Modal */}
      <Modal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        title="Confirm Interview Scheduling"
      >
        <div className="space-y-4">
          <p>Are you sure you want to schedule your interview for:</p>
          
          {selectedSlot && (
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="font-medium">
                {selectedSlot.date.toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </p>
              <p className="text-gray-600">
                {selectedSlot.startTime} - {selectedSlot.endTime}
              </p>
            </div>
          )}

          <div className="flex justify-end space-x-3">
            <Button
              variant="secondary"
              onClick={() => setShowConfirmModal(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleScheduleInterview}
              disabled={isLoading}
              isLoading={isLoading}
            >
              Confirm Schedule
            </Button>
          </div>
        </div>
      </Modal>

      {/* Reschedule Confirmation Modal */}
      <Modal
        isOpen={showRescheduleModal && selectedSlot !== null}
        onClose={() => setShowRescheduleModal(false)}
        title="Confirm Interview Rescheduling"
      >
        <div className="space-y-4">
          <p>Are you sure you want to reschedule your interview to:</p>
          
          {selectedSlot && (
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="font-medium">
                {selectedSlot.date.toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </p>
              <p className="text-gray-600">
                {selectedSlot.startTime} - {selectedSlot.endTime}
              </p>
            </div>
          )}

          <div className="flex justify-end space-x-3">
            <Button
              variant="secondary"
              onClick={() => {
                setShowRescheduleModal(false);
                setSelectedSlot(null);
              }}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleRescheduleInterview}
              disabled={isLoading}
              isLoading={isLoading}
            >
              Confirm Reschedule
            </Button>
          </div>
        </div>
      </Modal>

      {/* Cancel Confirmation Modal */}
      <Modal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        title="Cancel Interview"
      >
        <div className="space-y-4">
          <p>Are you sure you want to cancel your scheduled interview?</p>
          <p className="text-sm text-gray-600">
            This action cannot be undone. You will need to schedule a new interview if you change your mind.
          </p>

          <div className="flex justify-end space-x-3">
            <Button
              variant="secondary"
              onClick={() => setShowCancelModal(false)}
              disabled={isLoading}
            >
              Keep Interview
            </Button>
            <Button
              variant="danger"
              onClick={handleCancelInterview}
              disabled={isLoading}
              isLoading={isLoading}
            >
              Cancel Interview
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default InterviewScheduler;