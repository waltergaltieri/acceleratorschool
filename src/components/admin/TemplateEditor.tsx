import React, { useState, useEffect } from 'react';
import type { MessageTemplate } from '../../types';
import { Button } from '../ui/Button';
import { FormField } from '../ui/FormField';
import { Modal } from '../ui/Modal';
import { Card } from '../ui/Card';

interface TemplateEditorProps {
  template?: MessageTemplate;
  isOpen: boolean;
  onClose: () => void;
  onSave: (template: Omit<MessageTemplate, 'id'> | MessageTemplate) => void;
}

const AVAILABLE_VARIABLES = [
  'name',
  'campus',
  'program',
  'application_id',
  'next_step',
  'interview_date',
  'interview_time',
  'interview_link',
  'missing_documents'
];

export const TemplateEditor: React.FC<TemplateEditorProps> = ({
  template,
  isOpen,
  onClose,
  onSave
}) => {
  const [formData, setFormData] = useState<Partial<MessageTemplate>>({
    name: '',
    subject: '',
    body: '',
    type: 'email',
    isActive: true,
    variables: []
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (template) {
      setFormData(template);
    } else {
      setFormData({
        name: '',
        subject: '',
        body: '',
        type: 'email',
        isActive: true,
        variables: []
      });
    }
    setErrors({});
  }, [template, isOpen]);

  const handleInputChange = (field: keyof MessageTemplate, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const insertVariable = (variable: string) => {
    const textarea = document.getElementById('template-body') as HTMLTextAreaElement;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const currentBody = formData.body || '';
      const newBody = currentBody.substring(0, start) + `{{${variable}}}` + currentBody.substring(end);
      
      setFormData(prev => ({ ...prev, body: newBody }));
      
      // Update variables list if not already included
      const currentVariables = formData.variables || [];
      if (!currentVariables.includes(variable)) {
        setFormData(prev => ({
          ...prev,
          variables: [...currentVariables, variable]
        }));
      }
      
      // Restore cursor position
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + variable.length + 4, start + variable.length + 4);
      }, 0);
    }
  };

  const detectVariables = (text: string): string[] => {
    const variableRegex = /{{(\w+)}}/g;
    const matches: string[] = [];
    let match;
    
    while ((match = variableRegex.exec(text)) !== null) {
      if (!matches.includes(match[1])) {
        matches.push(match[1]);
      }
    }
    
    return matches;
  };

  const handleBodyChange = (body: string) => {
    setFormData(prev => ({ ...prev, body }));
    
    // Auto-detect variables in the body
    const detectedVariables = [
      ...detectVariables(body),
      ...detectVariables(formData.subject || '')
    ];
    
    setFormData(prev => ({ ...prev, variables: detectedVariables }));
  };

  const handleSubjectChange = (subject: string) => {
    setFormData(prev => ({ ...prev, subject }));
    
    // Auto-detect variables in subject and body
    const detectedVariables = [
      ...detectVariables(subject),
      ...detectVariables(formData.body || '')
    ];
    
    setFormData(prev => ({ ...prev, variables: detectedVariables }));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name?.trim()) {
      newErrors.name = 'Template name is required';
    }

    if (!formData.subject?.trim()) {
      newErrors.subject = 'Subject is required';
    }

    if (!formData.body?.trim()) {
      newErrors.body = 'Body is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) return;

    const templateData = {
      ...formData,
      variables: formData.variables || []
    } as MessageTemplate;

    onSave(templateData);
    onClose();
  };

  const handleCancel = () => {
    setFormData({
      name: '',
      subject: '',
      body: '',
      type: 'email',
      isActive: true,
      variables: []
    });
    setErrors({});
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleCancel} size="lg">
      <div className="p-6">
        <h2 className="text-xl font-semibold mb-6">
          {template ? 'Edit Template' : 'Create New Template'}
        </h2>

        <div className="space-y-6">
          {/* Template Name */}
          <FormField
            label="Template Name"
            error={errors.name}
            required
          >
            <input
              type="text"
              value={formData.name || ''}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter template name"
            />
          </FormField>

          {/* Template Type */}
          <FormField label="Template Type">
            <select
              value={formData.type || 'email'}
              onChange={(e) => handleInputChange('type', e.target.value as 'email' | 'sms' | 'notification')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="email">Email</option>
              <option value="sms">SMS</option>
              <option value="notification">Notification</option>
            </select>
          </FormField>

          {/* Subject */}
          <FormField
            label="Subject"
            error={errors.subject}
            required
          >
            <input
              type="text"
              value={formData.subject || ''}
              onChange={(e) => handleSubjectChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter email subject"
            />
          </FormField>

          {/* Available Variables */}
          <Card className="p-4">
            <h3 className="font-medium mb-3">Available Variables</h3>
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_VARIABLES.map((variable) => (
                <button
                  key={variable}
                  type="button"
                  onClick={() => insertVariable(variable)}
                  className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded hover:bg-blue-200 transition-colors"
                >
                  {`{{${variable}}}`}
                </button>
              ))}
            </div>
            <p className="text-sm text-gray-600 mt-2">
              Click on a variable to insert it at the cursor position in the body.
            </p>
          </Card>

          {/* Body */}
          <FormField
            label="Message Body"
            error={errors.body}
            required
          >
            <textarea
              id="template-body"
              value={formData.body || ''}
              onChange={(e) => handleBodyChange(e.target.value)}
              rows={12}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
              placeholder="Enter the message body. Use {{variable}} syntax for dynamic content."
            />
          </FormField>

          {/* Detected Variables */}
          {formData.variables && formData.variables.length > 0 && (
            <Card className="p-4">
              <h3 className="font-medium mb-2">Detected Variables</h3>
              <div className="flex flex-wrap gap-2">
                {formData.variables.map((variable) => (
                  <span
                    key={variable}
                    className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded"
                  >
                    {`{{${variable}}}`}
                  </span>
                ))}
              </div>
            </Card>
          )}

          {/* Active Status */}
          <FormField label="Status">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={formData.isActive || false}
                onChange={(e) => handleInputChange('isActive', e.target.checked)}
                className="mr-2"
              />
              <span>Template is active</span>
            </label>
          </FormField>
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-3 mt-8">
          <Button
            variant="secondary"
            onClick={handleCancel}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSave}
          >
            {template ? 'Update Template' : 'Create Template'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};