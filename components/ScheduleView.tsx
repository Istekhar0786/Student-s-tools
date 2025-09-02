import React from 'react';
import { Schedule } from '../types';
import { DAYS_OF_WEEK } from '../constants';
import { TaskCard } from './TaskCard';

interface ScheduleViewProps {
  schedule: Schedule | null;
  isLoading: boolean;
  onCompleteTask: (taskId: string) => void;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({ schedule, isLoading, onCompleteTask }) => {
  const renderContent = () => {
    if (isLoading) {
      return (
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7 gap-4">
            {DAYS_OF_WEEK.map(day => (
                <div key={day} className="bg-brand-surface rounded-lg p-4 animate-pulse">
                    <div className="h-6 bg-brand-primary rounded-md w-3/4 mb-4"></div>
                    <div className="space-y-3">
                        <div className="h-16 bg-brand-primary rounded-md"></div>
                        <div className="h-16 bg-brand-primary rounded-md w-5/6"></div>
                    </div>
                </div>
            ))}
        </div>
      );
    }
    if (!schedule) {
      return (
        <div className="flex flex-col items-center justify-center h-full bg-brand-surface rounded-lg p-8 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-brand-secondary mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          <h2 className="text-2xl font-bold text-brand-text-primary">Your Weekly Schedule</h2>
          <p className="text-brand-text-secondary mt-2">
            Add tasks with due dates for the upcoming week, then click "Generate Week's Schedule" to see them organized with time slots.
          </p>
        </div>
      );
    }
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7 gap-4">
        {DAYS_OF_WEEK.map((day) => (
          <div key={day} className="bg-brand-surface rounded-lg p-4">
            <h3 className="font-bold text-xl text-center text-brand-text-primary mb-4">{day}</h3>
            <div className="space-y-3">
                {schedule[day] && schedule[day].length > 0 ? (
                    schedule[day].map((task, index) => <TaskCard key={index} task={task} onCompleteTask={onCompleteTask} />)
                ) : (
                    <p className="text-sm text-brand-text-secondary text-center h-full flex items-center justify-center">No tasks scheduled.</p>
                )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="w-full h-full">
      {renderContent()}
    </div>
  );
};