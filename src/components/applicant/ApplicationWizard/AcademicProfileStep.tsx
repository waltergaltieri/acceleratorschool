import React, { useState } from 'react';
import { FormField } from '../../ui/FormField';
import { Button } from '../../ui/Button';
import type { WizardStepProps } from '../../../types';

export const AcademicProfileStep: React.FC<WizardStepProps> = ({
  data,
  updateData,
  errors
}) => {
  const academicProfile = data.academicProfile || {};
  const [newAchievement, setNewAchievement] = useState('');
  const [newLanguage, setNewLanguage] = useState('');

  const handleChange = (field: string, value: string | number | string[]) => {
    updateData({
      academicProfile: {
        ...academicProfile,
        [field]: value
      }
    });
  };

  const addAchievement = () => {
    if (newAchievement.trim()) {
      const achievements = academicProfile.academicAchievements || [];
      handleChange('academicAchievements', [...achievements, newAchievement.trim()]);
      setNewAchievement('');
    }
  };

  const removeAchievement = (index: number) => {
    const achievements = academicProfile.academicAchievements || [];
    handleChange('academicAchievements', achievements.filter((_: string, i: number) => i !== index));
  };

  const addLanguage = () => {
    if (newLanguage.trim()) {
      const languages = academicProfile.languageSkills || [];
      if (!languages.includes(newLanguage.trim())) {
        handleChange('languageSkills', [...languages, newLanguage.trim()]);
      }
      setNewLanguage('');
    }
  };

  const removeLanguage = (index: number) => {
    const languages = academicProfile.languageSkills || [];
    handleChange('languageSkills', languages.filter((_: string, i: number) => i !== index));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FormField
          label="Current School"
          error={errors['academicProfile.currentSchool']}
        >
          <input
            type="text"
            value={academicProfile.currentSchool || ''}
            onChange={(e) => handleChange('currentSchool', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            placeholder="Enter your current school name"
          />
        </FormField>

        <FormField
          label="Current Grade/Year"
          error={errors['academicProfile.currentGrade']}
        >
          <select
            value={academicProfile.currentGrade || ''}
            onChange={(e) => handleChange('currentGrade', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
          >
            <option value="">Select grade/year</option>
            <option value="9th Grade">9th Grade</option>
            <option value="10th Grade">10th Grade</option>
            <option value="11th Grade">11th Grade</option>
            <option value="12th Grade">12th Grade</option>
            <option value="1st Year University">1st Year University</option>
            <option value="2nd Year University">2nd Year University</option>
            <option value="Graduate">Graduate</option>
          </select>
        </FormField>
      </div>

      <FormField
        label="GPA (Grade Point Average)"
        error={errors['academicProfile.gpa']}
        helpText="Enter your GPA on a 4.0 scale, or leave blank if not applicable"
      >
        <input
          type="number"
          min="0"
          max="4.0"
          step="0.01"
          value={academicProfile.gpa || ''}
          onChange={(e) => handleChange('gpa', e.target.value ? parseFloat(e.target.value) : '')}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
          placeholder="e.g., 3.75"
        />
      </FormField>

      <FormField
        label="Academic Achievements"
        error={errors['academicProfile.academicAchievements']}
        helpText="Add any academic honors, awards, or notable achievements"
      >
        <div className="space-y-3">
          <div className="flex space-x-2">
            <input
              type="text"
              value={newAchievement}
              onChange={(e) => setNewAchievement(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addAchievement()}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
              placeholder="Enter an academic achievement"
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
          
          {academicProfile.academicAchievements && academicProfile.academicAchievements.length > 0 && (
            <div className="space-y-2">
              {academicProfile.academicAchievements.map((achievement: string, index: number) => (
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

      <FormField
        label="Language Skills"
        error={errors['academicProfile.languageSkills']}
        helpText="Add languages you speak (include proficiency level if desired)"
      >
        <div className="space-y-3">
          <div className="flex space-x-2">
            <input
              type="text"
              value={newLanguage}
              onChange={(e) => setNewLanguage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addLanguage()}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
              placeholder="e.g., Spanish (Native), English (Fluent)"
            />
            <Button
              type="button"
              variant="secondary"
              onClick={addLanguage}
              disabled={!newLanguage.trim()}
            >
              Add
            </Button>
          </div>
          
          {academicProfile.languageSkills && academicProfile.languageSkills.length > 0 && (
            <div className="space-y-2">
              {academicProfile.languageSkills.map((language: string, index: number) => (
                <div key={index} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-md">
                  <span className="text-sm text-gray-700">{language}</span>
                  <button
                    type="button"
                    onClick={() => removeLanguage(index)}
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