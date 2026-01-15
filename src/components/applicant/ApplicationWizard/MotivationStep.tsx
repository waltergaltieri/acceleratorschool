import React from 'react';
import { FormField } from '../../ui/FormField';
import type { WizardStepProps } from '../../../types';

export const MotivationStep: React.FC<WizardStepProps> = ({
  data,
  updateData,
  errors
}) => {
  const motivation = data.motivation || {};

  const handleChange = (field: string, value: string) => {
    updateData({
      motivation: {
        ...motivation,
        [field]: value
      }
    });
  };

  const getWordCount = (text: string): number => {
    return text.trim().split(/\s+/).filter(word => word.length > 0).length;
  };

  return (
    <div className="space-y-6">
      <div className="bg-violet-50 border border-violet-200 rounded-lg p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-violet-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-violet-800">
              Tell Us About Yourself
            </h3>
            <div className="mt-2 text-sm text-violet-700">
              <p>This is your opportunity to share your story and help us understand what drives you. Be authentic and specific.</p>
            </div>
          </div>
        </div>
      </div>

      <FormField
        label="Why are you interested in this program?"
        required
        error={errors['motivation.whyProgram']}
        helpText="Explain what attracts you to our program and how it aligns with your goals (150-300 words recommended)"
      >
        <div className="space-y-2">
          <textarea
            value={motivation.whyProgram || ''}
            onChange={(e) => handleChange('whyProgram', e.target.value)}
            rows={6}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent resize-vertical"
            placeholder="Share what motivates you to join our program. Consider mentioning specific aspects that appeal to you, how it fits your goals, and what you hope to achieve..."
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>Be specific and authentic in your response</span>
            <span>{getWordCount(motivation.whyProgram || '')} words</span>
          </div>
        </div>
      </FormField>

      <FormField
        label="What are your short-term and long-term goals?"
        required
        error={errors['motivation.goals']}
        helpText="Describe your academic, athletic, and personal goals for the next 2-5 years (150-300 words recommended)"
      >
        <div className="space-y-2">
          <textarea
            value={motivation.goals || ''}
            onChange={(e) => handleChange('goals', e.target.value)}
            rows={6}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent resize-vertical"
            placeholder="Describe your goals and aspirations. What do you want to achieve in the short term (1-2 years) and long term (3-5 years)? How will this program help you reach these goals?"
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>Include both academic and personal goals</span>
            <span>{getWordCount(motivation.goals || '')} words</span>
          </div>
        </div>
      </FormField>

      <FormField
        label="Additional Information"
        error={errors['motivation.additionalInfo']}
        helpText="Is there anything else you'd like us to know about you? (Optional - max 200 words)"
      >
        <div className="space-y-2">
          <textarea
            value={motivation.additionalInfo || ''}
            onChange={(e) => handleChange('additionalInfo', e.target.value)}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent resize-vertical"
            placeholder="Share any additional information that might be relevant to your application - unique experiences, challenges you've overcome, special circumstances, etc."
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>Optional - share anything else that's important</span>
            <span>{getWordCount(motivation.additionalInfo || '')} words</span>
          </div>
        </div>
      </FormField>

      {/* Writing Tips */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="text-sm font-medium text-gray-900 mb-2">Writing Tips</h4>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• Be specific and provide concrete examples</li>
          <li>• Show your personality and what makes you unique</li>
          <li>• Explain how our program fits into your larger goals</li>
          <li>• Proofread your responses before submitting</li>
          <li>• Be honest and authentic - we want to know the real you</li>
        </ul>
      </div>
    </div>
  );
};