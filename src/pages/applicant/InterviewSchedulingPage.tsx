import React, { useEffect } from 'react';
import { InterviewScheduler } from '../../components/applicant/InterviewScheduler';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { useApplicantStore } from '../../stores/applicantStore';
import { useAuthStore } from '../../stores/authStore';

const InterviewSchedulingPage: React.FC = () => {
  const { user } = useAuthStore();
  const { applicants, fetchApplicants, setSelectedApplicant } = useApplicantStore();

  // For applicant portal, find the current user's application
  useEffect(() => {
    const loadApplicantData = async () => {
      if (applicants.length === 0) {
        await fetchApplicants();
      }

      // In a real app, we'd match by user ID or email
      // For demo purposes, we'll use the first applicant
      if (user?.role === 'Applicant' && applicants.length > 0) {
        const currentApplicant = applicants.find(a => a.email === user.email) || applicants[0];
        setSelectedApplicant(currentApplicant);
      }
    };

    loadApplicantData();
  }, [user, applicants, fetchApplicants, setSelectedApplicant]);

  const currentApplicant = user?.role === 'Applicant' ? 
    applicants.find(a => a.email === user?.email) || applicants[0] : 
    null;

  const canScheduleInterview = currentApplicant && 
    ['Preseleccionado', 'Entrevista agendada'].includes(currentApplicant.pipelineState);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Page Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Interview Scheduling</h1>
          <p className="text-gray-600 mt-1">
            Schedule or manage your admission interview
          </p>
        </div>

        {/* Application Status Check */}
        {currentApplicant && (
          <Card>
            <CardHeader>
              <CardTitle>Application Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-sm font-medium text-gray-700">Current Status:</span>
                    <Badge variant={
                      currentApplicant.pipelineState === 'Entrevista agendada' ? 'success' :
                      currentApplicant.pipelineState === 'Preseleccionado' ? 'warning' :
                      'default'
                    }>
                      {currentApplicant.pipelineState}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600">
                    {currentApplicant.pipelineState === 'Entrevista agendada' 
                      ? 'Your interview has been scheduled. You can reschedule or cancel if needed.'
                      : currentApplicant.pipelineState === 'Preseleccionado'
                      ? 'Congratulations! You have been preselected. Please schedule your interview.'
                      : 'Interview scheduling is not available at this time. Please complete your application first.'
                    }
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Interview Scheduling Interface */}
        {canScheduleInterview ? (
          <InterviewScheduler />
        ) : (
          <Card>
            <CardContent>
              <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 0V7a2 2 0 012-2h4a2 2 0 012 2v0M8 7v10a2 2 0 002 2h4a2 2 0 002-2V7m-6 0h6" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Interview Scheduling Not Available
                </h3>
                <p className="text-gray-600 mb-4">
                  {!currentApplicant 
                    ? 'Please complete your application first.'
                    : 'Interview scheduling will be available once your application has been reviewed and you have been preselected.'
                  }
                </p>
                {!currentApplicant && (
                  <div className="space-y-2">
                    <p className="text-sm text-gray-500">Next steps:</p>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Complete your application form</li>
                      <li>• Upload required documents</li>
                      <li>• Wait for application review</li>
                    </ul>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Help Section */}
        <Card>
          <CardHeader>
            <CardTitle>Need Help?</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <h4 className="font-medium text-gray-900">Interview Process</h4>
                <p className="text-sm text-gray-600">
                  Our interviews typically last 45 minutes and cover your academic background, 
                  sports experience, and goals for the program.
                </p>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Technical Requirements</h4>
                <p className="text-sm text-gray-600">
                  Interviews are conducted via video call. Please ensure you have a stable 
                  internet connection and a quiet environment.
                </p>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Rescheduling Policy</h4>
                <p className="text-sm text-gray-600">
                  You can reschedule your interview up to 24 hours before the scheduled time. 
                  Please contact us if you need to make changes within 24 hours.
                </p>
              </div>
              <div className="pt-2 border-t border-gray-200">
                <p className="text-sm text-gray-600">
                  Questions? Contact us at{' '}
                  <a href="mailto:admissions@acceleratorschool.com" className="text-violet-600 hover:text-violet-700">
                    admissions@acceleratorschool.com
                  </a>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
    </div>
  );
};

export default InterviewSchedulingPage;