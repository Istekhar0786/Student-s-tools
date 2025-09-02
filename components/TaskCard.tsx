import React from 'react';
import { ScheduledTask, Priority } from '../types';

interface TaskCardProps {
  task: ScheduledTask;
  onCompleteTask: (taskId: string) => void;
}

const priorityStyles: Record<Priority, { border: string; background: string; text: string }> = {
    [Priority.High]: { border: 'border-red-500/80', background: 'bg-red-500/10', text: 'text-red-300' },
    [Priority.Medium]: { border: 'border-yellow-500/80', background: 'bg-yellow-500/10', text: 'text-yellow-300' },
    [Priority.Low]: { border: 'border-green-500/80', background: 'bg-green-500/10', text: 'text-green-300' },
};

export const TaskCard: React.FC<TaskCardProps> = ({ task, onCompleteTask }) => {
    const styles = priorityStyles[task.priority] || priorityStyles[Priority.Medium];
    
    return (
        <div className={`p-3 rounded-lg border-l-4 ${styles.border} ${styles.background} transition-shadow hover:shadow-lg group relative`}>
            <p className="font-semibold text-brand-text-primary text-sm pr-6">{task.name}</p>
            <p className="text-xs text-brand-text-secondary mt-1">{task.time}</p>
            <p className={`text-xs font-bold mt-2 ${styles.text}`}>{task.priority} Priority</p>
             <button 
                onClick={() => onCompleteTask(task.id)}
                className="absolute top-2 right-2 p-1 rounded-full bg-green-500/20 text-green-300 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-green-500/40"
                aria-label={`Complete task ${task.name}`}
                title="Complete Task"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
            </button>
        </div>
    );
};