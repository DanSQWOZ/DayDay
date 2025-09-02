import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ViewMode } from '../App';

interface CalendarProps {
  currentDate: Date;
  viewMode: ViewMode;
  onDateSelect: (date: Date) => void;
  onDateChange: (date: Date) => void;
  hasEntryForDate: (date: Date) => boolean;
}

export function Calendar({ 
  currentDate, 
  viewMode, 
  onDateSelect, 
  onDateChange, 
  hasEntryForDate 
}: CalendarProps) {
  const today = new Date();
  
  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    onDateChange(newDate);
  };

  const navigateYear = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (direction === 'prev') {
      newDate.setFullYear(newDate.getFullYear() - 1);
    } else {
      newDate.setFullYear(newDate.getFullYear() + 1);
    }
    onDateChange(newDate);
  };

  if (viewMode === 'year') {
    return <YearView currentDate={currentDate} onDateSelect={onDateSelect} hasEntryForDate={hasEntryForDate} onNavigate={navigateYear} />;
  }

  return <MonthView currentDate={currentDate} onDateSelect={onDateSelect} hasEntryForDate={hasEntryForDate} onNavigate={navigateMonth} />;
}

interface MonthViewProps {
  currentDate: Date;
  onDateSelect: (date: Date) => void;
  hasEntryForDate: (date: Date) => boolean;
  onNavigate: (direction: 'prev' | 'next') => void;
}

function MonthView({ currentDate, onDateSelect, hasEntryForDate, onNavigate }: MonthViewProps) {
  const today = new Date();
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const startDate = new Date(firstDayOfMonth);
  startDate.setDate(startDate.getDate() - ((firstDayOfMonth.getDay() + 6) % 7));

  const days = [];
  const current = new Date(startDate);
  
  for (let i = 0; i < 42; i++) {
    days.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }

  const monthNames = [
    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
  ];

  const dayNames = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Month Header */}
      <div className="flex items-center justify-between p-6 bg-gray-50 border-b border-gray-100">
        <button
          onClick={() => onNavigate('prev')}
          className="p-2 hover:bg-gray-200 rounded-full transition-colors"
        >
          <ChevronLeft className="w-5 h-5 text-gray-600" />
        </button>
        
        <h2 className="text-xl font-semibold text-gray-900">
          {monthNames[month]} {year}
        </h2>
        
        <button
          onClick={() => onNavigate('next')}
          className="p-2 hover:bg-gray-200 rounded-full transition-colors"
        >
          <ChevronRight className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      {/* Day Headers */}
      <div className="grid grid-cols-7 border-b border-gray-100">
        {dayNames.map((day, index) => (
          <div
            key={day}
            className={`p-3 text-center text-sm font-medium ${
              index >= 5 ? 'text-red-500' : 'text-gray-500'
            }`}
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 calendar-grid">
        {days.map((day, index) => {
          const isCurrentMonth = day.getMonth() === month;
          const isToday = day.toDateString() === today.toDateString();
          const isWeekend = day.getDay() === 0 || day.getDay() === 6;
          const hasEntry = hasEntryForDate(day);

          return (
            <button
              key={index}
              onClick={() => onDateSelect(day)}
              className={`
                calendar-day calendar-transition relative p-4 h-16 border-r border-b border-gray-100 hover:bg-gray-50
                ${!isCurrentMonth ? 'text-gray-300 bg-gray-25' : ''}
                ${isWeekend && isCurrentMonth ? 'bg-red-25' : ''}
                ${isToday ? 'bg-blue-50' : ''}
                ${hasEntry ? 'bg-green-50' : ''}
              `}
            >
              <span
                className={`
                  inline-flex items-center justify-center w-8 h-8 rounded-full calendar-transition
                  ${isToday ? 'bg-blue-500 text-white' : ''}
                  ${hasEntry && !isToday ? 'bg-green-500 text-white' : ''}
                  ${isWeekend && isCurrentMonth && !isToday && !hasEntry ? 'text-red-500' : ''}
                `}
              >
                {day.getDate()}
              </span>
              {hasEntry && (
                <div className="absolute bottom-1 right-1 w-2 h-2 bg-green-500 rounded-full" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface YearViewProps {
  currentDate: Date;
  onDateSelect: (date: Date) => void;
  hasEntryForDate: (date: Date) => boolean;
  onNavigate: (direction: 'prev' | 'next') => void;
}

function YearView({ currentDate, onDateSelect, hasEntryForDate, onNavigate }: YearViewProps) {
  const year = currentDate.getFullYear();
  const today = new Date();

  const monthNames = [
    'Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн',
    'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'
  ];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Year Header */}
      <div className="flex items-center justify-between p-6 bg-gray-50 border-b border-gray-100">
        <button
          onClick={() => onNavigate('prev')}
          className="p-2 hover:bg-gray-200 rounded-full transition-colors"
        >
          <ChevronLeft className="w-5 h-5 text-gray-600" />
        </button>
        
        <h2 className="text-xl font-semibold text-gray-900">{year}</h2>
        
        <button
          onClick={() => onNavigate('next')}
          className="p-2 hover:bg-gray-200 rounded-full transition-colors"
        >
          <ChevronRight className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      {/* Months Grid */}
      <div className="p-6 grid year-grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {Array.from({ length: 12 }, (_, monthIndex) => {
          const monthDate = new Date(year, monthIndex, 1);
          const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
          const firstDayOfMonth = new Date(year, monthIndex, 1);
          const startDay = (firstDayOfMonth.getDay() + 6) % 7;

          return (
            <div key={monthIndex} className="month-mini bg-gray-50 rounded-lg p-3">
              <h3 className="text-sm font-medium text-gray-700 mb-2 text-center">
                {monthNames[monthIndex]}
              </h3>
              
              <div className="grid grid-cols-7 gap-1">
                {/* Empty cells for days before month starts */}
                {Array.from({ length: startDay }, (_, i) => (
                  <div key={`empty-${i}`} className="w-6 h-6" />
                ))}
                
                {/* Days of the month */}
                {Array.from({ length: daysInMonth }, (_, dayIndex) => {
                  const day = new Date(year, monthIndex, dayIndex + 1);
                  const isToday = day.toDateString() === today.toDateString();
                  const hasEntry = hasEntryForDate(day);
                  const isWeekend = day.getDay() === 0 || day.getDay() === 6;

                  return (
                    <button
                      key={dayIndex}
                      onClick={() => onDateSelect(day)}
                      className={`
                        w-6 h-6 text-xs rounded-full calendar-transition hover:bg-gray-200
                        ${isToday ? 'bg-blue-500 text-white' : ''}
                        ${hasEntry && !isToday ? 'bg-green-500 text-white' : ''}
                        ${isWeekend && !isToday && !hasEntry ? 'text-red-500' : ''}
                      `}
                    >
                      {dayIndex + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}