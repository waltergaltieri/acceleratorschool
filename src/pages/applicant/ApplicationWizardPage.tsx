import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ApplicationWizard } from '../../components/applicant/ApplicationWizard';

export const ApplicationWizardPage: React.FC = () => {
  const navigate = useNavigate();

  const handleComplete = () => {
    // Navigate back to dashboard after successful submission
    navigate('/applicant/dashboard');
  };

  const handleSave = () => {
    // Navigate back to dashboard after saving
    navigate('/applicant/dashboard');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Application Form</h1>
          <p className="mt-2 text-gray-600">
            Complete your application to join our accelerator program. 
            Your progress is automatically saved as you go.
          </p>
        </div>

        <ApplicationWizard
          onComplete={handleComplete}
          onSave={handleSave}
          className="bg-white rounded-lg shadow-sm"
        />
      </div>
    </div>
  );
};

export default ApplicationWizardPage;