import React from 'react';
import { FormField } from '../../ui/FormField';
import { FileUpload } from '../../ui/FileUpload';
import { Badge } from '../../ui/Badge';
import type { WizardStepProps, DocumentType } from '../../../types';

// Required documents based on program type
const getRequiredDocuments = (programType?: string): DocumentType[] => {
  const baseDocuments: DocumentType[] = ['Passport', 'Birth Certificate', 'Academic Transcript'];
  
  if (programType === 'Soccer' || programType === 'Mixed') {
    return [...baseDocuments, 'Medical Certificate', 'Sports Certificate'];
  }
  
  return [...baseDocuments, 'Medical Certificate'];
};

const getOptionalDocuments = (): DocumentType[] => {
  return ['Recommendation Letter', 'Financial Statement', 'Other'];
};

export const DocumentsStep: React.FC<WizardStepProps> = ({
  data,
  updateData,
  errors
}) => {
  const programType = data.programSelection?.programType;
  const requiredDocuments = getRequiredDocuments(programType);
  const optionalDocuments = getOptionalDocuments();
  const documents = data.documents || {};

  const handleFileUpload = (documentType: DocumentType, files: File[]) => {
    const file = files[0]; // Take the first file
    updateData({
      documents: {
        ...documents,
        [documentType]: file ? {
          name: file.name,
          size: file.size,
          type: file.type,
          uploadedAt: new Date().toISOString(),
          status: 'uploaded' as const
        } : null
      }
    });
  };

  const getDocumentDescription = (docType: DocumentType): string => {
    const descriptions: Record<DocumentType, string> = {
      'Passport': 'Valid passport or national ID document',
      'Birth Certificate': 'Official birth certificate',
      'Academic Transcript': 'Most recent academic transcripts or report cards',
      'Medical Certificate': 'Medical clearance from a licensed physician',
      'Sports Certificate': 'Sports participation certificates or achievements',
      'Recommendation Letter': 'Letter of recommendation from teacher, coach, or mentor',
      'Financial Statement': 'Proof of financial capability (if applicable)',
      'Other': 'Any additional supporting documents'
    };
    return descriptions[docType] || '';
  };

  const getUploadedCount = (docTypes: DocumentType[]): number => {
    return docTypes.filter(docType => documents[docType]?.status === 'uploaded').length;
  };

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">
              Document Upload Information
            </h3>
            <div className="mt-2 text-sm text-blue-700">
              <p>Upload clear, high-quality scans or photos of your documents. Accepted formats: PDF, JPG, PNG (max 10MB per file).</p>
            </div>
          </div>
        </div>
      </div>

      {/* Required Documents */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">
            Required Documents
          </h3>
          <Badge variant={getUploadedCount(requiredDocuments) === requiredDocuments.length ? 'success' : 'warning'}>
            {getUploadedCount(requiredDocuments)} of {requiredDocuments.length} uploaded
          </Badge>
        </div>
        
        <div className="space-y-4">
          {requiredDocuments.map((docType) => (
            <FormField
              key={docType}
              label={docType}
              required
              error={errors[`documents.${docType}`]}
              helpText={getDocumentDescription(docType)}
            >
              <FileUpload
                onFileSelect={(files) => handleFileUpload(docType, files)}
                acceptedTypes={['.pdf', '.jpg', '.jpeg', '.png']}
                maxFileSize={10 * 1024 * 1024} // 10MB
                multiple={false}
                documentType={docType}
              />
            </FormField>
          ))}
        </div>
      </div>

      {/* Optional Documents */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">
            Optional Documents
          </h3>
          <Badge variant="default">
            {getUploadedCount(optionalDocuments)} uploaded
          </Badge>
        </div>
        
        <div className="space-y-4">
          {optionalDocuments.map((docType) => (
            <FormField
              key={docType}
              label={docType}
              helpText={getDocumentDescription(docType)}
            >
              <FileUpload
                onFileSelect={(files) => handleFileUpload(docType, files)}
                acceptedTypes={['.pdf', '.jpg', '.jpeg', '.png']}
                maxFileSize={10 * 1024 * 1024} // 10MB
                multiple={false}
                documentType={docType}
              />
            </FormField>
          ))}
        </div>
      </div>

      {/* Upload Summary */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="text-sm font-medium text-gray-900 mb-2">Upload Summary</h4>
        <div className="text-sm text-gray-600">
          <p>Required documents: {getUploadedCount(requiredDocuments)} of {requiredDocuments.length} uploaded</p>
          <p>Optional documents: {getUploadedCount(optionalDocuments)} uploaded</p>
          <p className="mt-2 text-xs">
            Note: You can continue with your application and upload missing documents later, 
            but all required documents must be submitted before final review.
          </p>
        </div>
      </div>
    </div>
  );
};