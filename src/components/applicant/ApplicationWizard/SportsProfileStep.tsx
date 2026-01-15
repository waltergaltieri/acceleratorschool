import React, { useState } from 'react';
import { FormField } from '../../ui/FormField';
import { Button } from '../../ui/Button';
import type { WizardStepProps, SportLevel } from '../../../types';

const SPORT_LEVELS: SportLevel[] = ['Beginner', 'Intermediate', 'Advanced', 'Professional'];

export const SportsProfileStep: React.FC<WizardStepProps> = ({
  data,
  updateData,
  errors
}) => {
  const sportsProfile = data.sportsProfile || {};
  const [newAchievement, setNewAchievement] = useState('');

  const handleChange = (field: string, value: string | number | string[]) => {
    updateData({
      sportsProfile: {
        ...sportsProfile,
        [field]: value
      }
    });
  };

  const addAchievement = () => {
    if (newAchievement.trim()) {
      const achievements = sportsProfile.achievements || [];
      handleChange('achievements', [...achievements, newAchievement.trim()]);
      setNewAchievement('');
    }
  };

  const removeAchievement = (index: number) => {
    const achievements = sportsProfile.achievements || [];
    handleChange('achievements', achievements.filter((_: string, i: number) => i !== index));
  };

  // Check if this is a sports-focused program
  const programType = data.programSelection?.programType;
  const isSportsProgram = programType === 'Soccer' || programType === 'Mixed';

  return (
    <div className="space-y-6">
      {!isSportsProgram && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">
                Sports Information Optional
              </h3>
              <div className="mt-2 text-sm text-blue-700">
                <p>Since you selected the Academics program, sports information is optional but can help us understand your interests.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <FormField
        label="Primary Sport"
        required={isSportsProgram}
        error={errors['sportsProfile.primarySport']}
        helpText="What is your main sport?"
      >
        <input
          type="text"
          value={sportsProfile.primarySport || ''}
          onChange={(e) => handleChange('primarySport', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
          placeholder="e.g., Soccer, Basketball, Tennis"
        />
      </FormField>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FormField
          label="Sport Level"
          required={isSportsProgram && sportsProfile.primarySport}
          error={errors['sportsProfile.sportLevel']}
        >
          <select
            value={sportsProfile.sportLevel || ''}
            onChange={(e) => handleChange('sportLevel', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
          >
            <option value="">Select your level</option>
            {SPORT_LEVELS.map((level) => (
              <option key={level} value={level}>{level}</option>
            ))}
          </select>
        </FormField>

        <FormField
          label="Years Playing"
          error={errors['sportsProfile.yearsPlaying']}
          helpText="How many years have you been playing this sport?"
        >
          <input
            type="number"
            min="0"
            max="20"
            value={sportsProfile.yearsPlaying || ''}
            onChange={(e) => handleChange('yearsPlaying', e.target.value ? parseInt(e.target.value) : '')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            placeholder="e.g., 5"
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FormField
          label="Current Team"
          error={errors['sportsProfile.currentTeam']}
        >
          <input
            type="text"
            value={sportsProfile.currentTeam || ''}
            onChange={(e) => handleChange('currentTeam', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            placeholder="Enter your current team name"
          />
        </FormField>

        <FormField
          label="Coach Contact"
          error={errors['sportsProfile.coachContact']}
          helpText="Coach's name and contact information"
        >
          <input
            type="text"
            value={sportsProfile.coachContact || ''}
            onChange={(e) => handleChange('coachContact', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            placeholder="e.g., John Smith - john@email.com"
          />
        </FormField>
      </div>

      <FormField
        label="Sports Achievements"
        error={errors['sportsProfile.achievements']}
        helpText="Add any sports awards, championships, or notable achievements"
      >
        <div className="space-y-3">
          <div className="flex space-x-2">
            <input
              type="text"
              value={newAchievement}
              onChange={(e) => setNewAchievement(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addAchievement()}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
              placeholder="Enter a sports achievement"
            />
            <Button
              type="button"
              variant="secondary"
              onClick={addAchievement}
              disabled={!newAchievement.trim()}
            >
              Add
            </Button>
          </div>
          
          {sportsProfile.achievements && sportsProfile.achievements.length > 0 && (
            <div className="space-y-2">
              {sportsProfile.achievements.map((achievement: string, index: number) => (
                <div key={index} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-md">
                  <span className="text-sm text-gray-700">{achievement}</span>
                  <button
                    type="button"
                    onClick={() => removeAchievement(index)}
                    className="text-red-600 hover:text-red-800 text-sm"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </FormField>
    </div>
  );
};