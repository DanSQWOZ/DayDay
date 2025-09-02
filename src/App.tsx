import React, { useState, useEffect } from 'react';
import { Calendar } from './components/Calendar';
import { DayEditor } from './components/DayEditor';
import { ViewSelector } from './components/ViewSelector';
import { ChevronDown } from 'lucide-react';

export interface DayEntry {
  id: string;
  date: string;
  content: string;
  images: Array<{
    id: string;
    url: string;
    position: { x: number; y: number };
  }>;
}

export type ViewMode = 'month' | 'year';

export default function App() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [entries, setEntries] = useState<DayEntry[]>([]);
  const [showViewSelector, setShowViewSelector] = useState(false);

  // Load entries from localStorage on mount
  useEffect(() => {
    const savedEntries = localStorage.getItem('dayday-entries');
    if (savedEntries) {
      setEntries(JSON.parse(savedEntries));
    }
  }, []);

  // Save entries to localStorage whenever entries change
  useEffect(() => {
    localStorage.setItem('dayday-entries', JSON.stringify(entries));
  }, [entries]);

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
  };

  const handleBackToCalendar = () => {
    setSelectedDate(null);
  };

  const handleSaveEntry = (entry: DayEntry) => {
    setEntries(prev => {
      const existing = prev.findIndex(e => e.date === entry.date);
      if (existing >= 0) {
        const newEntries = [...prev];
        newEntries[existing] = entry;
        return newEntries;
      }
      return [...prev, entry];
    });
  };

  const handleDeleteEntry = (date: string) => {
    setEntries(prev => prev.filter(e => e.date !== date));
  };

  const getEntryForDate = (date: Date): DayEntry | undefined => {
    const dateStr = date.toISOString().split('T')[0];
    return entries.find(entry => entry.date === dateStr);
  };

  const hasEntryForDate = (date: Date): boolean => {
    return getEntryForDate(date) !== undefined;
  };

  if (selectedDate) {
    return (
      <DayEditor
        date={selectedDate}
        entry={getEntryForDate(selectedDate)}
        onBack={handleBackToCalendar}
        onSave={handleSaveEntry}
        onDelete={handleDeleteEntry}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-semibold text-gray-900">DayDay</h1>
            
            {/* View Selector */}
            <div className="relative">
              <button
                onClick={() => setShowViewSelector(!showViewSelector)}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <span className="capitalize">{viewMode === 'month' ? 'Месяц' : 'Год'}</span>
                <ChevronDown className="w-4 h-4" />
              </button>
              
              <ViewSelector
                isOpen={showViewSelector}
                currentDate={currentDate}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                onDateChange={setCurrentDate}
                onClose={() => setShowViewSelector(false)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Calendar */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        <Calendar
          currentDate={currentDate}
          viewMode={viewMode}
          onDateSelect={handleDateSelect}
          onDateChange={setCurrentDate}
          hasEntryForDate={hasEntryForDate}
        />
      </div>
    </div>
  );
}