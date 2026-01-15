import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { useApplicantStore } from '../../stores/applicantStore';
import { Badge } from '../../components/ui/Badge';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Loader } from '../../components/ui/Loader';
import { InterviewReminder } from '../../components/applicant/InterviewReminder';
import { mockApiService } from '../../services';
import type { Applicant, Message, PipelineState, MessageType, Interview } from '../../types';

// Simple mock messages for dashboard - in a real app this would come from the API
const mockDashboardMessages: Message[] = [
  {
    id: '1',
    applicantId: 'any',
    type: 'info' as MessageType,
    title: 'Application Update',
    content: 'Your application is progressing well. Keep up the good work!',
    isRead: false,
    sentBy: 'staff_001',
    sentAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: '2',
    applicantId: 'any',
    type: 'warning' as MessageType,
    title: 'Action Required',
    content: 'Please provide additional information about your sports achievements.',
    isRead: false,
    sentBy: 'staff_002',
    sentAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  }
];

interface PendingItem {
  id: string;
  title: string;
  description: string;
  type: 'document' | 'interview' | 'form' | 'action';
  urgent?: boolean;
}

interface DashboardProps {
  className?: string;
}

export const ApplicantDashboard: React.FC<DashboardProps> = ({ className = '' }) => {
  const { user } = useAuthStore();
  const { applicants, isLoading, fetchApplicants } = useApplicantStore();
  const [currentApplicant, setCurrentApplicant] = useState<Applicant | null>(null);
  const [applicantMessages, setApplicantMessages] = useState<Message[]>([]);
  const [upcomingInterview, setUpcomingInterview] = useState<Interview | null>(null);

  // Find the current applicant based on the logged-in user
  useEffect(() => {
    const loadApplicantData = async () => {
      if (user && applicants.length > 0) {
        // For demo purposes, we'll use the first applicant or find by email match
        const applicant = applicants.find(a => a.email === user.email) || applicants[0];
        setCurrentApplicant(applicant);
        
        // Get messages for this applicant (using mock data for now)
        if (applicant) {
          const msgs = mockDashboardMessages.filter(m => m.applicantId === applicant.id || m.applicantId === 'any');
          setApplicantMessages(msgs);

          // Load upcoming interviews
          try {
            const interviewsResponse = await mockApiService.getInterviews(applicant.id);
            if (interviewsResponse.success && interviewsResponse.data.length > 0) {
              // Get the most recent scheduled interview
              const scheduledInterview = interviewsResponse.data
                .filter(i => i.status === 'scheduled' && new Date(i.scheduledAt) > new Date())
                .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime())[0];
              
              setUpcomingInterview(scheduledInterview || null);
            }
          } catch (error) {
            console.error('Error loading interviews:', error);
          }
        }
      }
    };

    loadApplicantData();
  }, [user, applicants]);

  // Fetch applicants on mount
  useEffect(() => {
    if (applicants.length === 0) {
      fetchApplicants();
    }
  }, [applicants.length, fetchApplicants]);

  // Calculate application progress based on pipeline state
  const getApplicationProgress = (state: PipelineState): number => {
    const stateProgress: Record<PipelineState, number> = {
      'Nuevo': 10,
      'En revisión': 25,
      'Docs incompletos': 40,
      'Preseleccionado': 60,
      'Entrevista agendada': 75,
      'Evaluación final': 90,
      'Aceptado': 100,
      'Rechazado': 0,
      'En espera': 50
    };
    return stateProgress[state] || 0;
  };

  // Get status badge variant based on pipeline state
  const getStatusVariant = (state: PipelineState): 'default' | 'success' | 'warning' | 'error' => {
    switch (state) {
      case 'Aceptado':
        return 'success';
      case 'Rechazado':
        return 'error';
      case 'Docs incompletos':
      case 'En espera':
        return 'warning';
      default:
        return 'default';
    }
  };

  // Generate pending items based on application state
  const getPendingItems = (applicant: Applicant): PendingItem[] => {
    const items: PendingItem[] = [];

    // Check for incomplete documents
    if (applicant.pipelineState === 'Docs incompletos' || applicant.documentIds.length < 3) {
      items.push({
        id: 'documents',
        title: 'Upload Missing Documents',
        description: 'Complete your document submission to proceed with your application',
        type: 'document',
        urgent: true
      });
    }

    // Check for interview scheduling
    if (applicant.pipelineState === 'Entrevista agendada' && applicant.interviewIds.length === 0) {
      items.push({
        id: 'interview',
        title: 'Schedule Your Interview',
        description: 'Book your interview slot to continue the application process',
        type: 'interview',
        urgent: true
      });
    }

    // Check for incomplete application
    if (applicant.pipelineState === 'Nuevo' || !applicant.submittedAt) {
      items.push({
        id: 'application',
        title: 'Complete Your Application',
        description: 'Finish filling out all required application sections',
        type: 'form',
        urgent: false
      });
    }

    // Check for additional information requests
    const hasInfoRequest = applicantMessages.some(m => 
      m.type === 'warning' && m.title.toLowerCase().includes('additional')
    );
    if (hasInfoRequest) {
      items.push({
        id: 'additional-info',
        title: 'Provide Additional Information',
        description: 'Staff has requested additional information for your application',
        type: 'action',
        urgent: true
      });
    }

    return items;
  };

  // Get personalized messages from staff (unread messages)
  const getPersonalizedMessages = (): Message[] => {
    return applicantMessages
      .filter(m => !m.isRead && m.sentBy !== 'system')
      .sort((a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime())
      .slice(0, 3); // Show only the 3 most recent
  };

  if (isLoading) {
    return (
      <div className={`flex items-center justify-center min-h-96 ${className}`}>
        <Loader size="lg" />
      </div>
    );
  }

  if (!currentApplicant) {
    return (
      <div className={`text-center py-12 ${className}`}>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">No Application Found</h2>
        <p className="text-gray-600 mb-6">We couldn't find your application. Please contact support if you believe this is an error.</p>
        <Button variant="primary">Contact Support</Button>
      </div>
    );
  }

  const progress = getApplicationProgress(currentApplicant.pipelineState);
  const pendingItems = getPendingItems(currentApplicant);
  const personalizedMessages = getPersonalizedMessages();

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Interview Reminder */}
      {upcomingInterview && (
        <InterviewReminder interview={upcomingInterview} />
      )}

      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-violet-50 to-purple-50 rounded-lg p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Welcome back, {currentApplicant.firstName}!
        </h1>
        <p className="text-gray-600">
          Here's an overview of your application to {currentApplicant.campus} campus for the {currentApplicant.programType} program.
        </p>
      </div>

      {/* Application Status Card */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Application Status</h2>
          <Badge variant={getStatusVariant(currentApplicant.pipelineState)}>
            {currentApplicant.pipelineState}
          </Badge>
        </div>
        
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Progress</span>
            <span className="text-sm text-gray-500">{progress}%</span>
          </div>
          <ProgressBar 
            value={progress} 
            className="h-3"
            color={progress === 100 ? 'success' : progress > 50 ? 'primary' : 'warning'}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-gray-500">Campus:</span>
            <p className="font-medium">{currentApplicant.campus}</p>
          </div>
          <div>
            <span className="text-gray-500">Program:</span>
            <p className="font-medium">{currentApplicant.programType}</p>
          </div>
          <div>
            <span className="text-gray-500">Application Score:</span>
            <p className="font-medium">
              {currentApplicant.applicationScore ? `${currentApplicant.applicationScore}/100` : 'Pending'}
            </p>
          </div>
        </div>
      </Card>

      {/* Pending Items Checklist */}
      {pendingItems.length > 0 && (
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Action Items ({pendingItems.length})
          </h2>
          <div className="space-y-3">
            {pendingItems.map((item) => (
              <div 
                key={item.id}
                className={`flex items-start space-x-3 p-3 rounded-lg border ${
                  item.urgent 
                    ? 'border-red-200 bg-red-50' 
                    : 'border-gray-200 bg-gray-50'
                }`}
              >
                <div className="flex-shrink-0 mt-1">
                  <div className={`w-2 h-2 rounded-full ${
                    item.urgent ? 'bg-red-500' : 'bg-yellow-500'
                  }`} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium text-gray-900">
                    {item.title}
                    {item.urgent && (
                      <span className="ml-2 text-xs text-red-600 font-medium">URGENT</span>
                    )}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4">
        {currentApplicant.pipelineState === 'Nuevo' || !currentApplicant.submittedAt ? (
          <Button variant="primary" size="lg" className="flex-1">
            Continue Application
          </Button>
        ) : null}
        
        {currentApplicant.pipelineState === 'Entrevista agendada' && (
          <Button variant="primary" size="lg" className="flex-1">
            Schedule Interview
          </Button>
        )}
        
        {currentApplicant.pipelineState === 'Docs incompletos' && (
          <Button variant="primary" size="lg" className="flex-1">
            Upload Documents
          </Button>
        )}
        
        <Button variant="secondary" size="lg" className="flex-1">
          View Full Application
        </Button>
      </div>

      {/* Personalized Messages from Staff */}
      {personalizedMessages.length > 0 && (
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Messages from Staff
          </h2>
          <div className="space-y-4">
            {personalizedMessages.map((message) => (
              <div 
                key={message.id}
                className={`p-4 rounded-lg border-l-4 ${
                  message.type === 'success' ? 'border-green-400 bg-green-50' :
                  message.type === 'warning' ? 'border-yellow-400 bg-yellow-50' :
                  message.type === 'error' ? 'border-red-400 bg-red-50' :
                  'border-blue-400 bg-blue-50'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-sm font-medium text-gray-900">
                      {message.title}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {message.content}
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      {new Date(message.sentAt).toLocaleDateString()} at{' '}
                      {new Date(message.sentAt).toLocaleTimeString([], { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </p>
                  </div>
                  <Badge variant="default" className="ml-3">
                    New
                  </Badge>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-gray-200">
            <Button variant="secondary" size="sm">
              View All Messages
            </Button>
          </div>
        </Card>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 text-center">
          <div className="text-2xl font-bold text-violet-600">
            {currentApplicant.documentIds.length}
          </div>
          <div className="text-sm text-gray-600">Documents Uploaded</div>
        </Card>
        
        <Card className="p-4 text-center">
          <div className="text-2xl font-bold text-violet-600">
            {currentApplicant.interviewIds.length}
          </div>
          <div className="text-sm text-gray-600">Interviews Scheduled</div>
        </Card>
        
        <Card className="p-4 text-center">
          <div className="text-2xl font-bold text-violet-600">
            {Math.floor((new Date().getTime() - new Date(currentApplicant.createdAt).getTime()) / (1000 * 60 * 60 * 24))}
          </div>
          <div className="text-sm text-gray-600">Days Since Applied</div>
        </Card>
      </div>
    </div>
  );
};

export default ApplicantDashboard;