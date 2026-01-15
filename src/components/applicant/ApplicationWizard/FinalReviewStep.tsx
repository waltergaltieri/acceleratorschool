import React from 'react';
import { Badge } from '../../ui/Badge';
import { Card } from '../../ui/Card';
import type { WizardStepProps } from '../../../types';

export const FinalReviewStep: React.FC<WizardStepProps> = ({
  data,
  errors
}) => {
  const hasErrors = Object.keys(errors).length > 0;

  const renderPersonalInfo = () => {
    const info = data.personalInfo || {};
    return (
      <Card className="p-4">
        <h3 className="text-lg font-medium text-gray-900 mb-3">Personal Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-500">Name:</span>
            <p className="font-medium">{info.firstName} {info.lastName}</p>
          </div>
          <div>
            <span className="text-gray-500">Email:</span>
            <p className="font-medium">{info.email}</p>
          </div>
          <div>
            <span className="text-gray-500">Phone:</span>
            <p className="font-medium">{info.phone}</p>
          </div>
          <div>
            <span className="text-gray-500">Date of Birth:</span>
            <p className="font-medium">{info.dateOfBirth ? new Date(info.dateOfBirth).toLocaleDateString() : 'Not provided'}</p>
          </div>
          <div>
            <span className="text-gray-500">Nationality:</span>
            <p className="font-medium">{info.nationality}</p>
          </div>
          {info.passportNumber && (
            <div>
              <span className="text-gray-500">Passport:</span>
              <p className="font-medium">{info.passportNumber}</p>
            </div>
          )}
        </div>
      </Card>
    );
  };

  const renderGuardianInfo = () => {
    const info = data.guardianInfo || {};
    if (!info.guardianName) return null;

    return (
      <Card className="p-4">
        <h3 className="text-lg font-medium text-gray-900 mb-3">Guardian Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-500">Name:</span>
            <p className="font-medium">{info.guardianName}</p>
          </div>
          <div>
            <span className="text-gray-500">Relationship:</span>
            <p className="font-medium">{info.guardianRelationship}</p>
          </div>
          <div>
            <span className="text-gray-500">Email:</span>
            <p className="font-medium">{info.guardianEmail}</p>
          </div>
          <div>
            <span className="text-gray-500">Phone:</span>
            <p className="font-medium">{info.guardianPhone}</p>
          </div>
        </div>
      </Card>
    );
  };

  const renderProgramSelection = () => {
    const selection = data.programSelection || {};
    return (
      <Card className="p-4">
        <h3 className="text-lg font-medium text-gray-900 mb-3">Program Selection</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-gray-500">Campus:</span>
            <p className="font-medium">{selection.campus}</p>
          </div>
          <div>
            <span className="text-gray-500">Program Type:</span>
            <p className="font-medium">{selection.programType}</p>
          </div>
          <div>
            <span className="text-gray-500">Start Date:</span>
            <p className="font-medium">{selection.preferredStartDate ? new Date(selection.preferredStartDate).toLocaleDateString() : 'Not specified'}</p>
          </div>
        </div>
      </Card>
    );
  };

  const renderAcademicProfile = () => {
    const profile = data.academicProfile || {};
    return (
      <Card className="p-4">
        <h3 className="text-lg font-medium text-gray-900 mb-3">Academic Profile</h3>
        <div className="space-y-3 text-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span className="text-gray-500">Current School:</span>
              <p className="font-medium">{profile.currentSchool || 'Not provided'}</p>
            </div>
            <div>
              <span className="text-gray-500">Grade/Year:</span>
              <p className="font-medium">{profile.currentGrade || 'Not provided'}</p>
            </div>
            <div>
              <span className="text-gray-500">GPA:</span>
              <p className="font-medium">{profile.gpa || 'Not provided'}</p>
            </div>
          </div>
          
          {profile.academicAchievements && profile.academicAchievements.length > 0 && (
            <div>
              <span className="text-gray-500">Academic Achievements:</span>
              <ul className="mt-1 space-y-1">
                {profile.academicAchievements.map((achievement: string, index: number) => (
                  <li key={index} className="text-sm">• {achievement}</li>
                ))}
              </ul>
            </div>
          )}
          
          {profile.languageSkills && profile.languageSkills.length > 0 && (
            <div>
              <span className="text-gray-500">Languages:</span>
              <div className="mt-1 flex flex-wrap gap-2">
                {profile.languageSkills.map((language: string, index: number) => (
                  <Badge key={index} variant="default">{language}</Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </Card>
    );
  };

  const renderSportsProfile = () => {
    const profile = data.sportsProfile || {};
    if (!profile.primarySport) return null;

    return (
      <Card className="p-4">
        <h3 className="text-lg font-medium text-gray-900 mb-3">Sports Profile</h3>
        <div className="space-y-3 text-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span className="text-gray-500">Primary Sport:</span>
              <p className="font-medium">{profile.primarySport}</p>
            </div>
            <div>
              <span className="text-gray-500">Level:</span>
              <p className="font-medium">{profile.sportLevel || 'Not specified'}</p>
            </div>
            <div>
              <span className="text-gray-500">Years Playing:</span>
              <p className="font-medium">{profile.yearsPlaying || 'Not specified'}</p>
            </div>
            <div>
              <span className="text-gray-500">Current Team:</span>
              <p className="font-medium">{profile.currentTeam || 'Not provided'}</p>
            </div>
          </div>
          
          {profile.coachContact && (
            <div>
              <span className="text-gray-500">Coach Contact:</span>
              <p className="font-medium">{profile.coachContact}</p>
            </div>
          )}
          
          {profile.achievements && profile.achievements.length > 0 && (
            <div>
              <span className="text-gray-500">Sports Achievements:</span>
              <ul className="mt-1 space-y-1">
                {profile.achievements.map((achievement: string, index: number) => (
                  <li key={index} className="text-sm">• {achievement}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </Card>
    );
  };

  const renderDocuments = () => {
    const documents = data.documents || {};
    const uploadedDocs = Object.entries(documents).filter(([_, doc]: [string, any]) => doc?.status === 'uploaded');
    
    return (
      <Card className="p-4">
        <h3 className="text-lg font-medium text-gray-900 mb-3">Documents</h3>
        {uploadedDocs.length > 0 ? (
          <div className="space-y-2">
            {uploadedDocs.map(([docType, doc]) => (
              <div key={docType} className="flex items-center justify-between text-sm">
                <span className="text-gray-700">{docType}</span>
                <div className="flex items-center space-x-2">
                  <span className="text-gray-500">{(doc as any).name}</span>
                  <Badge variant="success">Uploaded</Badge>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">No documents uploaded yet</p>
        )}
      </Card>
    );
  };

  const renderMotivation = () => {
    const motivation = data.motivation || {};
    return (
      <Card className="p-4">
        <h3 className="text-lg font-medium text-gray-900 mb-3">Motivation</h3>
        <div className="space-y-4 text-sm">
          {motivation.whyProgram && (
            <div>
              <span className="text-gray-500 font-medium">Why this program:</span>
              <p className="mt-1 text-gray-700">{motivation.whyProgram}</p>
            </div>
          )}
          
          {motivation.goals && (
            <div>
              <span className="text-gray-500 font-medium">Goals:</span>
              <p className="mt-1 text-gray-700">{motivation.goals}</p>
            </div>
          )}
          
          {motivation.additionalInfo && (
            <div>
              <span className="text-gray-500 font-medium">Additional Information:</span>
              <p className="mt-1 text-gray-700">{motivation.additionalInfo}</p>
            </div>
          )}
        </div>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {hasErrors && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">
                Please fix the following errors before submitting:
              </h3>
              <div className="mt-2 text-sm text-red-700">
                <ul className="list-disc list-inside space-y-1">
                  {Object.entries(errors).map(([field, error]) => (
                    <li key={field}>{String(error)}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-violet-50 border border-violet-200 rounded-lg p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-violet-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-violet-800">
              Review Your Application
            </h3>
            <div className="mt-2 text-sm text-violet-700">
              <p>Please review all the information below carefully. You can go back to any step to make changes before submitting.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {renderPersonalInfo()}
        {renderGuardianInfo()}
        {renderProgramSelection()}
        {renderAcademicProfile()}
        {renderSportsProfile()}
        {renderDocuments()}
        {renderMotivation()}
      </div>

      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="text-sm font-medium text-gray-900 mb-2">Next Steps</h4>
        <div className="text-sm text-gray-600 space-y-1">
          <p>• After submission, you'll receive a confirmation email</p>
          <p>• Our admissions team will review your application within 5-7 business days</p>
          <p>• You'll be notified of any missing documents or next steps</p>
          <p>• You can track your application status in your dashboard</p>
        </div>
      </div>
    </div>
  );
};