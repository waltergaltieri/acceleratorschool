import React, { useState } from 'react';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Modal } from '../ui/Modal';
import { FormField } from '../ui/FormField';
import { EventTimeline } from '../shared/EventTimeline';
import type { Applicant } from '../../types';
import { eventLogger } from '../../utils/eventLogger';

interface StatusTimelineProps {
  applicant: Applicant;
  className?: string;
}

export const StatusTimeline: React.FC<StatusTimelineProps> = ({ 
  applicant, 
  className = '' 
}) => {
  const [showAdditionalInfoModal, setShowAdditionalInfoModal] = useState(false);
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handle sending additional information
  const handleSendAdditionalInfo = async () => {
    if (!additionalInfo.trim()) return;

    setIsSubmitting(true);
    
    try {
      // Log the note being added
      await eventLogger.logNoteAdded(
        applicant.id,
        additionalInfo,
        applicant.id // Applicant is adding their own note
      );
      
      // Reset form and close modal
      setAdditionalInfo('');
      setShowAdditionalInfoModal(false);
      
      // Show success message (in a real app, this would be a toast)
      alert('Additional information sent successfully!');
      
    } catch (error) {
      console.error('Error sending additional info:', error);
      alert('Failed to send additional information. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={className}>
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">
            Application Timeline
          </h2>
          <Button 
            variant="secondary" 
            size="sm"
            onClick={() => setShowAdditionalInfoModal(true)}
          >
            Send Additional Info
          </Button>
        </div>

        {/* Use the new EventTimeline component */}
        <EventTimeline 
          applicantId={applicant.id}
          maxEvents={10}
          showFilters={false}
        />
      </Card>

      {/* Send Additional Info Modal */}
      <Modal
        isOpen={showAdditionalInfoModal}
        onClose={() => setShowAdditionalInfoModal(false)}
        title="Send Additional Information"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Use this form to send additional information or documents to the admissions team.
            This might include updated transcripts, additional achievements, or responses to specific requests.
          </p>
          
          <FormField
            label="Additional Information"
            error=""
            required
          >
            <textarea
              value={additionalInfo}
              onChange={(e) => setAdditionalInfo(e.target.value)}
              placeholder="Please describe the additional information you're providing..."
              rows={6}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent resize-none"
            />
          </FormField>
          
          <div className="flex justify-end space-x-3 pt-4">
            <Button
              variant="secondary"
              onClick={() => setShowAdditionalInfoModal(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleSendAdditionalInfo}
              disabled={!additionalInfo.trim() || isSubmitting}
            >
              {isSubmitting ? 'Sending...' : 'Send Information'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default StatusTimeline;