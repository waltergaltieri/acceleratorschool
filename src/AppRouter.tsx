import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import { useUIStore } from './stores/uiStore';
import { ErrorBoundary, StorageQuotaWarning } from './components/shared';
import { ToastContainer } from './components/ui';
import { AdminLayout } from './components/layout/AdminLayout';
import { ApplicantLayout } from './components/layout/ApplicantLayout';
import TestPage from './pages/TestPage';

// Import page components
import { 
  ApplicantDashboardPage, 
  ApplicationWizardPage, 
  DocumentManagementPage, 
  InterviewSchedulingPage 
} from './pages/applicant';
import { 
  AdminDashboardPage, 
  ApplicantTablePage, 
  PipelineBoardPage, 
  ApplicantProfilePage, 
  CalendarPage, 
  TemplateManagementPage, 
  AdminSettingsPage 
} from './pages/admin';

// Portal Router Component - handles routing based on current portal
const PortalRouter: React.FC = () => {
  const { user } = useAuthStore();
  const { currentPortal } = useUIStore();
  const navigate = useNavigate();

  // Sync navigation when portal changes
  useEffect(() => {
    if (!user) return;

    // Navigate to appropriate portal home when portal switches
    if (currentPortal === 'Applicant') {
      if (!window.location.pathname.startsWith('/applicant')) {
        navigate('/applicant', { replace: true });
      }
    } else if (['Admin', 'Staff', 'Coordinator'].includes(currentPortal)) {
      if (!window.location.pathname.startsWith('/admin')) {
        navigate('/admin', { replace: true });
      }
    }
  }, [currentPortal, user, navigate]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Render routes based on current portal
  if (currentPortal === 'Applicant') {
    return (
      <ApplicantLayout>
        <Routes>
          <Route path="/applicant" element={<ApplicantDashboardPage />} />
          <Route path="/applicant/application" element={<ApplicationWizardPage />} />
          <Route path="/applicant/documents" element={<DocumentManagementPage />} />
          <Route path="/applicant/interview" element={<InterviewSchedulingPage />} />
          <Route path="*" element={<Navigate to="/applicant" replace />} />
        </Routes>
      </ApplicantLayout>
    );
  }

  // Admin/Staff/Coordinator portal
  return (
    <AdminLayout>
      <Routes>
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="/admin/applicants" element={<ApplicantTablePage />} />
        <Route path="/admin/applicants/:id" element={<ApplicantProfilePage />} />
        <Route path="/admin/pipeline" element={<PipelineBoardPage />} />
        <Route path="/admin/calendar" element={<CalendarPage />} />
        <Route path="/admin/templates" element={<TemplateManagementPage />} />
        <Route path="/admin/settings" element={<AdminSettingsPage />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </AdminLayout>
  );
};

// Login Component
const LoginPage: React.FC = () => {
  const { login, isLoading } = useAuthStore();
  const [email, setEmail] = React.useState('admin@accelerator.edu');
  const [password, setPassword] = React.useState('password123');
  const [error, setError] = React.useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      await login(email, password);
      navigate('/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    }
  };

  const handleQuickLogin = async (userEmail: string) => {
    setEmail(userEmail);
    setError('');

    try {
      await login(userEmail, 'password123');
      navigate(userEmail.includes('john.doe') ? '/applicant' : '/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-violet-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Accelerator School
          </h1>
          <p className="text-gray-600">Demo Portal Login</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-sm text-gray-600 mb-3">Quick Login:</p>
          <div className="space-y-2">
            <button
              onClick={() => handleQuickLogin('admin@accelerator.edu')}
              className="w-full text-left px-4 py-2 bg-blue-50 hover:bg-blue-100 rounded-md text-sm transition-colors"
            >
              <strong>Admin:</strong> admin@accelerator.edu
            </button>
            <button
              onClick={() => handleQuickLogin('staff@accelerator.edu')}
              className="w-full text-left px-4 py-2 bg-blue-50 hover:bg-blue-100 rounded-md text-sm transition-colors"
            >
              <strong>Staff:</strong> staff@accelerator.edu
            </button>
            <button
              onClick={() => handleQuickLogin('john.doe@email.com')}
              className="w-full text-left px-4 py-2 bg-violet-50 hover:bg-violet-100 rounded-md text-sm transition-colors"
            >
              <strong>Applicant:</strong> john.doe@email.com
            </button>
          </div>
          <div className="mt-3 text-xs text-gray-400 text-center">
            Password: <em>any password (3+ chars)</em>
          </div>
        </div>
      </div>
    </div>
  );
};

const AppRouter: React.FC = () => {
  const { isAuthenticated, user } = useAuthStore();
  const { setPortal } = useUIStore();

  // Initialize portal based on user role
  useEffect(() => {
    if (user) {
      // Set initial portal based on user role
      if (user.role === 'Applicant') {
        setPortal('Applicant');
      } else {
        setPortal(user.role);
      }
    }
  }, [user, setPortal]);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          {/* Test Page - Accessible without login */}
          <Route path="/test" element={<TestPage />} />

          {/* Login Route */}
          <Route 
            path="/login" 
            element={
              isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />
            } 
          />

          {/* Protected Routes */}
          <Route
            path="/*"
            element={
              isAuthenticated && user ? (
                <PortalRouter />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
        </Routes>

        {/* Global UI Components */}
        <ToastContainer />
        <StorageQuotaWarning threshold={80} />
      </BrowserRouter>
    </ErrorBoundary>
  );
};

export default AppRouter;