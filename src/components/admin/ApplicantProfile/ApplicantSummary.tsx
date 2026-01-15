import React from 'react';
import { Card } from '../../ui/Card';
import { Badge } from '../../ui/Badge';
import type { Applicant, PipelineState } from '../../../types';

interface ApplicantSummaryProps {
  applicant: Applicant;
}

export const ApplicantSummary: React.FC<ApplicantSummaryProps> = ({ applicant }) => {
  const getStateColor = (state: PipelineState): 'default' | 'success' | 'warning' | 'error' => {
    switch (state) {
      case 'Aceptado':
        return 'success';
      case 'Rechazado':
        return 'error';
      case 'En revisión':
      case 'Preseleccionado':
      case 'Entrevista agendada':
        return 'warning';
      default:
        return 'default';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const calculateAge = (dateOfBirth: string) => {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  };

  return (
    <Card className="p-6">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">
            Resumen del Aplicante
          </h2>
          <div className="flex items-center space-x-3">
            <Badge variant={getStateColor(applicant.pipelineState)} className="text-sm">
              {applicant.pipelineState}
            </Badge>
            {applicant.applicationScore && (
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-700">Puntuación:</span>
                <div className="flex items-center space-x-1">
                  <span className="text-lg font-bold text-blue-600">
                    {applicant.applicationScore}
                  </span>
                  <div className="w-20 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${applicant.applicationScore}%` }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        
        {applicant.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {applicant.tags.map(tag => (
              <Badge key={tag} variant="default" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Personal Information */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Información Personal</h3>
          <div className="space-y-3">
            <div>
              <span className="text-sm font-medium text-gray-500">Nombre completo:</span>
              <p className="text-sm text-gray-900">{applicant.firstName} {applicant.lastName}</p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">Email:</span>
              <p className="text-sm text-gray-900">{applicant.email}</p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">Teléfono:</span>
              <p className="text-sm text-gray-900">{applicant.phone}</p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">Fecha de nacimiento:</span>
              <p className="text-sm text-gray-900">
                {formatDate(applicant.dateOfBirth)} ({calculateAge(applicant.dateOfBirth)} años)
              </p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">Nacionalidad:</span>
              <p className="text-sm text-gray-900">{applicant.nationality}</p>
            </div>
            {applicant.passportNumber && (
              <div>
                <span className="text-sm font-medium text-gray-500">Pasaporte:</span>
                <p className="text-sm text-gray-900">{applicant.passportNumber}</p>
              </div>
            )}
          </div>
        </div>

        {/* Guardian Information (if applicable) */}
        {applicant.guardianName && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Información del Tutor</h3>
            <div className="space-y-3">
              <div>
                <span className="text-sm font-medium text-gray-500">Nombre:</span>
                <p className="text-sm text-gray-900">{applicant.guardianName}</p>
              </div>
              {applicant.guardianEmail && (
                <div>
                  <span className="text-sm font-medium text-gray-500">Email:</span>
                  <p className="text-sm text-gray-900">{applicant.guardianEmail}</p>
                </div>
              )}
              {applicant.guardianPhone && (
                <div>
                  <span className="text-sm font-medium text-gray-500">Teléfono:</span>
                  <p className="text-sm text-gray-900">{applicant.guardianPhone}</p>
                </div>
              )}
              {applicant.guardianRelationship && (
                <div>
                  <span className="text-sm font-medium text-gray-500">Relación:</span>
                  <p className="text-sm text-gray-900">{applicant.guardianRelationship}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Program Information */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Información del Programa</h3>
          <div className="space-y-3">
            <div>
              <span className="text-sm font-medium text-gray-500">Campus:</span>
              <p className="text-sm text-gray-900">{applicant.campus}</p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">Tipo de programa:</span>
              <p className="text-sm text-gray-900">{applicant.programType}</p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">Fecha de inicio preferida:</span>
              <p className="text-sm text-gray-900">{formatDate(applicant.preferredStartDate)}</p>
            </div>
          </div>
        </div>

        {/* Academic Profile */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Perfil Académico</h3>
          <div className="space-y-3">
            {applicant.currentSchool && (
              <div>
                <span className="text-sm font-medium text-gray-500">Escuela actual:</span>
                <p className="text-sm text-gray-900">{applicant.currentSchool}</p>
              </div>
            )}
            {applicant.currentGrade && (
              <div>
                <span className="text-sm font-medium text-gray-500">Grado actual:</span>
                <p className="text-sm text-gray-900">{applicant.currentGrade}</p>
              </div>
            )}
            {applicant.gpa && (
              <div>
                <span className="text-sm font-medium text-gray-500">GPA:</span>
                <p className="text-sm text-gray-900">{applicant.gpa.toFixed(2)}</p>
              </div>
            )}
            {applicant.languageSkills && applicant.languageSkills.length > 0 && (
              <div>
                <span className="text-sm font-medium text-gray-500">Idiomas:</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {applicant.languageSkills.map(language => (
                    <Badge key={language} variant="default" className="text-xs">
                      {language}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {applicant.academicAchievements && applicant.academicAchievements.length > 0 && (
              <div>
                <span className="text-sm font-medium text-gray-500">Logros académicos:</span>
                <ul className="text-sm text-gray-900 mt-1 space-y-1">
                  {applicant.academicAchievements.map((achievement, index) => (
                    <li key={index} className="flex items-start">
                      <span className="text-gray-400 mr-2">•</span>
                      {achievement}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Sports Profile */}
        {applicant.primarySport && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Perfil Deportivo</h3>
            <div className="space-y-3">
              <div>
                <span className="text-sm font-medium text-gray-500">Deporte principal:</span>
                <p className="text-sm text-gray-900">{applicant.primarySport}</p>
              </div>
              {applicant.sportLevel && (
                <div>
                  <span className="text-sm font-medium text-gray-500">Nivel:</span>
                  <p className="text-sm text-gray-900">{applicant.sportLevel}</p>
                </div>
              )}
              {applicant.yearsPlaying && (
                <div>
                  <span className="text-sm font-medium text-gray-500">Años jugando:</span>
                  <p className="text-sm text-gray-900">{applicant.yearsPlaying} años</p>
                </div>
              )}
              {applicant.currentTeam && (
                <div>
                  <span className="text-sm font-medium text-gray-500">Equipo actual:</span>
                  <p className="text-sm text-gray-900">{applicant.currentTeam}</p>
                </div>
              )}
              {applicant.coachContact && (
                <div>
                  <span className="text-sm font-medium text-gray-500">Contacto del entrenador:</span>
                  <p className="text-sm text-gray-900">{applicant.coachContact}</p>
                </div>
              )}
              {applicant.achievements && applicant.achievements.length > 0 && (
                <div>
                  <span className="text-sm font-medium text-gray-500">Logros deportivos:</span>
                  <ul className="text-sm text-gray-900 mt-1 space-y-1">
                    {applicant.achievements.map((achievement, index) => (
                      <li key={index} className="flex items-start">
                        <span className="text-gray-400 mr-2">•</span>
                        {achievement}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Application Metadata */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Información de la Aplicación</h3>
          <div className="space-y-3">
            <div>
              <span className="text-sm font-medium text-gray-500">Fecha de creación:</span>
              <p className="text-sm text-gray-900">{formatDate(applicant.createdAt)}</p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">Última actualización:</span>
              <p className="text-sm text-gray-900">{formatDate(applicant.updatedAt)}</p>
            </div>
            {applicant.submittedAt && (
              <div>
                <span className="text-sm font-medium text-gray-500">Fecha de envío:</span>
                <p className="text-sm text-gray-900">{formatDate(applicant.submittedAt)}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
};