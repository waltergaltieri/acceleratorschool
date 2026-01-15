import React, { useState, useMemo } from 'react';
import { Button } from './Button';

export interface TimeSlot {
  id: string;
  date: Date;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  isSelected?: boolean;
}

export interface CalendarProps {
  availableSlots: TimeSlot[];
  selectedSlot?: TimeSlot | null;
  onSlotSelect: (slot: TimeSlot) => void;
  className?: string;
}

export const Calendar: React.FC<CalendarProps> = ({
  availableSlots,
  selectedSlot,
  onSlotSelect,
  className = ''
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  // Get the start of the current month
  const monthStart = useMemo(() => {
    const start = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    return start;
  }, [currentDate]);

  // Get the end of the current month
  const monthEnd = useMemo(() => {
    const end = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
    return end;
  }, [currentDate]);

  // Get the start of the calendar (including previous month days)
  const calendarStart = useMemo(() => {
    const start = new Date(monthStart);
    start.setDate(start.getDate() - start.getDay());
    return start;
  }, [monthStart]);

  // Get the end of the calendar (including next month days)
  const calendarEnd = useMemo(() => {
    const end = new Date(monthEnd);
    end.setDate(end.getDate() + (6 - end.getDay()));
    return end;
  }, [monthEnd]);

  // Generate calendar days
  const calendarDays = useMemo(() => {
    const days = [];
    const current = new Date(calendarStart);

    while (current <= calendarEnd) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }

    return days;
  }, [calendarStart, calendarEnd]);

  // Group slots by date
  const slotsByDate = useMemo(() => {
    const grouped: Record<string, TimeSlot[]> = {};
    
    availableSlots.forEach(slot => {
      const dateKey = slot.date.toDateString();
      if (!grouped[dateKey]) {
        grouped[dateKey] = [];
      }
      grouped[dateKey].push(slot);
    });

    return grouped;
  }, [availableSlots]);

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(newDate.getMonth() - 1);
      } else {
        newDate.setMonth(newDate.getMonth() + 1);
      }
      return newDate;
    });
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isCurrentMonth = (date: Date) => {
    return date.getMonth() === currentDate.getMonth();
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className={`bg-white rounded-lg border border-gray-200 ${className}`}>
      {/* Calendar Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigateMonth('prev')}
          className="p-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Button>
        
        <h2 className="text-lg font-semibold text-gray-900">
          {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
        </h2>
        
        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigateMonth('next')}
          className="p-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Button>
      </div>

      {/* Calendar Grid */}
      <div className="p-4">
        {/* Day headers */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {dayNames.map(day => (
            <div key={day} className="p-2 text-center text-sm font-medium text-gray-500">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar days */}
        <div className="grid grid-cols-7 gap-1">
          {calendarDays.map((date, index) => {
            const dateKey = date.toDateString();
            const daySlots = slotsByDate[dateKey] || [];
            const hasSlots = daySlots.length > 0;
            const isCurrentMonthDay = isCurrentMonth(date);
            const isTodayDate = isToday(date);

            return (
              <div
                key={index}
                className={`min-h-[80px] p-1 border border-gray-100 rounded ${
                  !isCurrentMonthDay ? 'bg-gray-50' : 'bg-white'
                }`}
              >
                <div
                  className={`text-sm font-medium mb-1 ${
                    isTodayDate
                      ? 'text-violet-600 font-bold'
                      : isCurrentMonthDay
                      ? 'text-gray-900'
                      : 'text-gray-400'
                  }`}
                >
                  {date.getDate()}
                </div>

                {/* Time slots for this day */}
                {hasSlots && (
                  <div className="space-y-1">
                    {daySlots.slice(0, 3).map(slot => (
                      <button
                        key={slot.id}
                        onClick={() => onSlotSelect(slot)}
                        disabled={!slot.isAvailable}
                        className={`w-full text-xs px-1 py-0.5 rounded text-left transition-colors ${
                          selectedSlot?.id === slot.id
                            ? 'bg-violet-600 text-white'
                            : slot.isAvailable
                            ? 'bg-violet-100 text-violet-700 hover:bg-violet-200'
                            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        }`}
                      >
                        {formatTime(slot.startTime)}
                      </button>
                    ))}
                    {daySlots.length > 3 && (
                      <div className="text-xs text-gray-500 text-center">
                        +{daySlots.length - 3} more
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Calendar;