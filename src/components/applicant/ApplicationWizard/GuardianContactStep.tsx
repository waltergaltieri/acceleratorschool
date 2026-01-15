import React from 'react';
import { FormField } from '../../ui/FormField';
import type { WizardStepProps } from '../../../types';

export const GuardianContactStep: React.FC<WizardStepProps> = ({
  data,
  updateData,
  errors
}) => {
  const guardianInfo = data.guardianInfo || {};

  const handleChange = (field: string, value: string) => {
    updateData({
      guardianInfo: {
        ...guardianInfo,
        [field]: value
      }
    });
  };

  // Calculate age to determine if guardian info is required
  const dateOfBirth = data.personalInfo?.dateOfBirth;
  const isMinor = dateOfBirth ? 
    (new Date().getFullYear() - new Date(dateOfBirth).getFullYear()) < 18 : 
    false;

  return (
    <div className="space-y-6">
      {isMinor && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">
                Guardian Information Required
              </h3>
              <div className="mt-2 text-sm text-blue-700">
                <p>Since you are under 18, we need your guardian's contact information.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {!isMinor && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-gray-800">
                Guardian Information Optional
              </h3>
              <div className="mt-2 text-sm text-gray-700">
                <p>You can provide guardian information if you'd like us to keep them informed about your application.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FormField
          label="Guardian Name"
          required={isMinor}
          error={errors['guardianInfo.guardianName']}
        >
          <input
            type="text"
            value={guardianInfo.guardianName || ''}
            onChange={(e) => handleChange('guardianName', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            placeholder="Enter guardian's full name"
          />
        </FormField>

        <FormField
          label="Relationship"
          required={isMinor}
          error={errors['guardianInfo.guardianRelationship']}
        >
          <select
            value={guardianInfo.guardianRelationship || ''}
            onChange={(e) => handleChange('guardianRelationship', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
          >
            <option value="">Select relationship</option>
            <option value="Parent">Parent</option>
            <option value="Legal Guardian">Legal Guardian</option>
            <option value="Grandparent">Grandparent</option>
            <option value="Aunt/Uncle">Aunt/Uncle</option>
            <option value="Other">Other</option>
          </select>
        </FormField>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FormField
          label="Guardian Email"
          required={isMinor}
          error={errors['guardianInfo.guardianEmail']}
        >
          <input
            type="email"
            value={guardianInfo.guardianEmail || ''}
            onChange={(e) => handleChange('guardianEmail', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            placeholder="Enter guardian's email address"
          />
        </FormField>

        <FormField
          label="Guardian Phone"
          required={isMinor}
          error={errors['guardianInfo.guardianPhone']}
        >
          <input
            type="tel"
            value={guardianInfo.guardianPhone || ''}
            onChange={(e) => handleChange('guardianPhone', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            placeholder="Enter guardian's phone number"
          />
        </FormField>
      </div>
    </div>
  );
};