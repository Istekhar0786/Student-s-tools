import React, { useState } from 'react';
import { Task, Priority, TaskType } from '../types';
import { PlusIcon } from './icons/PlusIcon';
import { TrashIcon } from './icons/TrashIcon';

interface TaskInputProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
}

type InputMode = 'task' | 'learning';

const priorityClasses: Record<Priority, string> = {
    [Priority.High]: 'bg-red-500/20 text-red-300 border-red-500/50',
    [Priority.Medium]: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/50',
    [Priority.Low]: 'bg-green-500/20 text-green-300 border-green-500/50',
};

export const TaskInput: React.FC<TaskInputProps> = ({ tasks, setTasks }) => {
  const [taskName, setTaskName] = useState('');
  const [priority, setPriority] = useState<Priority>(Priority.Medium);
  const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [revisionInterval, setRevisionInterval] = useState(10);
  const [inputMode, setInputMode] = useState<InputMode>('task');


  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (taskName.trim() === '') return;

    let newTask: Task;

    if (inputMode === 'learning') {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const futureDate = new Date(today);
        futureDate.setDate(today.getDate() + revisionInterval);
        
        newTask = {
          id: new Date().toISOString(),
          name: `Revise: ${taskName.trim()}`,
          priority,
          type: TaskType.Revision,
          dueDate: futureDate.toISOString().split('T')[0],
          revisionInterval: revisionInterval,
          originalTopic: taskName.trim(),
        };
    } else { // 'task' mode
        newTask = {
            id: new Date().toISOString(),
            name: taskName.trim(),
            priority,
            type: TaskType.OneTime,
            dueDate: dueDate,
        };
    }
    
    setTasks(prevTasks => [...prevTasks, newTask].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()));
    
    setTaskName('');
    setPriority(Priority.Medium);
  };

  const removeTask = (id: string) => {
    setTasks(tasks.filter((task) => task.id !== id));
  };

  return (
    <div className="flex-grow flex flex-col">
      <h2 className="text-2xl font-bold mb-4 text-brand-text-primary">Manage Your Day</h2>
      <form onSubmit={addTask} className="mb-6">
        <div className="mb-4">
          <label className="block text-sm font-medium text-brand-text-secondary mb-2">I want to...</label>
          <div className="flex bg-brand-primary rounded-md p-1">
            <button
              type="button"
              onClick={() => setInputMode('task')}
              className={`flex-1 p-2 rounded-md text-sm transition-all text-center ${
                inputMode === 'task'
                  ? 'bg-brand-secondary text-white font-bold shadow'
                  : 'hover:bg-brand-primary/70 text-brand-text-secondary'
              }`}
            >
              Add a Task
            </button>
            <button
              type="button"
              onClick={() => setInputMode('learning')}
              className={`flex-1 p-2 rounded-md text-sm transition-all text-center ${
                inputMode === 'learning'
                  ? 'bg-brand-secondary text-white font-bold shadow'
                  : 'hover:bg-brand-primary/70 text-brand-text-secondary'
              }`}
            >
              Log What I Learned
            </button>
          </div>
        </div>
        
        <div className="mb-4">
          <label htmlFor="taskName" className="block text-sm font-medium text-brand-text-secondary mb-2">
            {inputMode === 'task' ? 'Task Name' : 'Topic I Learned'}
          </label>
          <input
            id="taskName"
            type="text"
            value={taskName}
            onChange={(e) => setTaskName(e.target.value)}
            placeholder={inputMode === 'task' ? "e.g., Finish project proposal" : "e.g., JavaScript Promises"}
            className="w-full bg-brand-primary border border-brand-secondary text-brand-text-primary rounded-md p-2 focus:ring-brand-accent focus:border-brand-accent"
            required
          />
        </div>

        {inputMode === 'task' && (
          <div className="mb-4">
            <label htmlFor="dueDate" className="block text-sm font-medium text-brand-text-secondary mb-2">
              Due Date
            </label>
            <input
              id="dueDate"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full bg-brand-primary border border-brand-secondary text-brand-text-primary rounded-md p-2 focus:ring-brand-accent focus:border-brand-accent"
              required
            />
          </div>
        )}

        {inputMode === 'learning' && (
          <div className="mb-4">
            <label htmlFor="revisionInterval" className="block text-sm font-medium text-brand-text-secondary mb-2">
              Remind me to revise in... (days)
            </label>
            <input
              id="revisionInterval"
              type="number"
              value={revisionInterval}
              onChange={(e) => setRevisionInterval(parseInt(e.target.value, 10) || 1)}
              min="1"
              className="w-full bg-brand-primary border border-brand-secondary text-brand-text-primary rounded-md p-2 focus:ring-brand-accent focus:border-brand-accent"
              required
            />
          </div>
        )}

        <div className="mb-4">
          <label className="block text-sm font-medium text-brand-text-secondary mb-2">Priority</label>
          <div className="flex gap-2">
            {Object.values(Priority).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setPriority(value)}
                className={`flex-1 p-2 rounded-md text-sm transition-all ${
                  priority === value
                    ? 'ring-2 ring-brand-accent text-white font-bold'
                    : 'bg-brand-primary hover:bg-brand-primary/70 text-brand-text-secondary'
                }`}
              >
                {value}
              </button>
            ))}
          </div>
        </div>
        <button type="submit" className="w-full flex items-center justify-center gap-2 bg-brand-secondary hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-md transition-colors">
          <PlusIcon />
          Add to List
        </button>
      </form>
      <div className="flex-grow overflow-y-auto pr-2 -mr-2" style={{maxHeight: '400px'}}>
        <h3 className="text-lg font-semibold text-brand-text-primary mb-2 sticky top-0 bg-brand-surface py-2">Upcoming ({tasks.length})</h3>
        <ul className="space-y-3">
          {tasks.map((task) => (
            <li
              key={task.id}
              className="flex items-center justify-between bg-brand-primary p-3 rounded-md animate-fade-in"
            >
              <div>
                <p className="text-brand-text-primary font-medium">{task.name}</p>
                <p className="text-xs text-brand-text-secondary">
                    Due: {new Date(task.dueDate + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                </p>
                <span className={`text-xs font-semibold px-2 py-1 rounded-full border ${priorityClasses[task.priority]}`}>
                  {task.priority}
                </span>
              </div>
              <button onClick={() => removeTask(task.id)} className="text-gray-400 hover:text-brand-accent transition-colors p-1 rounded-full" aria-label={`Remove task ${task.name}`}>
                <TrashIcon />
              </button>
            </li>
          ))}
           {tasks.length === 0 && (
             <p className="text-brand-text-secondary text-center py-4">Add some tasks or learning logs to get started!</p>
           )}
        </ul>
      </div>
    </div>
  );
};
