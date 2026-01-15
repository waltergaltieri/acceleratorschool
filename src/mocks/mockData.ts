import type { Applicant, Document, Interview, Message, HistoryEvent } from '../types';

// Helper function to generate random date within last 90 days
const getRandomDate = (daysAgo: number): string => {
  const date = new Date();
  date.setDate(date.getDate() - Math.floor(Math.random() * daysAgo));
  return date.toISOString();
};

// Helper function to generate future date
const getFutureDate = (daysAhead: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + Math.floor(Math.random() * daysAhead) + 1);
  return date.toISOString();
};

// Generate ID
const generateId = (prefix: string, index: number): string => {
  return `${prefix}_${String(index).padStart(3, '0')}`;
};

// Names database
const firstNames = [
  'John', 'Maria', 'Carlos', 'Emma', 'Luis', 'Sofia', 'Michael', 'Isabella',
  'David', 'Olivia', 'Daniel', 'Mia', 'James', 'Charlotte', 'Robert', 'Amelia',
  'William', 'Harper', 'Joseph', 'Evelyn', 'Thomas', 'Abigail', 'Charles', 'Emily',
  'Christopher', 'Elizabeth', 'Matthew', 'Avery', 'Anthony', 'Ella', 'Mark', 'Scarlett',
  'Donald', 'Grace', 'Steven', 'Chloe', 'Paul', 'Victoria', 'Andrew', 'Madison',
  'Joshua', 'Luna', 'Kenneth', 'Penelope', 'Kevin', 'Layla', 'Brian', 'Riley',
  'George', 'Zoey', 'Timothy', 'Nora', 'Ronald', 'Lily', 'Edward', 'Hannah'
];

const lastNames = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
  'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas',
  'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson', 'White',
  'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker', 'Young',
  'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores',
  'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell',
  'Carter', 'Roberts', 'Gomez', 'Phillips', 'Evans', 'Turner', 'Diaz', 'Parker'
];

const sports = [
  'Soccer', 'Basketball', 'Tennis', 'Swimming', 'Volleyball', 'Baseball',
  'Track and Field', 'Golf', 'Lacrosse', 'Softball'
];

const campuses: Array<'Raleigh' | 'Houston' | 'Malaga' | 'DC Metro' | 'Orange County'> = [
  'Raleigh', 'Houston', 'Malaga', 'DC Metro', 'Orange County'
];

const programTypes: Array<'Soccer' | 'Academics' | 'Mixed'> = [
  'Soccer', 'Academics', 'Mixed'
];

// Generate applicants
export const generateMockApplicants = (): Applicant[] => {
  const applicants: Applicant[] = [];

  for (let i = 1; i <= 50; i++) {
    const createdAt = getRandomDate(90);
    const submittedAt = new Date(new Date(createdAt).getTime() + Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString();
    
    // Determine pipeline state with realistic distribution
    let pipelineState: any;
    const rand = Math.random();
    if (rand < 0.08) pipelineState = 'Nuevo';
    else if (rand < 0.20) pipelineState = 'En revisión';
    else if (rand < 0.30) pipelineState = 'Docs incompletos';
    else if (rand < 0.45) pipelineState = 'Preseleccionado';
    else if (rand < 0.60) pipelineState = 'Entrevista agendada';
    else if (rand < 0.70) pipelineState = 'Evaluación final';
    else if (rand < 0.82) pipelineState = 'Aceptado';
    else if (rand < 0.92) pipelineState = 'Rechazado';
    else pipelineState = 'En espera';

    const campus = campuses[Math.floor(Math.random() * campuses.length)];
    const programType = programTypes[Math.floor(Math.random() * programTypes.length)];
    const primarySport = sports[Math.floor(Math.random() * sports.length)];

    // Generate score based on state
    let applicationScore: number | undefined;
    if (['Preseleccionado', 'Entrevista agendada', 'Evaluación final', 'Aceptado'].includes(pipelineState)) {
      applicationScore = Math.floor(Math.random() * 30) + 70; // 70-100
    } else if (['En revisión', 'En espera'].includes(pipelineState)) {
      applicationScore = Math.floor(Math.random() * 30) + 50; // 50-80
    } else if (pipelineState === 'Rechazado') {
      applicationScore = Math.floor(Math.random() * 40) + 20; // 20-60
    }

    // Generate tags
    const tags: string[] = [];
    if (applicationScore && applicationScore >= 85) tags.push('High Priority');
    if (Math.random() > 0.7) tags.push('International');
    if (Math.random() > 0.8) tags.push('Scholarship');
    if (pipelineState === 'Aceptado') tags.push('Accepted');

    applicants.push({
      id: generateId('app', i),
      firstName: firstNames[Math.floor(Math.random() * firstNames.length)],
      lastName: lastNames[Math.floor(Math.random() * lastNames.length)],
      email: `applicant${i}@email.com`,
      phone: `+1-555-${String(Math.floor(Math.random() * 900) + 100)}-${String(Math.floor(Math.random() * 9000) + 1000)}`,
      dateOfBirth: new Date(2006 + Math.floor(Math.random() * 4), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString(),
      nationality: Math.random() > 0.7 ? 'International' : 'American',
      campus,
      programType,
      preferredStartDate: new Date(2024, 7, 15).toISOString(),
      pipelineState,
      tags,
      applicationScore,
      currentSchool: `High School ${i}`,
      currentGrade: ['9th', '10th', '11th', '12th'][Math.floor(Math.random() * 4)],
      gpa: Math.random() * 1.5 + 2.5, // 2.5-4.0
      primarySport,
      sportLevel: ['Intermediate', 'Advanced', 'Professional'][Math.floor(Math.random() * 3)] as any,
      yearsPlaying: Math.floor(Math.random() * 8) + 3,
      createdAt,
      updatedAt: submittedAt,
      submittedAt,
      documentIds: [],
      interviewIds: [],
      messageIds: [],
      historyEventIds: []
    });
  }

  return applicants;
};

// Generate documents with realistic scenarios
export const generateMockDocuments = (applicants: Applicant[]): Document[] => {
  const documents: Document[] = [];
  let docId = 1;

  const documentTypes = [
    'Passport',
    'Birth Certificate',
    'Academic Transcript',
    'Medical Certificate',
    'Sports Certificate',
    'Recommendation Letter',
    'Financial Statement'
  ];

  const rejectionReasons = [
    'La calidad de la imagen es muy baja, por favor sube una versión más clara',
    'El documento está incompleto, falta información requerida',
    'El documento ha expirado, por favor sube una versión actualizada',
    'No se puede leer el texto, por favor escanea el documento nuevamente',
    'El formato del documento no es válido, debe ser PDF o imagen',
    'Falta la firma requerida en el documento'
  ];

  applicants.forEach((applicant) => {
    // Determine how many documents based on pipeline state
    let numDocs = 0;
    let approvedDocs = 0;
    let rejectedDocs = 0;
    let reviewDocs = 0;

    switch (applicant.pipelineState) {
      case 'Nuevo':
        numDocs = Math.random() > 0.5 ? 0 : Math.floor(Math.random() * 2) + 1; // 0-2 docs
        break;
      case 'Docs incompletos':
        numDocs = Math.floor(Math.random() * 3) + 2; // 2-4 docs
        rejectedDocs = Math.random() > 0.6 ? 1 : 0;
        break;
      case 'En revisión':
        numDocs = Math.floor(Math.random() * 3) + 4; // 4-6 docs
        reviewDocs = Math.floor(Math.random() * 2) + 1; // 1-2 in review
        approvedDocs = numDocs - reviewDocs - (Math.random() > 0.7 ? 1 : 0);
        break;
      case 'Preseleccionado':
      case 'Entrevista agendada':
        numDocs = Math.floor(Math.random() * 2) + 5; // 5-6 docs
        approvedDocs = Math.floor(numDocs * 0.7); // 70% approved
        reviewDocs = numDocs - approvedDocs;
        break;
      case 'Evaluación final':
      case 'Aceptado':
        numDocs = 7; // All docs
        approvedDocs = Math.floor(Math.random() * 2) + 5; // 5-6 approved
        reviewDocs = numDocs - approvedDocs;
        break;
      case 'Rechazado':
        numDocs = Math.floor(Math.random() * 4) + 2; // 2-5 docs
        rejectedDocs = Math.floor(Math.random() * 2) + 1; // 1-2 rejected
        approvedDocs = Math.floor((numDocs - rejectedDocs) * 0.5);
        break;
      case 'En espera':
        numDocs = Math.floor(Math.random() * 3) + 4; // 4-6 docs
        approvedDocs = Math.floor(numDocs * 0.6);
        reviewDocs = Math.floor((numDocs - approvedDocs) * 0.5);
        break;
    }

    // Generate documents
    const selectedTypes = documentTypes.slice(0, numDocs);
    let approvedCount = 0;
    let rejectedCount = 0;
    let reviewCount = 0;

    selectedTypes.forEach((type, index) => {
      let status: any = 'subido';
      let rejectionReason: string | undefined;
      let note: string | undefined;
      let reviewedAt: string | undefined;
      let reviewedBy: string | undefined;

      // Assign status
      if (approvedCount < approvedDocs) {
        status = 'aprobado';
        reviewedAt = new Date(new Date(applicant.submittedAt!).getTime() + Math.random() * 5 * 24 * 60 * 60 * 1000).toISOString();
        reviewedBy = 'staff_001';
        approvedCount++;
      } else if (rejectedCount < rejectedDocs) {
        status = 'rechazado';
        rejectionReason = rejectionReasons[Math.floor(Math.random() * rejectionReasons.length)];
        reviewedAt = new Date(new Date(applicant.submittedAt!).getTime() + Math.random() * 3 * 24 * 60 * 60 * 1000).toISOString();
        reviewedBy = 'staff_002';
        rejectedCount++;
      } else if (reviewCount < reviewDocs) {
        status = 'en revisión';
        note = 'Documento en proceso de verificación';
        reviewedAt = new Date(new Date(applicant.submittedAt!).getTime() + Math.random() * 2 * 24 * 60 * 60 * 1000).toISOString();
        reviewedBy = 'staff_001';
        reviewCount++;
      }

      const doc: Document = {
        id: generateId('doc', docId++),
        applicantId: applicant.id,
        type: type as any,
        name: `${type.toLowerCase().replace(/ /g, '_')}_${applicant.lastName.toLowerCase()}.pdf`,
        status,
        uploadedAt: new Date(new Date(applicant.submittedAt!).getTime() + Math.random() * 24 * 60 * 60 * 1000).toISOString(),
        reviewedAt,
        reviewedBy,
        rejectionReason,
        note,
        fileUrl: `https://mock-storage.com/documents/${generateId('doc', docId - 1)}.pdf`,
        fileSize: Math.floor(Math.random() * 3000000) + 500000, // 0.5-3.5 MB
        mimeType: 'application/pdf',
        isRequired: index < 4 // First 4 are required
      };

      documents.push(doc);
      applicant.documentIds.push(doc.id);
    });
  });

  return documents;
};

// Generate interviews
export const generateMockInterviews = (applicants: Applicant[]): Interview[] => {
  const interviews: Interview[] = [];
  let intId = 1;

  const interviewers = [
    { name: 'Sarah Johnson', id: 'staff_001' },
    { name: 'Michael Chen', id: 'staff_002' },
    { name: 'Emily Rodriguez', id: 'staff_003' },
    { name: 'David Martinez', id: 'staff_004' }
  ];

  applicants.forEach((applicant) => {
    // Only create interviews for certain states
    if (['Entrevista agendada', 'Evaluación final', 'Aceptado', 'Rechazado'].includes(applicant.pipelineState)) {
      const interviewer = interviewers[Math.floor(Math.random() * interviewers.length)];
      
      let status: any = 'scheduled';
      let scheduledAt: string;
      let notes: string | undefined;
      let outcome: string | undefined;

      if (applicant.pipelineState === 'Entrevista agendada') {
        status = 'scheduled';
        scheduledAt = getFutureDate(14); // Next 2 weeks
      } else {
        // Past interview
        status = 'completed';
        scheduledAt = new Date(new Date(applicant.submittedAt!).getTime() + Math.random() * 20 * 24 * 60 * 60 * 1000).toISOString();
        
        if (applicant.pipelineState === 'Aceptado') {
          notes = 'Excellent candidate with strong academic background and leadership potential. Highly recommended for acceptance.';
          outcome = 'Recommended';
        } else if (applicant.pipelineState === 'Rechazado') {
          notes = 'Candidate did not meet the minimum requirements for the program.';
          outcome = 'Not Recommended';
        } else {
          notes = 'Good candidate, needs further evaluation. Shows potential but requires additional assessment.';
          outcome = 'Pending';
        }
      }

      const interview: Interview = {
        id: generateId('int', intId++),
        applicantId: applicant.id,
        scheduledAt,
        duration: [30, 45, 60][Math.floor(Math.random() * 3)],
        status,
        interviewerName: interviewer.name,
        interviewerId: interviewer.id,
        meetingLink: `https://meet.google.com/mock-${generateId('int', intId - 1)}`,
        notes,
        outcome,
        createdAt: new Date(new Date(applicant.submittedAt!).getTime() + Math.random() * 10 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString()
      };

      interviews.push(interview);
      applicant.interviewIds.push(interview.id);
    }
  });

  return interviews;
};

// Generate messages
export const generateMockMessages = (applicants: Applicant[]): Message[] => {
  const messages: Message[] = [];
  let msgId = 1;

  applicants.forEach((applicant) => {
    // Welcome message for all
    messages.push({
      id: generateId('msg', msgId++),
      applicantId: applicant.id,
      type: 'info',
      title: 'Bienvenido a Accelerator School',
      content: 'Tu aplicación ha sido recibida exitosamente. Te mantendremos informado sobre el progreso de tu solicitud.',
      isRead: Math.random() > 0.3,
      sentBy: 'system',
      sentAt: applicant.createdAt
    });

    // State-specific messages
    if (applicant.pipelineState === 'Docs incompletos') {
      messages.push({
        id: generateId('msg', msgId++),
        applicantId: applicant.id,
        type: 'warning',
        title: 'Documentación incompleta',
        content: 'Necesitamos que completes tu documentación para continuar con el proceso de admisión.',
        isRead: Math.random() > 0.5,
        sentBy: 'staff_001',
        sentAt: new Date(new Date(applicant.submittedAt!).getTime() + 2 * 24 * 60 * 60 * 1000).toISOString()
      });
    }

    if (applicant.pipelineState === 'Entrevista agendada') {
      messages.push({
        id: generateId('msg', msgId++),
        applicantId: applicant.id,
        type: 'success',
        title: 'Entrevista agendada',
        content: 'Tu entrevista ha sido agendada. Por favor revisa los detalles en tu portal.',
        isRead: Math.random() > 0.4,
        sentBy: 'staff_001',
        sentAt: new Date(new Date(applicant.submittedAt!).getTime() + 10 * 24 * 60 * 60 * 1000).toISOString()
      });
    }

    if (applicant.pipelineState === 'Aceptado') {
      messages.push({
        id: generateId('msg', msgId++),
        applicantId: applicant.id,
        type: 'success',
        title: '¡Felicitaciones! Has sido aceptado',
        content: '¡Felicitaciones! Has sido aceptado en Accelerator School. Pronto recibirás más información sobre los próximos pasos.',
        isRead: Math.random() > 0.2,
        sentBy: 'staff_001',
        sentAt: new Date(new Date(applicant.submittedAt!).getTime() + 30 * 24 * 60 * 60 * 1000).toISOString()
      });
    }

    if (applicant.pipelineState === 'Rechazado') {
      messages.push({
        id: generateId('msg', msgId++),
        applicantId: applicant.id,
        type: 'error',
        title: 'Actualización de tu aplicación',
        content: 'Lamentamos informarte que en esta ocasión no hemos podido aceptar tu solicitud. Te animamos a aplicar nuevamente en el futuro.',
        isRead: Math.random() > 0.6,
        sentBy: 'staff_002',
        sentAt: new Date(new Date(applicant.submittedAt!).getTime() + 25 * 24 * 60 * 60 * 1000).toISOString()
      });
    }

    applicant.messageIds = messages.filter(m => m.applicantId === applicant.id).map(m => m.id);
  });

  return messages;
};

// Generate history events
export const generateMockHistoryEvents = (applicants: Applicant[], documents: Document[], interviews: Interview[]): HistoryEvent[] => {
  const events: HistoryEvent[] = [];
  let eventId = 1;

  applicants.forEach((applicant) => {
    // Application created
    events.push({
      id: generateId('hist', eventId++),
      applicantId: applicant.id,
      type: 'application_created',
      title: 'Aplicación Creada',
      description: 'Nueva aplicación recibida',
      performedBy: 'system',
      performedAt: applicant.createdAt,
      metadata: { source: 'web' }
    });

    // Application submitted
    if (applicant.submittedAt) {
      events.push({
        id: generateId('hist', eventId++),
        applicantId: applicant.id,
        type: 'application_updated',
        title: 'Aplicación Enviada',
        description: 'Aplicación enviada para revisión',
        performedBy: applicant.id,
        performedAt: applicant.submittedAt,
        metadata: {}
      });
    }

    // Document events
    const applicantDocs = documents.filter(d => d.applicantId === applicant.id);
    applicantDocs.forEach(doc => {
      if (doc.uploadedAt) {
        events.push({
          id: generateId('hist', eventId++),
          applicantId: applicant.id,
          type: 'document_uploaded',
          title: 'Documento Subido',
          description: `Documento subido: ${doc.type}`,
          performedBy: applicant.id,
          performedAt: doc.uploadedAt,
          metadata: { documentType: doc.type, documentId: doc.id }
        });
      }

      if (doc.status === 'aprobado' && doc.reviewedAt) {
        events.push({
          id: generateId('hist', eventId++),
          applicantId: applicant.id,
          type: 'document_approved',
          title: 'Documento Aprobado',
          description: `Documento aprobado: ${doc.type}`,
          performedBy: doc.reviewedBy || 'staff_001',
          performedAt: doc.reviewedAt,
          metadata: { documentType: doc.type, documentId: doc.id }
        });
      }

      if (doc.status === 'rechazado' && doc.reviewedAt) {
        events.push({
          id: generateId('hist', eventId++),
          applicantId: applicant.id,
          type: 'document_rejected',
          title: 'Documento Rechazado',
          description: `Documento rechazado: ${doc.type}`,
          performedBy: doc.reviewedBy || 'staff_002',
          performedAt: doc.reviewedAt,
          metadata: { documentType: doc.type, documentId: doc.id, reason: doc.rejectionReason }
        });
      }
    });

    // Interview events
    const applicantInterviews = interviews.filter(i => i.applicantId === applicant.id);
    applicantInterviews.forEach(interview => {
      events.push({
        id: generateId('hist', eventId++),
        applicantId: applicant.id,
        type: 'interview_scheduled',
        title: 'Entrevista Agendada',
        description: `Entrevista agendada con ${interview.interviewerName || 'staff'}`,
        performedBy: interview.interviewerId || 'staff_001',
        performedAt: interview.createdAt,
        metadata: { interviewId: interview.id }
      });

      if (interview.status === 'completed') {
        events.push({
          id: generateId('hist', eventId++),
          applicantId: applicant.id,
          type: 'interview_completed',
          title: 'Entrevista Completada',
          description: 'Entrevista completada exitosamente',
          performedBy: interview.interviewerId || 'staff_001',
          performedAt: interview.updatedAt,
          metadata: { interviewId: interview.id, outcome: interview.outcome }
        });
      }
    });

    // State change events
    if (applicant.pipelineState !== 'Nuevo' && applicant.submittedAt) {
      events.push({
        id: generateId('hist', eventId++),
        applicantId: applicant.id,
        type: 'state_changed',
        title: 'Estado Actualizado',
        description: `Estado cambiado a ${applicant.pipelineState}`,
        performedBy: 'staff_001',
        performedAt: new Date(new Date(applicant.submittedAt).getTime() + Math.random() * 20 * 24 * 60 * 60 * 1000).toISOString(),
        metadata: { newState: applicant.pipelineState }
      });
    }

    applicant.historyEventIds = events.filter(e => e.applicantId === applicant.id).map(e => e.id);
  });

  return events;
};

// Generate all mock data
export const generateAllMockData = () => {
  const applicants = generateMockApplicants();
  const documents = generateMockDocuments(applicants);
  const interviews = generateMockInterviews(applicants);
  const messages = generateMockMessages(applicants);
  const historyEvents = generateMockHistoryEvents(applicants, documents, interviews);

  return {
    applicants,
    documents,
    interviews,
    messages,
    historyEvents
  };
};
