import React, { useEffect } from 'react';
import { DocumentManagement } from '../../components/applicant/DocumentManagement';
import { useAuthStore } from '../../stores/authStore';
import { useApplicantStore } from '../../stores/applicantStore';

export const DocumentManagementPage: React.FC = () => {
  const { user } = useAuthStore();
  const { getApplicant, setSelectedApplicant } = useApplicantStore();

  useEffect(() => {
    // If user is an applicant, load their own data
    if (user?.role === 'Applicant') {
      const loadApplicantData = async () => {
        const applicant = await getApplicant(user.id);
        if (applicant) {
          setSelectedApplicant(applicant);
        }
      };
      loadApplicantData();
    }
  }, [user, getApplicant, setSelectedApplicant]);

  return (
    <div className="max-w-4xl mx-auto">
      <DocumentManagement />
    </div>
  );
};

export default DocumentManagementPage;