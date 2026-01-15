import React, { useState } from 'react';
import type { MessageTemplate } from '../../types';
import { Button } from '../ui/Button';
import { FormField } from '../ui/FormField';
import { Modal } from '../ui/Modal';
import { Card } from '../ui/Card';
import { useTemplates } from '../../stores';

interface TemplatePreviewProps {
  template: MessageTemplate;
  isOpen: boolean;
  onClose: () => void;
}

const SAMPLE_VARIABLES: Record<string, string> = {
  name: 'John Smith',
  campus: 'Raleigh',
  program: 'Soccer',
  application_id: 'APP-2024-001',
  next_step: 'Please complete your document upload within 7 days.',
  interview_date: 'March 15, 2024',
  interview_time: '2:00 PM EST',
  interview_link: 'https://meet.google.com/abc-defg-hij',
  missing_documents: '• Academic Transcript\n• Sports Certificate\n• Medical Certificate'
};

export const TemplatePreview: React.FC<TemplatePreviewProps> = ({
  template,
  isOpen,
  onClose
}) => {
  const { previewTemplate } = useTemplates();
  const [customVariables, setCustomVariables] = useState<Record<string, string>>({});
  const [useCustomValues, setUseCustomValues] = useState(false);

  // Initialize custom variables with sample values
  React.useEffect(() => {
    if (template.variables) {
      const initialCustom: Record<string, string> = {};
      template.variables.forEach(variable => {
        initialCustom[variable] = SAMPLE_VARIABLES[variable] || `[${variable}]`;
      });
      setCustomVariables(initialCustom);
    }
  }, [template]);

  const handleCustomVariableChange = (variable: string, value: string) => {
    setCustomVariables(prev => ({
      ...prev,
      [variable]: value
    }));
  };

  const getPreviewData = () => {
    const variablesToUse = useCustomValues ? customVariables : SAMPLE_VARIABLES;
    return previewTemplate(template, variablesToUse);
  };

  const { subject, body } = getPreviewData();

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg">
      <div className="p-6">
        <h2 className="text-xl font-semibold mb-6">
          Template Preview: {template.name}
        </h2>

        <div className="space-y-6">
          {/* Variable Values */}
          {template.variables && template.variables.length > 0 && (
            <Card className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium">Variable Values</h3>
                <label className="flex items-center text-sm">
                  <input
                    type="checkbox"
                    checked={useCustomValues}
                    onChange={(e) => setUseCustomValues(e.target.checked)}
                    className="mr-2"
                  />
                  Use custom values
                </label>
              </div>

              {useCustomValues && (
                <div className="space-y-3">
                  {template.variables.map((variable) => (
                    <FormField
                      key={variable}
                      label={`{{${variable}}}`}
                    >
                      <input
                        type="text"
                        value={customVariables[variable] || ''}
                        onChange={(e) => handleCustomVariableChange(variable, e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder={`Enter value for ${variable}`}
                      />
                    </FormField>
                  ))}
                </div>
              )}

              {!useCustomValues && (
                <div className="text-sm text-gray-600">
                  Using sample values for preview. Check "Use custom values" to customize.
                </div>
              )}
            </Card>
          )}

          {/* Preview */}
          <div className="space-y-4">
            <h3 className="font-medium">Preview</h3>
            
            {/* Template Type Badge */}
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Type:</span>
              <span className={`px-2 py-1 text-xs rounded ${
                template.type === 'email' ? 'bg-blue-100 text-blue-800' :
                template.type === 'sms' ? 'bg-green-100 text-green-800' :
                'bg-purple-100 text-purple-800'
              }`}>
                {template.type.toUpperCase()}
              </span>
              <span className={`px-2 py-1 text-xs rounded ${
                template.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
              }`}>
                {template.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>

            {/* Subject Preview */}
            <Card className="p-4">
              <h4 className="font-medium text-sm text-gray-600 mb-2">Subject:</h4>
              <div className="font-medium">{subject}</div>
            </Card>

            {/* Body Preview */}
            <Card className="p-4">
              <h4 className="font-medium text-sm text-gray-600 mb-2">Body:</h4>
              <div className="whitespace-pre-wrap font-mono text-sm bg-gray-50 p-3 rounded border">
                {body}
              </div>
            </Card>
          </div>

          {/* Template Info */}
          <Card className="p-4 bg-blue-50">
            <h4 className="font-medium text-sm text-blue-800 mb-2">Template Information</h4>
            <div className="text-sm text-blue-700 space-y-1">
              <div><strong>ID:</strong> {template.id}</div>
              <div><strong>Variables:</strong> {template.variables?.length || 0} detected</div>
              {template.variables && template.variables.length > 0 && (
                <div>
                  <strong>Variable List:</strong> {template.variables.join(', ')}
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Actions */}
        <div className="flex justify-end mt-8">
          <Button
            variant="secondary"
            onClick={onClose}
          >
            Close Preview
          </Button>
        </div>
      </div>
    </Modal>
  );
};