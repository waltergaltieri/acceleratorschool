import React from 'react';
import { FormField } from '../../ui/FormField';
import type { WizardStepProps, Campus, ProgramType } from '../../../types';

const CAMPUSES: Campus[] = ['Raleigh', 'Houston', 'Malaga', 'DC Metro', 'Orange County'];
const PROGRAM_TYPES: ProgramType[] = ['Soccer', 'Academics', 'Mixed'];

export const CampusProgramStep: React.FC<WizardStepProps> = ({
  data,
  updateData,
  errors
}) => {
  const programSelection = data.programSelection || {};

  const handleChange = (field: string, value: string) => {
    updateData({
      programSelection: {
        ...programSelection,
        [field]: value
      }
    });
  };

  return (
    <div className="space-y-6">
      <FormField
        label="Preferred Campus"
        required
        error={errors['programSelection.campus']}
        helpText="Select the campus where you'd like to study"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {CAMPUSES.map((campus) => (
            <label
              key={campus}
              className={`
                relative flex cursor-pointer rounded-lg border p-4 focus:outline-none
                ${programSelection.campus === campus
                  ? 'border-violet-600 bg-violet-50 ring-2 ring-violet-600'
                  : 'border-gray-300 bg-white hover:bg-gray-50'
                }
              `}
            >
              <input
                type="radio"
                name="campus"
                value={campus}
                checked={programSelection.campus === campus}
                onChange={(e) => handleChange('campus', e.target.value)}
                className="sr-only"
              />
              <div className="flex w-full items-center justify-between">
                <div className="flex items-center">
                  <div className="text-sm">
                    <div className="font-medium text-gray-900">{campus}</div>
                  </div>
                </div>
                {programSelection.campus === campus && (
                  <svg className="h-5 w-5 text-violet-600" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                )}
              </div>
            </label>
          ))}
        </div>
      </FormField>

      <FormField
        label="Program Type"
        required
        error={errors['programSelection.programType']}
        helpText="Choose the type of program that best fits your goals"
      >
        <div className="space-y-4">
          {PROGRAM_TYPES.map((programType) => (
            <label
              key={programType}
              className={`
                relative flex cursor-pointer rounded-lg border p-4 focus:outline-none
                ${programSelection.programType === programType
                  ? 'border-violet-600 bg-violet-50 ring-2 ring-violet-600'
                  : 'border-gray-300 bg-white hover:bg-gray-50'
                }
              `}
            >
              <input
                type="radio"
                name="programType"
                value={programType}
                checked={programSelection.programType === programType}
                onChange={(e) => handleChange('programType', e.target.value)}
                className="sr-only"
              />
              <div className="flex w-full items-center justify-between">
                <div className="flex items-center">
                  <div className="text-sm">
                    <div className="font-medium text-gray-900">{programType}</div>
                    <div className="text-gray-500">
                      {programType === 'Soccer' && 'Focus on soccer development with academic support'}
                      {programType === 'Academics' && 'Academic excellence with optional sports activities'}
                      {programType === 'Mixed' && 'Balanced approach combining academics and soccer'}
                    </div>
                  </div>
                </div>
                {programSelection.programType === programType && (
                  <svg className="h-5 w-5 text-violet-600" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                )}
              </div>
            </label>
          ))}
        </div>
      </FormField>

      <FormField
        label="Preferred Start Date"
        required
        error={errors['programSelection.preferredStartDate']}
        helpText="When would you like to begin the program?"
      >
        <input
          type="date"
          value={programSelection.preferredStartDate || ''}
          onChange={(e) => handleChange('preferredStartDate', e.target.value)}
          min={new Date().toISOString().split('T')[0]}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
        />
      </FormField>
    </div>
  );
};