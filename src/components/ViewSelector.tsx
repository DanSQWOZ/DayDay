import React, { useRef, useEffect } from 'react';
import { ViewMode } from '../App';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ViewSelectorProps {
  isOpen: boolean;
  currentDate: Date;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onDateChange: (date: Date) => void;
  onClose: () => void;
}

export function ViewSelector({
  isOpen,
  currentDate,
  viewMode,
  onViewModeChange,
  onDateChange,
  onClose
}: ViewSelectorProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        onClose();
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  const monthNames = [
    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
  ];

  const handleViewModeChange = (mode: ViewMode) => {
    onViewModeChange(mode);
    onClose();
  };

  const handleMonthChange = (monthIndex: number) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(monthIndex);
    onDateChange(newDate);
    onClose();
  };

  const handleYearChange = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (direction === 'prev') {
      newDate.setFullYear(newDate.getFullYear() - 1);
    } else {
      newDate.setFullYear(newDate.getFullYear() + 1);
    }
    onDateChange(newDate);
  };

  return (
    <div className="absolute top-full right-0 mt-2 z-50">
      <div
        ref={ref}
        className="bg-white rounded-xl shadow-lg border border-gray-200 min-w-[320px] overflow-hidden"
      >
        {/* View Mode Toggle */}
        <div className="p-4 border-b border-gray-100">
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => handleViewModeChange('month')}
              className={`flex-1 py-2 px-4 rounded-md transition-colors ${
                viewMode === 'month'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Месяц
            </button>
            <button
              onClick={() => handleViewModeChange('year')}
              className={`flex-1 py-2 px-4 rounded-md transition-colors ${
                viewMode === 'year'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Год
            </button>
          </div>
        </div>

        {/* Year Navigation */}
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <button
              onClick={() => handleYearChange('prev')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-semibold text-gray-900">{currentYear}</span>
            <button
              onClick={() => handleYearChange('next')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Month Grid */}
        <div className="p-4">
          <div className="grid grid-cols-3 gap-2">
            {monthNames.map((month, index) => (
              <button
                key={index}
                onClick={() => handleMonthChange(index)}
                className={`py-2 px-3 rounded-lg text-sm transition-colors ${
                  index === currentMonth
                    ? 'bg-blue-500 text-white'
                    : 'hover:bg-gray-100 text-gray-700'
                }`}
              >
                {month}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}