import { eventHistoryService } from '../services/eventHistoryService';
import type { PipelineState, DocumentType } from '../types';

/**
 * Event Logger Utility
 * 
 * Provides convenient functions for logging common events throughout the application.
 * Ensures consistent event logging across all features.
 */

/**
 * Log application creation event
 */
export async function logApplicationCreated(
  applicantId: string,
  performedBy: string = 'system',
  metadata?: Record<string, any>
) {
  return eventHistoryService.createEvent(
    applicantId,
    'application_created',
    'Application Created',
    'New application submitted',
    performedBy,
    metadata
  );
}

/**
 * Log application update event
 */
export async function logApplicationUpdated(
  applicantId: string,
  updatedFields: string[],
  performedBy: string = 'system',
  metadata?: Record<string, any>
) {
  return eventHistoryService.createEvent(
    applicantId,
    'application_updated',
    'Application Updated',
    `Application information was modified: ${updatedFields.join(', ')}`,
    performedBy,
    { ...metadata, updatedFields }
  );
}

/**
 * Log pipeline state change event
 */
export async function logStateChanged(
  applicantId: string,
  oldState: PipelineState,
  newState: PipelineState,
  performedBy: string = 'system',
  metadata?: Record<string, any>
) {
  return eventHistoryService.createEvent(
    applicantId,
    'state_changed',
    'Status Changed',
    `Application status changed from "${oldState}" to "${newState}"`,
    performedBy,
    { ...metadata, oldState, newState }
  );
}

/**
 * Log document upload event
 */
export async function logDocumentUploaded(
  applicantId: string,
  documentType: DocumentType,
  documentName: string,
  performedBy: string,
  metadata?: Record<string, any>
) {
  return eventHistoryService.createEvent(
    applicantId,
    'document_uploaded',
    'Document Uploaded',
    `Document uploaded: ${documentType} (${documentName})`,
    performedBy,
    { ...metadata, documentType, documentName }
  );
}

/**
 * Log document approval event
 */
export async function logDocumentApproved(
  applicantId: string,
  documentType: DocumentType,
  documentName: string,
  reviewedBy: string,
  metadata?: Record<string, any>
) {
  return eventHistoryService.createEvent(
    applicantId,
    'document_approved',
    'Document Approved',
    `Document approved: ${documentType} (${documentName})`,
    reviewedBy,
    { ...metadata, documentType, documentName }
  );
}

/**
 * Log document rejection event
 */
export async function logDocumentRejected(
  applicantId: string,
  documentType: DocumentType,
  documentName: string,
  reason: string,
  reviewedBy: string,
  metadata?: Record<string, any>
) {
  return eventHistoryService.createEvent(
    applicantId,
    'document_rejected',
    'Document Rejected',
    `Document rejected: ${documentType} (${documentName}). Reason: ${reason}`,
    reviewedBy,
    { ...metadata, documentType, documentName, rejectionReason: reason }
  );
}

/**
 * Log interview scheduled event
 */
export async function logInterviewScheduled(
  applicantId: string,
  interviewerName: string,
  scheduledAt: string,
  performedBy: string = 'system',
  metadata?: Record<string, any>
) {
  const formattedDate = new Date(scheduledAt).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });

  return eventHistoryService.createEvent(
    applicantId,
    'interview_scheduled',
    'Interview Scheduled',
    `Interview scheduled with ${interviewerName} on ${formattedDate}`,
    performedBy,
    { ...metadata, interviewerName, scheduledAt }
  );
}

/**
 * Log interview completed event
 */
export async function logInterviewCompleted(
  applicantId: string,
  interviewerName: string,
  outcome?: string,
  performedBy: string = 'system',
  metadata?: Record<string, any>
) {
  const description = outcome
    ? `Interview completed with ${interviewerName}. Outcome: ${outcome}`
    : `Interview completed with ${interviewerName}`;

  return eventHistoryService.createEvent(
    applicantId,
    'interview_completed',
    'Interview Completed',
    description,
    performedBy,
    { ...metadata, interviewerName, outcome }
  );
}

/**
 * Log interview cancelled event
 */
export async function logInterviewCancelled(
  applicantId: string,
  interviewerName: string,
  reason?: string,
  performedBy: string = 'system',
  metadata?: Record<string, any>
) {
  const description = reason
    ? `Interview with ${interviewerName} cancelled. Reason: ${reason}`
    : `Interview with ${interviewerName} cancelled`;

  return eventHistoryService.createEvent(
    applicantId,
    'interview_cancelled',
    'Interview Cancelled',
    description,
    performedBy,
    { ...metadata, interviewerName, cancellationReason: reason }
  );
}

/**
 * Log message sent event
 */
export async function logMessageSent(
  applicantId: string,
  messageTitle: string,
  messageType: string,
  sentBy: string = 'system',
  metadata?: Record<string, any>
) {
  return eventHistoryService.createEvent(
    applicantId,
    'message_sent',
    'Message Sent',
    `Message sent: ${messageTitle}`,
    sentBy,
    { ...metadata, messageTitle, messageType }
  );
}

/**
 * Log internal note added event
 */
export async function logNoteAdded(
  applicantId: string,
  notePreview: string,
  addedBy: string,
  metadata?: Record<string, any>
) {
  return eventHistoryService.createEvent(
    applicantId,
    'note_added',
    'Note Added',
    `Internal note added: ${notePreview.substring(0, 100)}${notePreview.length > 100 ? '...' : ''}`,
    addedBy,
    metadata
  );
}

/**
 * Log bulk state change event for multiple applicants
 */
export async function logBulkStateChange(
  applicantIds: string[],
  newState: PipelineState,
  performedBy: string,
  metadata?: Record<string, any>
) {
  const promises = applicantIds.map(applicantId =>
    eventHistoryService.createEvent(
      applicantId,
      'state_changed',
      'Status Changed (Bulk)',
      `Application status changed to "${newState}" via bulk operation`,
      performedBy,
      { ...metadata, newState, bulkOperation: true }
    )
  );

  return Promise.all(promises);
}

/**
 * Log tag addition event
 */
export async function logTagsAdded(
  applicantId: string,
  tags: string[],
  performedBy: string,
  metadata?: Record<string, any>
) {
  return eventHistoryService.createEvent(
    applicantId,
    'application_updated',
    'Tags Added',
    `Tags added: ${tags.join(', ')}`,
    performedBy,
    { ...metadata, tags, action: 'tags_added' }
  );
}

/**
 * Log tag removal event
 */
export async function logTagsRemoved(
  applicantId: string,
  tags: string[],
  performedBy: string,
  metadata?: Record<string, any>
) {
  return eventHistoryService.createEvent(
    applicantId,
    'application_updated',
    'Tags Removed',
    `Tags removed: ${tags.join(', ')}`,
    performedBy,
    { ...metadata, tags, action: 'tags_removed' }
  );
}

/**
 * Log application submission event
 */
export async function logApplicationSubmitted(
  applicantId: string,
  performedBy: string,
  metadata?: Record<string, any>
) {
  return eventHistoryService.createEvent(
    applicantId,
    'application_updated',
    'Application Submitted',
    'Application was submitted for review',
    performedBy,
    { ...metadata, action: 'submitted' }
  );
}

/**
 * Log score update event
 */
export async function logScoreUpdated(
  applicantId: string,
  oldScore: number | undefined,
  newScore: number,
  performedBy: string,
  metadata?: Record<string, any>
) {
  const description = oldScore !== undefined
    ? `Application score updated from ${oldScore} to ${newScore}`
    : `Application score set to ${newScore}`;

  return eventHistoryService.createEvent(
    applicantId,
    'application_updated',
    'Score Updated',
    description,
    performedBy,
    { ...metadata, oldScore, newScore, action: 'score_updated' }
  );
}

/**
 * Export all logging functions
 */
export const eventLogger = {
  logApplicationCreated,
  logApplicationUpdated,
  logStateChanged,
  logDocumentUploaded,
  logDocumentApproved,
  logDocumentRejected,
  logInterviewScheduled,
  logInterviewCompleted,
  logInterviewCancelled,
  logMessageSent,
  logNoteAdded,
  logBulkStateChange,
  logTagsAdded,
  logTagsRemoved,
  logApplicationSubmitted,
  logScoreUpdated
};

export default eventLogger;
