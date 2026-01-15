import React from 'react';
import { ApplicantDashboard } from './Dashboard';
import { StatusTimeline } from '../../components/applicant/StatusTimeline';
import { useAuthStore } from '../../stores/authStore';
import { useApplicantStore } from '../../stores/applicantStore';

export const ApplicantDashboardPage: React.FC = () => {
  const { user } = useAuthStore();
  const { applicants } = useApplicantStore();

  // Find the current applicant based on the logged-in user
  const currentApplicant = user && applicants.length > 0 
    ? applicants.find(a => a.email === user.email) || applicants[0]
    : null;

  return (
    <div className="space-y-8">
      {/* Main Dashboard */}
      <ApplicantDashboard />
      
      {/* Status Timeline */}
      {currentApplicant && (
        <StatusTimeline applicant={currentApplicant} />
      )}
    </div>
  );
};

export default ApplicantDashboardPage;