import type {
  Applicant,
  Document,
  Interview,
  Message,
  HistoryEvent,
  ApiResponse,
  DocumentType,
  DocumentStatus
} from '../types';
import { ErrorHandler, SafeStorage } from '../utils/errorHandler';
import { generateAllMockData } from '../mocks/mockData';

// ===== MOCK API SERVICE =====

export class MockApiService {
  private static readonly STORAGE_KEYS = {
    APPLICANTS: 'accelerator_applicants',
    DOCUMENTS: 'accelerator_documents',
    INTERVIEWS: 'accelerator_interviews',
    MESSAGES: 'accelerator_messages',
    HISTORY_EVENTS: 'accelerator_history_events',
    INITIALIZED: 'accelerator_data_initialized'
  };

  private static readonly ERROR_RATE = 0.05; // 5% error rate
  private static readonly MIN_DELAY = 300; // 300ms minimum delay
  private static readonly MAX_DELAY = 900; // 900ms maximum delay

  constructor() {
    this.initializeStorage();
  }

  // ===== INITIALIZATION =====

  private initializeStorage(): void {
    // Check if data has already been initialized
    const isInitialized = localStorage.getItem(MockApiService.STORAGE_KEYS.INITIALIZED);
    
    if (!isInitialized) {
      console.log('🔄 Initializing mock data for the first time...');
      
      // Generate all mock data
      const mockData = generateAllMockData();
      
      // Store in localStorage
      localStorage.setItem(MockApiService.STORAGE_KEYS.APPLICANTS, JSON.stringify(mockData.applicants));
      localStorage.setItem(MockApiService.STORAGE_KEYS.DOCUMENTS, JSON.stringify(mockData.documents));
      localStorage.setItem(MockApiService.STORAGE_KEYS.INTERVIEWS, JSON.stringify(mockData.interviews));
      localStorage.setItem(MockApiService.STORAGE_KEYS.MESSAGES, JSON.stringify(mockData.messages));
      localStorage.setItem(MockApiService.STORAGE_KEYS.HISTORY_EVENTS, JSON.stringify(mockData.historyEvents));
      
      // Mark as initialized
      localStorage.setItem(MockApiService.STORAGE_KEYS.INITIALIZED, 'true');
      
      console.log('✅ Mock data initialized successfully!');
      console.log(`   - ${mockData.applicants.length} applicants`);
      console.log(`   - ${mockData.documents.length} documents`);
      console.log(`   - ${mockData.interviews.length} interviews`);
      console.log(`   - ${mockData.messages.length} messages`);
      console.log(`   - ${mockData.historyEvents.length} history events`);
    } else {
      console.log('✅ Using existing mock data from localStorage');
    }
  }

  // ===== UTILITY METHODS =====

  private async simulateDelay(): Promise<void> {
    const delay = Math.random() * (MockApiService.MAX_DELAY - MockApiService.MIN_DELAY) + MockApiService.MIN_DELAY;
    return new Promise(resolve => setTimeout(resolve, delay));
  }

  private shouldSimulateError(): boolean {
    return Math.random() < MockApiService.ERROR_RATE;
  }

  private simulateTimeoutError(): ApiResponse<never> {
    return {
      success: false,
      message: 'Request timeout - please try again',
      errors: ['TIMEOUT_ERROR'],
      data: null as never
    };
  }

  private simulateValidationError(field: string): ApiResponse<never> {
    return {
      success: false,
      message: `Validation error: ${field} is required`,
      errors: [`VALIDATION_ERROR_${field.toUpperCase()}`],
      data: null as never
    };
  }

  private getFromStorage<T>(key: string): T[] {
    try {
      const data = SafeStorage.getItem<T[]>(key, []);
      return data || [];
    } catch (error) {
      const appError = ErrorHandler.parseError(error, `getFromStorage(${key})`);
      console.error('Error reading from storage:', appError);
      return [];
    }
  }

  private saveToStorage<T>(key: string, data: T[]): void {
    try {
      const result = SafeStorage.setItem(key, data);
      if (!result.success && result.error) {
        throw result.error;
      }
    } catch (error) {
      const appError = ErrorHandler.parseError(error, `saveToStorage(${key})`);
      console.error('Error saving to storage:', appError);
      
      // Re-throw with user-friendly message
      if (appError.type === 'STORAGE_QUOTA') {
        throw new Error('Storage is full. Please free up space and try again.');
      }
      throw new Error('Failed to save data. Please try again.');
    }
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2, 11);
  }

  private generateHistoryEvent(applicantId: string, type: string, description: string): HistoryEvent {
    return {
      id: this.generateId(),
      applicantId,
      type: type as any,
      title: type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      description,
      performedBy: 'system',
      performedAt: new Date().toISOString(),
      metadata: {
        timestamp: new Date().toISOString(),
        source: 'MockApiService'
      }
    };
  }

  // ===== API METHODS =====

  /**
   * Get all applicants with optional filtering
   */
  async getApplicants(filters?: {
    campus?: string[];
    programType?: string[];
    pipelineState?: string[];
    search?: string;
  }): Promise<ApiResponse<Applicant[]>> {
    await this.simulateDelay();

    if (this.shouldSimulateError()) {
      return this.simulateTimeoutError();
    }

    try {
      let applicants = this.getFromStorage<Applicant>(MockApiService.STORAGE_KEYS.APPLICANTS);

      // Apply filters if provided
      if (filters) {
        if (filters.campus && filters.campus.length > 0) {
          applicants = applicants.filter(a => filters.campus!.includes(a.campus));
        }
        if (filters.programType && filters.programType.length > 0) {
          applicants = applicants.filter(a => filters.programType!.includes(a.programType));
        }
        if (filters.pipelineState && filters.pipelineState.length > 0) {
          applicants = applicants.filter(a => filters.pipelineState!.includes(a.pipelineState));
        }
        if (filters.search) {
          const searchLower = filters.search.toLowerCase();
          applicants = applicants.filter(a => 
            a.firstName.toLowerCase().includes(searchLower) ||
            a.lastName.toLowerCase().includes(searchLower) ||
            a.email.toLowerCase().includes(searchLower)
          );
        }
      }

      return {
        success: true,
        data: applicants,
        message: `Retrieved ${applicants.length} applicants`
      };
    } catch (error) {
      return {
        success: false,
        data: [],
        message: 'Failed to retrieve applicants',
        errors: ['STORAGE_ERROR']
      };
    }
  }

  /**
   * Get a single applicant by ID
   */
  async getApplicant(id: string): Promise<ApiResponse<Applicant | null>> {
    await this.simulateDelay();

    if (!id) {
      return this.simulateValidationError('id');
    }

    if (this.shouldSimulateError()) {
      return this.simulateTimeoutError();
    }

    try {
      const applicants = this.getFromStorage<Applicant>(MockApiService.STORAGE_KEYS.APPLICANTS);
      const applicant = applicants.find(a => a.id === id);

      return {
        success: true,
        data: applicant || null,
        message: applicant ? 'Applicant found' : 'Applicant not found'
      };
    } catch (error) {
      return {
        success: false,
        data: null,
        message: 'Failed to retrieve applicant',
        errors: ['STORAGE_ERROR']
      };
    }
  }

  /**
   * Update an applicant
   */
  async updateApplicant(id: string, updates: Partial<Applicant>): Promise<ApiResponse<Applicant>> {
    await this.simulateDelay();

    if (!id) {
      return this.simulateValidationError('id');
    }

    if (this.shouldSimulateError()) {
      return this.simulateTimeoutError();
    }

    try {
      const applicants = this.getFromStorage<Applicant>(MockApiService.STORAGE_KEYS.APPLICANTS);
      const applicantIndex = applicants.findIndex(a => a.id === id);

      if (applicantIndex === -1) {
        return {
          success: false,
          data: null as never,
          message: 'Applicant not found',
          errors: ['NOT_FOUND']
        };
      }

      // Update the applicant
      const updatedApplicant = {
        ...applicants[applicantIndex],
        ...updates,
        updatedAt: new Date().toISOString()
      };

      applicants[applicantIndex] = updatedApplicant;
      this.saveToStorage(MockApiService.STORAGE_KEYS.APPLICANTS, applicants);

      // Create history event for significant updates
      if (updates.pipelineState && updates.pipelineState !== applicants[applicantIndex].pipelineState) {
        const historyEvent = this.generateHistoryEvent(
          id,
          'state_changed',
          `Status changed to ${updates.pipelineState}`
        );
        
        const historyEvents = this.getFromStorage<HistoryEvent>(MockApiService.STORAGE_KEYS.HISTORY_EVENTS);
        historyEvents.push(historyEvent);
        this.saveToStorage(MockApiService.STORAGE_KEYS.HISTORY_EVENTS, historyEvents);

        // Update applicant's history event IDs
        updatedApplicant.historyEventIds.push(historyEvent.id);
        applicants[applicantIndex] = updatedApplicant;
        this.saveToStorage(MockApiService.STORAGE_KEYS.APPLICANTS, applicants);
      }

      return {
        success: true,
        data: updatedApplicant,
        message: 'Applicant updated successfully'
      };
    } catch (error) {
      return {
        success: false,
        data: null as never,
        message: 'Failed to update applicant',
        errors: ['STORAGE_ERROR']
      };
    }
  }

  /**
   * Send a message to an applicant
   */
  async sendMessage(applicantId: string, message: {
    type: 'info' | 'warning' | 'success' | 'error';
    title: string;
    content: string;
  }): Promise<ApiResponse<Message>> {
    await this.simulateDelay();

    if (!applicantId) {
      return this.simulateValidationError('applicantId');
    }

    if (!message.title || !message.content) {
      return this.simulateValidationError('message content');
    }

    if (this.shouldSimulateError()) {
      return this.simulateTimeoutError();
    }

    try {
      // Verify applicant exists
      const applicants = this.getFromStorage<Applicant>(MockApiService.STORAGE_KEYS.APPLICANTS);
      const applicantIndex = applicants.findIndex(a => a.id === applicantId);

      if (applicantIndex === -1) {
        return {
          success: false,
          data: null as never,
          message: 'Applicant not found',
          errors: ['NOT_FOUND']
        };
      }

      // Create new message
      const newMessage: Message = {
        id: this.generateId(),
        applicantId,
        type: message.type,
        title: message.title,
        content: message.content,
        isRead: false,
        sentBy: 'system',
        sentAt: new Date().toISOString()
      };

      // Save message
      const messages = this.getFromStorage<Message>(MockApiService.STORAGE_KEYS.MESSAGES);
      messages.push(newMessage);
      this.saveToStorage(MockApiService.STORAGE_KEYS.MESSAGES, messages);

      // Update applicant's message IDs
      applicants[applicantIndex].messageIds.push(newMessage.id);
      this.saveToStorage(MockApiService.STORAGE_KEYS.APPLICANTS, applicants);

      // Create history event
      const historyEvent = this.generateHistoryEvent(
        applicantId,
        'message_sent',
        `Message sent: ${message.title}`
      );

      const historyEvents = this.getFromStorage<HistoryEvent>(MockApiService.STORAGE_KEYS.HISTORY_EVENTS);
      historyEvents.push(historyEvent);
      this.saveToStorage(MockApiService.STORAGE_KEYS.HISTORY_EVENTS, historyEvents);

      // Update applicant's history event IDs
      applicants[applicantIndex].historyEventIds.push(historyEvent.id);
      this.saveToStorage(MockApiService.STORAGE_KEYS.APPLICANTS, applicants);

      return {
        success: true,
        data: newMessage,
        message: 'Message sent successfully'
      };
    } catch (error) {
      return {
        success: false,
        data: null as never,
        message: 'Failed to send message',
        errors: ['STORAGE_ERROR']
      };
    }
  }

  /**
   * Schedule an interview for an applicant
   */
  async scheduleInterview(applicantId: string, interviewData: {
    scheduledAt: string;
    duration: number;
    interviewerName: string;
    interviewerId: string;
  }): Promise<ApiResponse<Interview>> {
    await this.simulateDelay();

    if (!applicantId) {
      return this.simulateValidationError('applicantId');
    }

    if (!interviewData.scheduledAt || !interviewData.interviewerName) {
      return this.simulateValidationError('interview data');
    }

    if (this.shouldSimulateError()) {
      return this.simulateTimeoutError();
    }

    try {
      // Verify applicant exists
      const applicants = this.getFromStorage<Applicant>(MockApiService.STORAGE_KEYS.APPLICANTS);
      const applicantIndex = applicants.findIndex(a => a.id === applicantId);

      if (applicantIndex === -1) {
        return {
          success: false,
          data: null as never,
          message: 'Applicant not found',
          errors: ['NOT_FOUND']
        };
      }

      // Create new interview
      const newInterview: Interview = {
        id: this.generateId(),
        applicantId,
        scheduledAt: interviewData.scheduledAt,
        duration: interviewData.duration || 45,
        status: 'scheduled',
        interviewerName: interviewData.interviewerName,
        interviewerId: interviewData.interviewerId,
        meetingLink: `https://meet.google.com/mock-${this.generateId()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Save interview
      const interviews = this.getFromStorage<Interview>(MockApiService.STORAGE_KEYS.INTERVIEWS);
      interviews.push(newInterview);
      this.saveToStorage(MockApiService.STORAGE_KEYS.INTERVIEWS, interviews);

      // Update applicant's interview IDs and potentially state
      applicants[applicantIndex].interviewIds.push(newInterview.id);
      if (applicants[applicantIndex].pipelineState === 'Preseleccionado') {
        applicants[applicantIndex].pipelineState = 'Entrevista agendada';
        applicants[applicantIndex].updatedAt = new Date().toISOString();
      }
      this.saveToStorage(MockApiService.STORAGE_KEYS.APPLICANTS, applicants);

      // Create history event
      const historyEvent = this.generateHistoryEvent(
        applicantId,
        'interview_scheduled',
        `Interview scheduled with ${interviewData.interviewerName}`
      );

      const historyEvents = this.getFromStorage<HistoryEvent>(MockApiService.STORAGE_KEYS.HISTORY_EVENTS);
      historyEvents.push(historyEvent);
      this.saveToStorage(MockApiService.STORAGE_KEYS.HISTORY_EVENTS, historyEvents);

      // Update applicant's history event IDs
      applicants[applicantIndex].historyEventIds.push(historyEvent.id);
      this.saveToStorage(MockApiService.STORAGE_KEYS.APPLICANTS, applicants);

      return {
        success: true,
        data: newInterview,
        message: 'Interview scheduled successfully'
      };
    } catch (error) {
      return {
        success: false,
        data: null as never,
        message: 'Failed to schedule interview',
        errors: ['STORAGE_ERROR']
      };
    }
  }

  // ===== ADDITIONAL UTILITY METHODS =====

  /**
   * Get messages for an applicant
   */
  async getMessages(applicantId: string): Promise<ApiResponse<Message[]>> {
    await this.simulateDelay();

    if (!applicantId) {
      return this.simulateValidationError('applicantId');
    }

    if (this.shouldSimulateError()) {
      return this.simulateTimeoutError();
    }

    try {
      const messages = this.getFromStorage<Message>(MockApiService.STORAGE_KEYS.MESSAGES);
      const applicantMessages = messages.filter(m => m.applicantId === applicantId);

      return {
        success: true,
        data: applicantMessages,
        message: `Retrieved ${applicantMessages.length} messages`
      };
    } catch (error) {
      return {
        success: false,
        data: [],
        message: 'Failed to retrieve messages',
        errors: ['STORAGE_ERROR']
      };
    }
  }

  /**
   * Get interviews for an applicant
   */
  async getInterviews(applicantId: string): Promise<ApiResponse<Interview[]>> {
    await this.simulateDelay();

    if (!applicantId) {
      return this.simulateValidationError('applicantId');
    }

    if (this.shouldSimulateError()) {
      return this.simulateTimeoutError();
    }

    try {
      const interviews = this.getFromStorage<Interview>(MockApiService.STORAGE_KEYS.INTERVIEWS);
      const applicantInterviews = interviews.filter(i => i.applicantId === applicantId);

      return {
        success: true,
        data: applicantInterviews,
        message: `Retrieved ${applicantInterviews.length} interviews`
      };
    } catch (error) {
      return {
        success: false,
        data: [],
        message: 'Failed to retrieve interviews',
        errors: ['STORAGE_ERROR']
      };
    }
  }

  /**
   * Get documents for an applicant
   */
  async getDocuments(applicantId: string): Promise<ApiResponse<Document[]>> {
    await this.simulateDelay();

    if (!applicantId) {
      return this.simulateValidationError('applicantId');
    }

    if (this.shouldSimulateError()) {
      return this.simulateTimeoutError();
    }

    try {
      const documents = this.getFromStorage<Document>(MockApiService.STORAGE_KEYS.DOCUMENTS);
      const applicantDocuments = documents.filter(d => d.applicantId === applicantId);

      return {
        success: true,
        data: applicantDocuments,
        message: `Retrieved ${applicantDocuments.length} documents`
      };
    } catch (error) {
      return {
        success: false,
        data: [],
        message: 'Failed to retrieve documents',
        errors: ['STORAGE_ERROR']
      };
    }
  }

  /**
   * Get history events for an applicant
   */
  async getHistoryEvents(applicantId: string): Promise<ApiResponse<HistoryEvent[]>> {
    await this.simulateDelay();

    if (!applicantId) {
      return this.simulateValidationError('applicantId');
    }

    if (this.shouldSimulateError()) {
      return this.simulateTimeoutError();
    }

    try {
      const historyEvents = this.getFromStorage<HistoryEvent>(MockApiService.STORAGE_KEYS.HISTORY_EVENTS);
      const applicantEvents = historyEvents.filter(e => e.applicantId === applicantId);

      return {
        success: true,
        data: applicantEvents.sort((a, b) => new Date(b.performedAt).getTime() - new Date(a.performedAt).getTime()),
        message: `Retrieved ${applicantEvents.length} history events`
      };
    } catch (error) {
      return {
        success: false,
        data: [],
        message: 'Failed to retrieve history events',
        errors: ['STORAGE_ERROR']
      };
    }
  }

  /**
   * Upload a document for an applicant
   */
  async uploadDocument(applicantId: string, documentData: {
    type: DocumentType;
    name: string;
    fileSize: number;
    mimeType: string;
  }): Promise<ApiResponse<Document>> {
    await this.simulateDelay();

    if (!applicantId) {
      return this.simulateValidationError('applicantId');
    }

    if (!documentData.type || !documentData.name) {
      return this.simulateValidationError('document data');
    }

    if (this.shouldSimulateError()) {
      return this.simulateTimeoutError();
    }

    try {
      // Verify applicant exists
      const applicants = this.getFromStorage<Applicant>(MockApiService.STORAGE_KEYS.APPLICANTS);
      const applicantIndex = applicants.findIndex(a => a.id === applicantId);

      if (applicantIndex === -1) {
        return {
          success: false,
          data: null as never,
          message: 'Applicant not found',
          errors: ['NOT_FOUND']
        };
      }

      // Create new document
      const newDocument: Document = {
        id: this.generateId(),
        applicantId,
        type: documentData.type,
        name: documentData.name,
        status: 'subido',
        uploadedAt: new Date().toISOString(),
        fileUrl: `https://mock-storage.com/documents/${this.generateId()}.${documentData.name.split('.').pop()}`,
        fileSize: documentData.fileSize,
        mimeType: documentData.mimeType
      };

      // Save document
      const documents = this.getFromStorage<Document>(MockApiService.STORAGE_KEYS.DOCUMENTS);
      
      // Remove any existing document of the same type for this applicant
      const filteredDocuments = documents.filter(d => 
        !(d.applicantId === applicantId && d.type === documentData.type as DocumentType)
      );
      filteredDocuments.push(newDocument);
      this.saveToStorage(MockApiService.STORAGE_KEYS.DOCUMENTS, filteredDocuments);

      // Update applicant's document IDs
      if (!applicants[applicantIndex].documentIds.includes(newDocument.id)) {
        applicants[applicantIndex].documentIds.push(newDocument.id);
        applicants[applicantIndex].updatedAt = new Date().toISOString();
        this.saveToStorage(MockApiService.STORAGE_KEYS.APPLICANTS, applicants);
      }

      // Create history event
      const historyEvent = this.generateHistoryEvent(
        applicantId,
        'document_uploaded',
        `Document uploaded: ${documentData.type}`
      );

      const historyEvents = this.getFromStorage<HistoryEvent>(MockApiService.STORAGE_KEYS.HISTORY_EVENTS);
      historyEvents.push(historyEvent);
      this.saveToStorage(MockApiService.STORAGE_KEYS.HISTORY_EVENTS, historyEvents);

      // Update applicant's history event IDs
      applicants[applicantIndex].historyEventIds.push(historyEvent.id);
      this.saveToStorage(MockApiService.STORAGE_KEYS.APPLICANTS, applicants);

      return {
        success: true,
        data: newDocument,
        message: 'Document uploaded successfully'
      };
    } catch (error) {
      return {
        success: false,
        data: null as never,
        message: 'Failed to upload document',
        errors: ['STORAGE_ERROR']
      };
    }
  }

  /**
   * Update document status (for admin use)
   */
  async updateDocumentStatus(documentId: string, updates: {
    status: DocumentStatus;
    rejectionReason?: string;
    note?: string;
    reviewedBy?: string;
  }): Promise<ApiResponse<Document>> {
    await this.simulateDelay();

    if (!documentId) {
      return this.simulateValidationError('documentId');
    }

    if (this.shouldSimulateError()) {
      return this.simulateTimeoutError();
    }

    try {
      const documents = this.getFromStorage<Document>(MockApiService.STORAGE_KEYS.DOCUMENTS);
      const documentIndex = documents.findIndex(d => d.id === documentId);

      if (documentIndex === -1) {
        return {
          success: false,
          data: null as never,
          message: 'Document not found',
          errors: ['NOT_FOUND']
        };
      }

      // Update the document
      const updatedDocument = {
        ...documents[documentIndex],
        status: updates.status,
        reviewedAt: new Date().toISOString(),
        reviewedBy: updates.reviewedBy || 'system',
        rejectionReason: updates.rejectionReason,
        note: updates.note
      };

      documents[documentIndex] = updatedDocument;
      this.saveToStorage(MockApiService.STORAGE_KEYS.DOCUMENTS, documents);

      // Create history event
      let eventType: string;
      let description: string;
      
      switch (updates.status) {
        case 'aprobado':
          eventType = 'document_approved';
          description = `Document approved: ${updatedDocument.type}`;
          break;
        case 'rechazado':
          eventType = 'document_rejected';
          description = `Document rejected: ${updatedDocument.type}${updates.rejectionReason ? ` - ${updates.rejectionReason}` : ''}`;
          break;
        case 'en revisión':
          eventType = 'document_updated';
          description = `Document under review: ${updatedDocument.type}`;
          break;
        default:
          eventType = 'document_updated';
          description = `Document status updated: ${updatedDocument.type}`;
      }

      const historyEvent = this.generateHistoryEvent(
        updatedDocument.applicantId,
        eventType,
        description
      );

      const historyEvents = this.getFromStorage<HistoryEvent>(MockApiService.STORAGE_KEYS.HISTORY_EVENTS);
      historyEvents.push(historyEvent);
      this.saveToStorage(MockApiService.STORAGE_KEYS.HISTORY_EVENTS, historyEvents);

      // If document was rejected, send a message to the applicant
      if (updates.status === 'rechazado' && updates.rejectionReason) {
        const message: Message = {
          id: this.generateId(),
          applicantId: updatedDocument.applicantId,
          type: 'warning',
          title: `Documento rechazado: ${updatedDocument.type}`,
          content: `Tu documento "${updatedDocument.name}" ha sido rechazado. Motivo: ${updates.rejectionReason}. Por favor, vuelve a cargar el documento corregido.`,
          isRead: false,
          sentBy: updates.reviewedBy || 'system',
          sentAt: new Date().toISOString()
        };

        const messages = this.getFromStorage<Message>(MockApiService.STORAGE_KEYS.MESSAGES);
        messages.push(message);
        this.saveToStorage(MockApiService.STORAGE_KEYS.MESSAGES, messages);

        // Update applicant's message IDs
        const applicants = this.getFromStorage<Applicant>(MockApiService.STORAGE_KEYS.APPLICANTS);
        const applicantIndex = applicants.findIndex(a => a.id === updatedDocument.applicantId);
        if (applicantIndex !== -1) {
          applicants[applicantIndex].messageIds.push(message.id);
          this.saveToStorage(MockApiService.STORAGE_KEYS.APPLICANTS, applicants);
        }
      }

      return {
        success: true,
        data: updatedDocument,
        message: `Document ${updates.status} successfully`
      };
    } catch (error) {
      return {
        success: false,
        data: null as never,
        message: 'Failed to update document status',
        errors: ['STORAGE_ERROR']
      };
    }
  }

  /**
   * Delete a document (admin only)
   */
  async deleteDocument(applicantId: string, documentId: string): Promise<ApiResponse<boolean>> {
    await this.simulateDelay();

    if (!documentId || !applicantId) {
      return this.simulateValidationError('documentId and applicantId');
    }

    if (this.shouldSimulateError()) {
      return this.simulateTimeoutError();
    }

    try {
      const documents = this.getFromStorage<Document>(MockApiService.STORAGE_KEYS.DOCUMENTS);
      const documentIndex = documents.findIndex(d => d.id === documentId);

      if (documentIndex === -1) {
        return {
          success: false,
          data: false,
          message: 'Document not found',
          errors: ['NOT_FOUND']
        };
      }

      const document = documents[documentIndex];

      // Remove document
      documents.splice(documentIndex, 1);
      this.saveToStorage(MockApiService.STORAGE_KEYS.DOCUMENTS, documents);

      // Update applicant's document IDs
      const applicants = this.getFromStorage<Applicant>(MockApiService.STORAGE_KEYS.APPLICANTS);
      const applicantIndex = applicants.findIndex(a => a.id === applicantId);
      if (applicantIndex !== -1) {
        applicants[applicantIndex].documentIds = applicants[applicantIndex].documentIds.filter(id => id !== documentId);
        applicants[applicantIndex].updatedAt = new Date().toISOString();
        this.saveToStorage(MockApiService.STORAGE_KEYS.APPLICANTS, applicants);
      }

      // Create history event
      const historyEvent = this.generateHistoryEvent(
        applicantId,
        'document_updated',
        `Document deleted: ${document.type}`
      );

      const historyEvents = this.getFromStorage<HistoryEvent>(MockApiService.STORAGE_KEYS.HISTORY_EVENTS);
      historyEvents.push(historyEvent);
      this.saveToStorage(MockApiService.STORAGE_KEYS.HISTORY_EVENTS, historyEvents);

      return {
        success: true,
        data: true,
        message: 'Document deleted successfully'
      };
    } catch (error) {
      return {
        success: false,
        data: false,
        message: 'Failed to delete document',
        errors: ['STORAGE_ERROR']
      };
    }
  }

  /**
   * Request document re-upload (reject with specific request)
   */
  async requestDocumentReupload(documentId: string, reason: string, reviewedBy: string): Promise<ApiResponse<Document>> {
    return this.updateDocumentStatus(documentId, {
      status: 'rechazado',
      rejectionReason: reason,
      note: 'Re-upload requested',
      reviewedBy
    });
  }

  /**
   * Get all interviews with optional filtering
   */
  async getAllInterviews(filters?: {
    campus?: string[];
    status?: string[];
    dateRange?: [string, string];
    interviewerId?: string;
  }): Promise<ApiResponse<Interview[]>> {
    await this.simulateDelay();

    if (this.shouldSimulateError()) {
      return this.simulateTimeoutError();
    }

    try {
      let interviews = this.getFromStorage<Interview>(MockApiService.STORAGE_KEYS.INTERVIEWS);

      // Apply filters if provided
      if (filters) {
        if (filters.status && filters.status.length > 0) {
          interviews = interviews.filter(i => filters.status!.includes(i.status));
        }
        if (filters.interviewerId) {
          interviews = interviews.filter(i => i.interviewerId === filters.interviewerId);
        }
        if (filters.dateRange) {
          const [startDate, endDate] = filters.dateRange;
          interviews = interviews.filter(i => {
            const interviewDate = new Date(i.scheduledAt);
            return interviewDate >= new Date(startDate) && interviewDate <= new Date(endDate);
          });
        }
        if (filters.campus && filters.campus.length > 0) {
          // Get applicants to filter by campus
          const applicants = this.getFromStorage<Applicant>(MockApiService.STORAGE_KEYS.APPLICANTS);
          const applicantsByCampus = applicants.filter(a => filters.campus!.includes(a.campus));
          const applicantIds = applicantsByCampus.map(a => a.id);
          interviews = interviews.filter(i => applicantIds.includes(i.applicantId));
        }
      }

      return {
        success: true,
        data: interviews.sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()),
        message: `Retrieved ${interviews.length} interviews`
      };
    } catch (error) {
      return {
        success: false,
        data: [],
        message: 'Failed to retrieve interviews',
        errors: ['STORAGE_ERROR']
      };
    }
  }

  /**
   * Update an interview
   */
  async updateInterview(interviewId: string, updates: Partial<Interview>): Promise<ApiResponse<Interview>> {
    await this.simulateDelay();

    if (!interviewId) {
      return this.simulateValidationError('interviewId');
    }

    if (this.shouldSimulateError()) {
      return this.simulateTimeoutError();
    }

    try {
      const interviews = this.getFromStorage<Interview>(MockApiService.STORAGE_KEYS.INTERVIEWS);
      const interviewIndex = interviews.findIndex(i => i.id === interviewId);

      if (interviewIndex === -1) {
        return {
          success: false,
          data: null as never,
          message: 'Interview not found',
          errors: ['NOT_FOUND']
        };
      }

      const originalInterview = interviews[interviewIndex];
      
      // Update the interview
      const updatedInterview = {
        ...originalInterview,
        ...updates,
        updatedAt: new Date().toISOString()
      };

      interviews[interviewIndex] = updatedInterview;
      this.saveToStorage(MockApiService.STORAGE_KEYS.INTERVIEWS, interviews);

      // Create history event for significant updates
      let historyEventType = 'interview_updated';
      let description = 'Interview updated';

      if (updates.status && updates.status !== originalInterview.status) {
        switch (updates.status) {
          case 'completed':
            historyEventType = 'interview_completed';
            description = 'Interview completed';
            break;
          case 'cancelled':
            historyEventType = 'interview_cancelled';
            description = 'Interview cancelled';
            break;
          case 'rescheduled':
            historyEventType = 'interview_scheduled';
            description = 'Interview rescheduled';
            break;
        }
      }

      const historyEvent = this.generateHistoryEvent(
        updatedInterview.applicantId,
        historyEventType,
        description
      );

      const historyEvents = this.getFromStorage<HistoryEvent>(MockApiService.STORAGE_KEYS.HISTORY_EVENTS);
      historyEvents.push(historyEvent);
      this.saveToStorage(MockApiService.STORAGE_KEYS.HISTORY_EVENTS, historyEvents);

      // Update applicant's history event IDs
      const applicants = this.getFromStorage<Applicant>(MockApiService.STORAGE_KEYS.APPLICANTS);
      const applicantIndex = applicants.findIndex(a => a.id === updatedInterview.applicantId);
      if (applicantIndex !== -1) {
        applicants[applicantIndex].historyEventIds.push(historyEvent.id);
        applicants[applicantIndex].updatedAt = new Date().toISOString();
        this.saveToStorage(MockApiService.STORAGE_KEYS.APPLICANTS, applicants);
      }

      return {
        success: true,
        data: updatedInterview,
        message: 'Interview updated successfully'
      };
    } catch (error) {
      return {
        success: false,
        data: null as never,
        message: 'Failed to update interview',
        errors: ['STORAGE_ERROR']
      };
    }
  }

  /**
   * Cancel an interview
   */
  async cancelInterview(interviewId: string, reason?: string): Promise<ApiResponse<Interview>> {
    return this.updateInterview(interviewId, {
      status: 'cancelled',
      notes: reason ? `Cancelled: ${reason}` : 'Interview cancelled'
    });
  }

  /**
   * Reschedule an interview
   */
  async rescheduleInterview(interviewId: string, newScheduledAt: string): Promise<ApiResponse<Interview>> {
    return this.updateInterview(interviewId, {
      scheduledAt: newScheduledAt,
      status: 'rescheduled'
    });
  }

  /**
   * Get available time slots for a specific date range and campus
   */
  async getAvailableTimeSlots(campus: string, startDate: string, endDate: string): Promise<ApiResponse<{
    date: string;
    slots: Array<{
      id: string;
      startTime: string;
      endTime: string;
      isAvailable: boolean;
    }>;
  }[]>> {
    await this.simulateDelay();

    if (!campus || !startDate || !endDate) {
      return this.simulateValidationError('campus, startDate, and endDate');
    }

    if (this.shouldSimulateError()) {
      return this.simulateTimeoutError();
    }

    try {
      // Get existing interviews to check availability
      const interviews = this.getFromStorage<Interview>(MockApiService.STORAGE_KEYS.INTERVIEWS);
      const existingInterviews = interviews.filter(i => 
        i.status === 'scheduled' || i.status === 'rescheduled'
      );

      // Generate time slots for the date range
      const slots = [];
      const start = new Date(startDate);
      const end = new Date(endDate);
      
      // Standard interview slots: 9 AM to 5 PM, 45-minute slots
      const timeSlots = [
        { start: '09:00', end: '09:45' },
        { start: '10:00', end: '10:45' },
        { start: '11:00', end: '11:45' },
        { start: '13:00', end: '13:45' }, // After lunch
        { start: '14:00', end: '14:45' },
        { start: '15:00', end: '15:45' },
        { start: '16:00', end: '16:45' }
      ];

      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        // Skip weekends
        if (d.getDay() === 0 || d.getDay() === 6) continue;

        const dateStr = d.toISOString().split('T')[0];
        const daySlots = timeSlots.map(slot => {
          const slotDateTime = new Date(`${dateStr}T${slot.start}:00`);
          const slotId = `${dateStr}_${slot.start}`;
          
          // Check if this slot is already booked
          const isBooked = existingInterviews.some(interview => {
            const interviewDate = new Date(interview.scheduledAt);
            return Math.abs(interviewDate.getTime() - slotDateTime.getTime()) < 30 * 60 * 1000; // 30 min buffer
          });

          return {
            id: slotId,
            startTime: slot.start,
            endTime: slot.end,
            isAvailable: !isBooked && slotDateTime > new Date() // Only future slots
          };
        });

        slots.push({
          date: dateStr,
          slots: daySlots
        });
      }

      return {
        success: true,
        data: slots,
        message: `Retrieved available time slots for ${campus}`
      };
    } catch (error) {
      return {
        success: false,
        data: [],
        message: 'Failed to retrieve available time slots',
        errors: ['STORAGE_ERROR']
      };
    }
  }

  /**
   * Clear all data (for testing purposes)
   */
  async clearAllData(): Promise<ApiResponse<boolean>> {
    await this.simulateDelay();

    try {
      Object.values(MockApiService.STORAGE_KEYS).forEach(key => {
        localStorage.removeItem(key);
      });

      // Reinitialize with fresh mock data
      this.initializeStorage();

      return {
        success: true,
        data: true,
        message: 'All data cleared and reinitialized'
      };
    } catch (error) {
      return {
        success: false,
        data: false,
        message: 'Failed to clear data',
        errors: ['STORAGE_ERROR']
      };
    }
  }
}

// ===== EXPORT SINGLETON INSTANCE =====

export const mockApiService = new MockApiService();
export default mockApiService;

// ===== AI SEARCH SERVICE =====
export { aiSearchService } from './aiSearchService';

// ===== EVENT HISTORY SERVICE =====
export { eventHistoryService } from './eventHistoryService';