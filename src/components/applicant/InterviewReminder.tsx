import React from 'react';
import { Card, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import type { Interview } from '../../types';

export interface InterviewReminderProps {
  interview: Interview;
  className?: string;
}

export const InterviewReminder: React.FC<InterviewReminderProps> = ({
  interview,
  className = ''
}) => {
  const interviewDate = new Date(interview.scheduledAt);
  const now = new Date();
  const timeDiff = interviewDate.getTime() - now.getTime();
  const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
  const hoursDiff = Math.ceil(timeDiff / (1000 * 3600));

  // Don't show reminder for past interviews
  if (timeDiff <= 0) return null;

  const getReminderText = () => {
    if (hoursDiff <= 1) {
      return 'Your interview is starting soon!';
    } else if (hoursDiff <= 24) {
      return `Your interview is in ${hoursDiff} hour${hoursDiff > 1 ? 's' : ''}`;
    } else if (daysDiff <= 7) {
      return `Your interview is in ${daysDiff} day${daysDiff > 1 ? 's' : ''}`;
    } else {
      return `Your interview is scheduled for ${interviewDate.toLocaleDateString()}`;
    }
  };

  const getReminderVariant = () => {
    if (hoursDiff <= 1) return 'error';
    if (hoursDiff <= 24) return 'warning';
    if (daysDiff <= 7) return 'info';
    return 'default';
  };

  const formatDateTime = (dateTime: string) => {
    const date = new Date(dateTime);
    return {
      date: date.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      }),
      time: date.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      })
    };
  };

  const { date, time } = formatDateTime(interview.scheduledAt);

  return (
    <Card className={`border-l-4 ${
      hoursDiff <= 1 ? 'border-l-red-500 bg-red-50' :
      hoursDiff <= 24 ? 'border-l-yellow-500 bg-yellow-50' :
      daysDiff <= 7 ? 'border-l-blue-500 bg-blue-50' :
      'border-l-violet-500 bg-violet-50'
    } ${className}`}>
      <CardContent className="py-3">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0 mt-0.5">
              <svg className={`w-5 h-5 ${
                hoursDiff <= 1 ? 'text-red-500' :
                hoursDiff <= 24 ? 'text-yellow-500' :
                daysDiff <= 7 ? 'text-blue-500' :
                'text-violet-500'
              }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <p className="font-medium text-gray-900">Interview Reminder</p>
                <Badge variant={getReminderVariant()} size="sm">
                  {hoursDiff <= 1 ? 'Starting Soon' :
                   hoursDiff <= 24 ? 'Today' :
                   daysDiff <= 7 ? 'This Week' :
                   'Upcoming'}
                </Badge>
              </div>
              <p className="text-sm text-gray-600 mb-1">
                {getReminderText()}
              </p>
              <div className="text-sm text-gray-500">
                <p>{date}</p>
                <p>{time}</p>
                {interview.interviewerName && (
                  <p>with {interview.interviewerName}</p>
                )}
              </div>
            </div>
          </div>
          
          {interview.meetingLink && (
            <div className="flex-shrink-0">
              <a
                href={interview.meetingLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-violet-600 bg-violet-100 hover:bg-violet-200 rounded-md transition-colors"
              >
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
                Join
              </a>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default InterviewReminder;