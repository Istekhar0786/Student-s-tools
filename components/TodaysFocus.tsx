import React from 'react';
import { Task, Priority } from '../types';
import { TrashIcon } from './icons/TrashIcon';

interface TodaysFocusProps {
  tasks: Task[];
  onCompleteTask: (taskId: string) => void;
}

const priorityClasses: Record<Priority, string> = {
    [Priority.High]: 'bg-red-500/20 text-red-300',
    [Priority.Medium]: 'bg-yellow-500/20 text-yellow-300',
    [Priority.Low]: 'bg-green-500/20 text-green-300',
};

export const TodaysFocus: React.FC<TodaysFocusProps> = ({ tasks, onCompleteTask }) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const todaysTasks = tasks.filter(task => task.dueDate === todayStr);

    return (
        <div className="bg-brand-surface rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-brand-text-primary mb-4">Today's Focus</h2>
            {todaysTasks.length > 0 ? (
                <ul className="space-y-3">
                    {todaysTasks.map(task => (
                        <li key={task.id} className="flex items-center justify-between bg-brand-primary p-3 rounded-md group">
                            <div>
                                <p className="text-brand-text-primary font-medium">{task.name}</p>
                                 <span className={`text-xs font-semibold px-2 py-1 rounded-full mt-1 inline-block ${priorityClasses[task.priority]}`}>
                                    {task.priority}
                                </span>
                            </div>
                            <button 
                                onClick={() => onCompleteTask(task.id)}
                                className="p-2 rounded-full bg-green-500/20 text-green-300 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-green-500/40"
                                aria-label={`Complete task ${task.name}`}
                                title="Complete Task"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            </button>
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="text-center text-brand-text-secondary py-4">
                     <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="mt-2">Nothing due today. Enjoy your break!</p>
                </div>
            )}
        </div>
    );
};
