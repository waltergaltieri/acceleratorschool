import React, { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Loader } from '../../components/ui/Loader';
import { useApplicantStore } from '../../stores/applicantStore';
import type { PipelineState, Interview } from '../../types';

const AdminDashboardPage: React.FC = () => {
  const { applicants, isLoading, fetchApplicants } = useApplicantStore();

  // Mock interviews data for today's interviews calculation
  const mockInterviews: Interview[] = [
    {
      id: '1',
      applicantId: 'app1',
      scheduledAt: new Date().toISOString(),
      duration: 60,
      status: 'scheduled',
      interviewerName: 'John Doe',
      interviewerId: 'staff1',
      meetingLink: 'https://meet.google.com/mock-1',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: '2',
      applicantId: 'app2',
      scheduledAt: new Date().toISOString(),
      duration: 45,
      status: 'scheduled',
      interviewerName: 'Jane Smith',
      interviewerId: 'staff2',
      meetingLink: 'https://meet.google.com/mock-2',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];

  useEffect(() => {
    if (applicants.length === 0) {
      fetchApplicants();
    }
  }, [applicants.length, fetchApplicants]);

  // Calculate KPIs
  const kpis = useMemo(() => {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    // Total applicants
    const totalApplicants = applicants.length;

    // Applicants by state
    const stateDistribution = applicants.reduce((acc, applicant) => {
      acc[applicant.pipelineState] = (acc[applicant.pipelineState] || 0) + 1;
      return acc;
    }, {} as Record<PipelineState, number>);

    // Interviews today
    const interviewsToday = mockInterviews.filter((interview: Interview) => {
      const interviewDate = new Date(interview.scheduledAt).toISOString().split('T')[0];
      return interviewDate === todayStr && interview.status === 'scheduled';
    }).length;

    // Mock conversion rate calculation (accepted / total submitted)
    const submittedApplicants = applicants.filter(a => a.submittedAt);
    const acceptedApplicants = applicants.filter(a => a.pipelineState === 'Aceptado');
    const conversionRate = submittedApplicants.length > 0 
      ? Math.round((acceptedApplicants.length / submittedApplicants.length) * 100)
      : 0;

    return {
      totalApplicants,
      stateDistribution,
      interviewsToday,
      conversionRate,
      submittedCount: submittedApplicants.length,
      acceptedCount: acceptedApplicants.length
    };
  }, [applicants]);

  // Get filtered lists
  const newApplicants = useMemo(() => {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    return applicants
      .filter(a => new Date(a.createdAt) >= sevenDaysAgo)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }, [applicants]);

  const pendingReviewApplicants = useMemo(() => {
    return applicants
      .filter(a => ['En revisión', 'Docs incompletos', 'Preseleccionado'].includes(a.pipelineState))
      .sort((a, b) => new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime())
      .slice(0, 5);
  }, [applicants]);

  const getStateColor = (state: PipelineState): 'default' | 'success' | 'warning' | 'error' => {
    switch (state) {
      case 'Aceptado':
        return 'success';
      case 'Rechazado':
        return 'error';
      case 'En revisión':
      case 'Preseleccionado':
      case 'Entrevista agendada':
        return 'warning';
      default:
        return 'default';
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
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600">Overview of applicant pipeline and key metrics</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {/* Total Applicants */}
          <Card className="p-4 sm:p-6 card-hover">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600">Total Applicants</p>
                <p className="text-2xl sm:text-3xl font-bold text-gray-900">{kpis.totalApplicants}</p>
              </div>
              <div className="p-2 sm:p-3 bg-blue-100 rounded-full flex-shrink-0">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
            </div>
          </Card>

          {/* Interviews Today */}
          <Card className="p-4 sm:p-6 card-hover">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600">Interviews Today</p>
                <p className="text-2xl sm:text-3xl font-bold text-gray-900">{kpis.interviewsToday}</p>
              </div>
              <div className="p-2 sm:p-3 bg-green-100 rounded-full flex-shrink-0">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
          </Card>

          {/* Conversion Rate */}
          <Card className="p-4 sm:p-6 card-hover">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600">Conversion Rate</p>
                <p className="text-2xl sm:text-3xl font-bold text-gray-900">{kpis.conversionRate}%</p>
                <p className="text-xs text-gray-500">{kpis.acceptedCount}/{kpis.submittedCount} accepted</p>
              </div>
              <div className="p-2 sm:p-3 bg-purple-100 rounded-full flex-shrink-0">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
          </Card>

          {/* Pipeline Distribution */}
          <Card className="p-4 sm:p-6 card-hover">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600">In Review</p>
                <p className="text-2xl sm:text-3xl font-bold text-gray-900">
                  {(kpis.stateDistribution['En revisión'] || 0) + (kpis.stateDistribution['Preseleccionado'] || 0)}
                </p>
                <p className="text-xs text-gray-500">Pending decisions</p>
              </div>
              <div className="p-2 sm:p-3 bg-yellow-100 rounded-full flex-shrink-0">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </Card>
        </div>

        {/* Pipeline State Distribution */}
        <Card className="p-4 sm:p-6">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Pipeline Distribution</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {Object.entries(kpis.stateDistribution).map(([state, count]) => (
              <div key={state} className="text-center">
                <Badge variant={getStateColor(state as PipelineState)} className="mb-2 text-xs">
                  {state}
                </Badge>
                <p className="text-xl sm:text-2xl font-bold text-gray-900">{count}</p>
                <p className="text-xs text-gray-500">
                  {kpis.totalApplicants > 0 ? Math.round((count / kpis.totalApplicants) * 100) : 0}%
                </p>
              </div>
            ))}
          </div>
        </Card>

        {/* Quick Lists */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* New Applicants */}
          <Card className="p-4 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900">New Applicants</h3>
              <Link to="/admin/applicants">
                <Button variant="secondary" size="sm" className="text-xs sm:text-sm">
                  View All
                </Button>
              </Link>
            </div>
            <div className="space-y-3">
              {newApplicants.length === 0 ? (
                <p className="text-gray-500 text-sm">No new applicants in the last 7 days</p>
              ) : (
                newApplicants.map((applicant) => (
                  <Link key={applicant.id} to={`/admin/applicants/${applicant.id}`}>
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-gray-900 truncate">
                          {applicant.firstName} {applicant.lastName}
                        </p>
                        <p className="text-sm text-gray-600 truncate">
                          {applicant.campus} • {applicant.programType}
                        </p>
                      </div>
                      <div className="text-right ml-4 flex-shrink-0">
                        <Badge variant={getStateColor(applicant.pipelineState)} className="text-xs">
                          {applicant.pipelineState}
                        </Badge>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(applicant.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </Card>

          {/* Pending Review */}
          <Card className="p-4 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900">Pending Review</h3>
              <Link to="/admin/applicants">
                <Button variant="secondary" size="sm" className="text-xs sm:text-sm">
                  View All
                </Button>
              </Link>
            </div>
            <div className="space-y-3">
              {pendingReviewApplicants.length === 0 ? (
                <p className="text-gray-500 text-sm">No applicants pending review</p>
              ) : (
                pendingReviewApplicants.map((applicant) => (
                  <Link key={applicant.id} to={`/admin/applicants/${applicant.id}`}>
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-gray-900 truncate">
                          {applicant.firstName} {applicant.lastName}
                        </p>
                        <p className="text-sm text-gray-600 truncate">
                          {applicant.campus} • {applicant.programType}
                        </p>
                        {applicant.applicationScore && (
                          <p className="text-sm text-blue-600 font-medium">
                            Score: {applicant.applicationScore}
                          </p>
                        )}
                      </div>
                      <div className="text-right ml-4 flex-shrink-0">
                        <Badge variant={getStateColor(applicant.pipelineState)} className="text-xs">
                          {applicant.pipelineState}
                        </Badge>
                        <p className="text-xs text-gray-500 mt-1">
                          Updated {new Date(applicant.updatedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </Card>
        </div>

        {/* Quick Navigation */}
        <Card className="p-4 sm:p-6">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            <Link to="/admin/applicants">
              <Button variant="secondary" className="h-16 sm:h-20 flex flex-col items-center justify-center w-full text-xs sm:text-sm">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 mb-1 sm:mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
                <span>Applicant Table</span>
              </Button>
            </Link>
            
            <Link to="/admin/pipeline">
              <Button variant="secondary" className="h-16 sm:h-20 flex flex-col items-center justify-center w-full text-xs sm:text-sm">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 mb-1 sm:mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
                </svg>
                <span>Pipeline Board</span>
              </Button>
            </Link>
            
            <Link to="/admin/calendar">
              <Button variant="secondary" className="h-16 sm:h-20 flex flex-col items-center justify-center w-full text-xs sm:text-sm">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 mb-1 sm:mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span>Calendar</span>
              </Button>
            </Link>
            
            <Button variant="secondary" className="h-16 sm:h-20 flex flex-col items-center justify-center text-xs sm:text-sm">
              <svg className="w-5 h-5 sm:w-6 sm:h-6 mb-1 sm:mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>Settings</span>
            </Button>
          </div>
        </Card>
    </div>
  );
};

export default AdminDashboardPage;