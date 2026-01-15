import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Loader } from '../../components/ui/Loader';
import { Modal } from '../../components/ui/Modal';
import { useApplicantStore } from '../../stores/applicantStore';
import { useUIStore } from '../../stores/uiStore';
import { useAuthStore } from '../../stores/authStore';
import { mockApiService } from '../../services';
import type { 
  Applicant, 
  Document, 
  Interview, 
  Message, 
  HistoryEvent, 
  PipelineState,
  DocumentStatus 
} from '../../types';

// Sub-components for different sections
import { ApplicantSummary } from '../../components/admin/ApplicantProfile/ApplicantSummary';
import { DocumentManagementSection } from '../../components/admin/ApplicantProfile/DocumentManagementSection';
import { InternalNotesSection } from '../../components/admin/ApplicantProfile/InternalNotesSection';
import { HistoryTimelineSection } from '../../components/admin/ApplicantProfile/HistoryTimelineSection';
import { MessageCenterSection } from '../../components/admin/ApplicantProfile/MessageCenterSection';
import { InterviewManagementSection } from '../../components/admin/ApplicantProfile/InterviewManagementSection';
import { StateChangeModal } from '../../components/admin/ApplicantProfile/StateChangeModal';

const ApplicantProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getApplicant, updateApplicant } = useApplicantStore();
  const { addToast } = useUIStore();
  const { user } = useAuthStore();

  // State
  const [applicant, setApplicant] = useState<Applicant | null>(null);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [historyEvents, setHistoryEvents] = useState<HistoryEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Modal states
  const [showStateChangeModal, setShowStateChangeModal] = useState(false);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [showInterviewModal, setShowInterviewModal] = useState(false);

  // Load applicant data
  useEffect(() => {
    if (!id) {
      setError('No applicant ID provided');
      setIsLoading(false);
      return;
    }

    loadApplicantData(id);
  }, [id]);

  const loadApplicantData = async (applicantId: string) => {
    setIsLoading(true);
    setError(null);

    try {
      // Load applicant
      const applicantData = await getApplicant(applicantId);
      if (!applicantData) {
        setError('Applicant not found');
        setIsLoading(false);
        return;
      }
      setApplicant(applicantData);

      // Load related data in parallel
      const [documentsRes, interviewsRes, messagesRes, historyRes] = await Promise.all([
        mockApiService.getDocuments(applicantId),
        mockApiService.getInterviews(applicantId),
        mockApiService.getMessages(applicantId),
        mockApiService.getHistoryEvents(applicantId)
      ]);

      if (documentsRes.success) setDocuments(documentsRes.data);
      if (interviewsRes.success) setInterviews(interviewsRes.data);
      if (messagesRes.success) setMessages(messagesRes.data);
      if (historyRes.success) setHistoryEvents(historyRes.data);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load applicant data');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle state change
  const handleStateChange = async (newState: PipelineState) => {
    if (!applicant) return;

    try {
      await updateApplicant(applicant.id, { pipelineState: newState });
      
      // Reload data to get updated history
      await loadApplicantData(applicant.id);
      
      addToast({
        type: 'success',
        title: 'Estado actualizado',
        message: `El estado del aplicante se cambió a ${newState}`,
        createdAt: new Date().toISOString()
      });
      
      setShowStateChangeModal(false);
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo actualizar el estado del aplicante',
        createdAt: new Date().toISOString()
      });
    }
  };

  // Handle document status change
  const handleDocumentStatusChange = async (documentId: string, status: DocumentStatus, note?: string) => {
    try {
      const response = await mockApiService.updateDocumentStatus(documentId, {
        status,
        rejectionReason: note,
        note,
        reviewedBy: user?.id
      });

      if (response.success) {
        // Update local documents state
        setDocuments(prev => prev.map(doc => 
          doc.id === documentId ? response.data : doc
        ));

        // Reload history to show the new event
        if (applicant) {
          const historyRes = await mockApiService.getHistoryEvents(applicant.id);
          if (historyRes.success) setHistoryEvents(historyRes.data);
          
          // Reload messages to show rejection message if any
          const messagesRes = await mockApiService.getMessages(applicant.id);
          if (messagesRes.success) setMessages(messagesRes.data);
        }

        addToast({
          type: 'success',
          title: 'Documento actualizado',
          message: `El documento fue ${status}`,
          createdAt: new Date().toISOString()
        });
      } else {
        throw new Error(response.message);
      }
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo actualizar el documento',
        createdAt: new Date().toISOString()
      });
    }
  };

  // Handle document delete
  const handleDocumentDelete = async (documentId: string) => {
    if (!applicant) return;

    try {
      const response = await mockApiService.deleteDocument(applicant.id, documentId);

      if (response.success) {
        // Update local documents state
        setDocuments(prev => prev.filter(doc => doc.id !== documentId));

        // Reload history to show the new event
        const historyRes = await mockApiService.getHistoryEvents(applicant.id);
        if (historyRes.success) setHistoryEvents(historyRes.data);

        addToast({
          type: 'success',
          title: 'Documento eliminado',
          message: 'El documento fue eliminado exitosamente',
          createdAt: new Date().toISOString()
        });
      } else {
        throw new Error(response.message);
      }
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo eliminar el documento',
        createdAt: new Date().toISOString()
      });
    }
  };

  // Handle send message
  const handleSendMessage = async (messageData: {
    type: 'info' | 'warning' | 'success' | 'error';
    title: string;
    content: string;
  }) => {
    if (!applicant) return;

    try {
      const response = await mockApiService.sendMessage(applicant.id, messageData);
      
      if (response.success) {
        // Update local messages state
        setMessages(prev => [...prev, response.data]);
        
        // Reload history to show the new event
        const historyRes = await mockApiService.getHistoryEvents(applicant.id);
        if (historyRes.success) setHistoryEvents(historyRes.data);

        addToast({
          type: 'success',
          title: 'Mensaje enviado',
          message: 'El mensaje fue enviado al aplicante',
          createdAt: new Date().toISOString()
        });
        
        setShowMessageModal(false);
      } else {
        throw new Error(response.message);
      }
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo enviar el mensaje',
        createdAt: new Date().toISOString()
      });
    }
  };

  // Handle schedule interview
  const handleScheduleInterview = async (interviewData: {
    scheduledAt: string;
    duration: number;
    interviewerName: string;
    interviewerId: string;
  }) => {
    if (!applicant) return;

    try {
      const response = await mockApiService.scheduleInterview(applicant.id, interviewData);
      
      if (response.success) {
        // Update local interviews state
        setInterviews(prev => [...prev, response.data]);
        
        // Reload applicant and history to show updates
        await loadApplicantData(applicant.id);

        addToast({
          type: 'success',
          title: 'Entrevista agendada',
          message: 'La entrevista fue agendada exitosamente',
          createdAt: new Date().toISOString()
        });
        
        setShowInterviewModal(false);
      } else {
        throw new Error(response.message);
      }
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo agendar la entrevista',
        createdAt: new Date().toISOString()
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader size="lg" />
      </div>
    );
  }

  if (error || !applicant) {
    return (
      <div className="text-center py-12">
        <div className="text-red-500 text-lg font-medium mb-4">
            {error || 'Applicant not found'}
          </div>
          <Button onClick={() => navigate('/admin/applicants')}>
            Volver a la tabla de aplicantes
          </Button>
        </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate('/admin/applicants')}
          >
            ← Volver
          </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {applicant.firstName} {applicant.lastName}
              </h1>
              <p className="text-gray-600">{applicant.email}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowMessageModal(true)}
            >
              Enviar mensaje
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowInterviewModal(true)}
            >
              Agendar entrevista
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setShowStateChangeModal(true)}
            >
              Cambiar estado
            </Button>
          </div>
        </div>

        {/* Main content grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column - Summary and Documents */}
          <div className="lg:col-span-2 space-y-6">
            {/* Applicant Summary */}
            <ApplicantSummary applicant={applicant} />
            
            {/* Document Management */}
            <DocumentManagementSection
              documents={documents}
              onDocumentStatusChange={handleDocumentStatusChange}
              onDocumentDelete={handleDocumentDelete}
            />
            
            {/* Internal Notes */}
            <InternalNotesSection applicantId={applicant.id} />
          </div>

          {/* Right column - Timeline, Messages, Interviews */}
          <div className="space-y-6">
            {/* History Timeline */}
            <HistoryTimelineSection historyEvents={historyEvents} />
            
            {/* Message Center */}
            <MessageCenterSection messages={messages} />
            
            {/* Interview Management */}
            <InterviewManagementSection interviews={interviews} />
          </div>
        </div>

        {/* Modals */}
        <StateChangeModal
          isOpen={showStateChangeModal}
          onClose={() => setShowStateChangeModal(false)}
          currentState={applicant.pipelineState}
          onStateChange={handleStateChange}
        />

        {/* Message Modal - We'll implement this inline for now */}
        <Modal
          isOpen={showMessageModal}
          onClose={() => setShowMessageModal(false)}
          title="Enviar mensaje al aplicante"
        >
          <MessageForm onSend={handleSendMessage} onCancel={() => setShowMessageModal(false)} />
        </Modal>

        {/* Interview Modal - We'll implement this inline for now */}
        <Modal
          isOpen={showInterviewModal}
          onClose={() => setShowInterviewModal(false)}
          title="Agendar entrevista"
        >
          <InterviewForm onSchedule={handleScheduleInterview} onCancel={() => setShowInterviewModal(false)} />
        </Modal>
    </div>
  );
};

// Inline Message Form Component
const MessageForm: React.FC<{
  onSend: (data: { type: 'info' | 'warning' | 'success' | 'error'; title: string; content: string }) => void;
  onCancel: () => void;
}> = ({ onSend, onCancel }) => {
  const [type, setType] = useState<'info' | 'warning' | 'success' | 'error'>('info');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim() && content.trim()) {
      onSend({ type, title: title.trim(), content: content.trim() });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Tipo de mensaje
        </label>
        <select
          value={type}
          onChange={(e) => setType(e.target.value as any)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="info">Información</option>
          <option value="warning">Advertencia</option>
          <option value="success">Éxito</option>
          <option value="error">Error</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Título
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Título del mensaje"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Contenido
        </label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Contenido del mensaje"
          required
        />
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" variant="primary">
          Enviar mensaje
        </Button>
      </div>
    </form>
  );
};

// Inline Interview Form Component
const InterviewForm: React.FC<{
  onSchedule: (data: { scheduledAt: string; duration: number; interviewerName: string; interviewerId: string }) => void;
  onCancel: () => void;
}> = ({ onSchedule, onCancel }) => {
  const { user } = useAuthStore();
  const [scheduledAt, setScheduledAt] = useState('');
  const [duration, setDuration] = useState(45);
  const [interviewerName, setInterviewerName] = useState(user ? `${user.firstName} ${user.lastName}` : '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (scheduledAt && interviewerName.trim()) {
      onSchedule({
        scheduledAt,
        duration,
        interviewerName: interviewerName.trim(),
        interviewerId: user?.id || 'system'
      });
    }
  };

  // Get minimum date (today)
  const today = new Date();
  const minDate = today.toISOString().slice(0, 16);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Fecha y hora
        </label>
        <input
          type="datetime-local"
          value={scheduledAt}
          onChange={(e) => setScheduledAt(e.target.value)}
          min={minDate}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Duración (minutos)
        </label>
        <select
          value={duration}
          onChange={(e) => setDuration(Number(e.target.value))}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value={30}>30 minutos</option>
          <option value={45}>45 minutos</option>
          <option value={60}>60 minutos</option>
          <option value={90}>90 minutos</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Entrevistador
        </label>
        <input
          type="text"
          value={interviewerName}
          onChange={(e) => setInterviewerName(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Nombre del entrevistador"
          required
        />
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" variant="primary">
          Agendar entrevista
        </Button>
      </div>
    </form>
  );
};

export default ApplicantProfilePage;