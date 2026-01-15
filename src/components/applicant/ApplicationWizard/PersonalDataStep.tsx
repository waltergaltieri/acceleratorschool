import React from 'react';
import { FormField } from '../../ui/FormField';
import type { WizardStepProps } from '../../../types';

export const PersonalDataStep: React.FC<WizardStepProps> = ({
  data,
  updateData,
  errors
}) => {
  const personalInfo = data.personalInfo || {};

  const handleChange = (field: string, value: string) => {
    updateData({
      personalInfo: {
        ...personalInfo,
        [field]: value
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FormField
          label="First Name"
          required
          error={errors['personalInfo.firstName']}
        >
          <input
            type="text"
            value={personalInfo.firstName || ''}
            onChange={(e) => handleChange('firstName', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            placeholder="Enter your first name"
          />
        </FormField>

        <FormField
          label="Last Name"
          required
          error={errors['personalInfo.lastName']}
        >
          <input
            type="text"
            value={personalInfo.lastName || ''}
            onChange={(e) => handleChange('lastName', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            placeholder="Enter your last name"
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FormField
          label="Email Address"
          required
          error={errors['personalInfo.email']}
        >
          <input
            type="email"
            value={personalInfo.email || ''}
            onChange={(e) => handleChange('email', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            placeholder="Enter your email address"
          />
        </FormField>

        <FormField
          label="Phone Number"
          required
          error={errors['personalInfo.phone']}
        >
          <input
            type="tel"
            value={personalInfo.phone || ''}
            onChange={(e) => handleChange('phone', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            placeholder="Enter your phone number"
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FormField
          label="Date of Birth"
          required
          error={errors['personalInfo.dateOfBirth']}
        >
          <input
            type="date"
            value={personalInfo.dateOfBirth || ''}
            onChange={(e) => handleChange('dateOfBirth', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
          />
        </FormField>

        <FormField
          label="Nationality"
          required
          error={errors['personalInfo.nationality']}
        >
          <input
            type="text"
            value={personalInfo.nationality || ''}
            onChange={(e) => handleChange('nationality', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            placeholder="Enter your nationality"
          />
        </FormField>
      </div>

      <FormField
        label="Passport Number"
        error={errors['personalInfo.passportNumber']}
        helpText="Optional - required for international students"
      >
        <input
          type="text"
          value={personalInfo.passportNumber || ''}
          onChange={(e) => handleChange('passportNumber', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
          placeholder="Enter your passport number"
        />
      </FormField>
    </div>
  );
};