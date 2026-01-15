import React from 'react';
import { Card } from '../../ui/Card';
import { Badge } from '../../ui/Badge';
import type { Message, MessageType } from '../../../types';

interface MessageCenterSectionProps {
  messages: Message[];
}

export const MessageCenterSection: React.FC<MessageCenterSectionProps> = ({ messages }) => {
  const getMessageIcon = (type: MessageType) => {
    switch (type) {
      case 'info':
        return (
          <div className="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-full">
            <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        );
      case 'success':
        return (
          <div className="flex items-center justify-center w-8 h-8 bg-green-100 rounded-full">
            <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        );
      case 'warning':
        return (
          <div className="flex items-center justify-center w-8 h-8 bg-yellow-100 rounded-full">
            <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
        );
      case 'error':
        return (
          <div className="flex items-center justify-center w-8 h-8 bg-red-100 rounded-full">
            <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        );
      default:
        return (
          <div className="flex items-center justify-center w-8 h-8 bg-gray-100 rounded-full">
            <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
        );
    }
  };

  const getMessageColor = (type: MessageType): 'default' | 'success' | 'warning' | 'error' => {
    switch (type) {
      case 'success':
        return 'success';
      case 'warning':
        return 'warning';
      case 'error':
        return 'error';
      default:
        return 'default';
    }
  };

  const getTypeText = (type: MessageType): string => {
    switch (type) {
      case 'info':
        return 'Información';
      case 'success':
        return 'Éxito';
      case 'warning':
        return 'Advertencia';
      case 'error':
        return 'Error';
      default:
        return type;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      return 'Hace menos de 1 hora';
    } else if (diffInHours < 24) {
      return `Hace ${diffInHours} hora${diffInHours !== 1 ? 's' : ''}`;
    } else if (diffInHours < 48) {
      return 'Ayer';
    } else {
      return date.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };

  const getSentByText = (sentBy: string) => {
    if (sentBy === 'system') {
      return 'Sistema';
    }
    // In a real app, you'd look up the user name by ID
    return sentBy.startsWith('staff_') ? 'Staff' : sentBy;
  };

  const isExpired = (message: Message) => {
    if (!message.expiresAt) return false;
    return new Date(message.expiresAt) < new Date();
  };

  // Sort messages by date (newest first)
  const sortedMessages = [...messages].sort((a, b) => 
    new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime()
  );

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">
          Centro de Mensajes
        </h2>
        <div className="flex items-center space-x-2">
          <div className="text-sm text-gray-600">
            {messages.length} mensaje{messages.length !== 1 ? 's' : ''}
          </div>
          {messages.some(m => !m.isRead) && (
            <Badge variant="warning" className="text-xs">
              {messages.filter(m => !m.isRead).length} sin leer
            </Badge>
          )}
        </div>
      </div>

      {sortedMessages.length === 0 ? (
        <div className="text-center py-8">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No hay mensajes</h3>
          <p className="mt-1 text-sm text-gray-500">
            Los mensajes enviados al aplicante aparecerán aquí.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {sortedMessages.map((message) => (
            <div
              key={message.id}
              className={`border rounded-lg p-4 transition-colors ${
                !message.isRead 
                  ? 'border-blue-200 bg-blue-50' 
                  : isExpired(message)
                  ? 'border-gray-200 bg-gray-50 opacity-75'
                  : 'border-gray-200 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  {getMessageIcon(message.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <h4 className="text-sm font-medium text-gray-900">
                        {message.title}
                      </h4>
                      <Badge variant={getMessageColor(message.type)} className="text-xs">
                        {getTypeText(message.type)}
                      </Badge>
                      {!message.isRead && (
                        <Badge variant="warning" className="text-xs">
                          Sin leer
                        </Badge>
                      )}
                      {isExpired(message) && (
                        <Badge variant="error" className="text-xs">
                          Expirado
                        </Badge>
                      )}
                    </div>
                    <div className="text-right text-xs text-gray-500">
                      <p>{formatDate(message.sentAt)}</p>
                      <p>por {getSentByText(message.sentBy)}</p>
                    </div>
                  </div>
                  
                  <p className="text-sm text-gray-700 mb-2">
                    {message.content}
                  </p>
                  
                  {message.expiresAt && !isExpired(message) && (
                    <div className="text-xs text-gray-500">
                      <p>
                        Expira: {new Date(message.expiresAt).toLocaleDateString('es-ES', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};