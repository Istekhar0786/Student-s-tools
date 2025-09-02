import React, { useState, useCallback, useEffect } from 'react';
import { TaskInput } from './components/TaskInput';
import { ScheduleView } from './components/ScheduleView';
import { TodaysFocus } from './components/TodaysFocus';
import { ClassScheduleView } from './components/ClassScheduleView';
import { generateSchedule } from './services/geminiService';
import { Task, Schedule, TaskType, Class } from './types';
import { SparklesIcon } from './components/icons/SparklesIcon';

type Tab = 'planner' | 'classes';

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const savedTasks = localStorage.getItem('tasks');
      return savedTasks ? JSON.parse(savedTasks) : [];
    } catch (error) {
      console.error("Failed to parse tasks from localStorage", error);
      return [];
    }
  });
  const [classSchedule, setClassSchedule] = useState<Class[]>(() => {
    try {
      const savedClasses = localStorage.getItem('classSchedule');
      return savedClasses ? JSON.parse(savedClasses) : [];
    } catch (error) {
      console.error("Failed to parse class schedule from localStorage", error);
      return [];
    }
  });

  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('planner');

  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('classSchedule', JSON.stringify(classSchedule));
  }, [classSchedule]);


  useEffect(() => {
    if ("Notification" in window && Notification.permission !== "granted" && Notification.permission !== "denied") {
        Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    const checkReminders = () => {
        if (Notification.permission !== "granted") return;

        const todayStr = new Date().toISOString().split('T')[0];
        tasks.forEach(task => {
            if (task.dueDate === todayStr) {
                const notificationKey = `notif_sent_${task.id}`;
                if (!localStorage.getItem(notificationKey)) {
                    new Notification("Task Reminder", {
                        body: `Don't forget: ${task.name}`,
                    });
                    localStorage.setItem(notificationKey, 'true');
                }
            }
        });
    };

    const intervalId = setInterval(checkReminders, 60000); // Check every minute
    return () => clearInterval(intervalId);
  }, [tasks]);


  const handleCompleteTask = useCallback((completedTaskId: string) => {
    const completedTask = tasks.find(t => t.id === completedTaskId);
    if (!completedTask) return;

    if (completedTask.type === TaskType.Revision && completedTask.revisionInterval && completedTask.originalTopic) {
        const nextDueDate = new Date();
        nextDueDate.setHours(0,0,0,0);
        nextDueDate.setDate(nextDueDate.getDate() + completedTask.revisionInterval);

        const nextRevisionTask: Task = {
            ...completedTask,
            id: new Date().toISOString(),
            dueDate: nextDueDate.toISOString().split('T')[0],
        };
        
        setTasks(prevTasks => [
            ...prevTasks.filter(t => t.id !== completedTaskId),
            nextRevisionTask
        ].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()));

    } else {
        setTasks(prevTasks => prevTasks.filter(t => t.id !== completedTaskId));
    }
    
    setSchedule(null);
  }, [tasks]);

  const handleGenerateSchedule = useCallback(async () => {
    const today = new Date();
    today.setHours(0,0,0,0);
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);

    const upcomingTasks = tasks.filter(task => {
        const taskDate = new Date(task.dueDate);
        return taskDate >= today && taskDate < nextWeek;
    });


    if (upcomingTasks.length === 0) {
      setError("No tasks scheduled for the upcoming week. Add some tasks due in the next 7 days.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setSchedule(null);
    try {
      const newSchedule = await generateSchedule(upcomingTasks);
      setSchedule(newSchedule);
    } catch (err) {
      console.error(err);
      setError("Failed to generate schedule. The AI might be busy. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  }, [tasks]);

  const TabButton: React.FC<{tabName: Tab; label: string;}> = ({ tabName, label }) => (
    <button
      onClick={() => setActiveTab(tabName)}
      className={`px-4 py-2 text-sm sm:text-base font-medium rounded-md transition-colors ${
        activeTab === tabName
          ? 'bg-brand-accent text-white'
          : 'text-brand-text-secondary hover:bg-brand-primary'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-brand-bg font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-brand-text-primary mb-2">
            AI Schedule Maker
          </h1>
          <p className="text-lg text-brand-text-secondary">
            Organize your week with the power of Gemini.
          </p>
        </header>

        <div className="flex justify-center mb-6">
          <div className="flex space-x-2 bg-brand-surface p-1 rounded-lg">
            <TabButton tabName="planner" label="Daily Planner" />
            <TabButton tabName="classes" label="Class Schedule" />
          </div>
        </div>

        <main>
          {activeTab === 'planner' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-1 bg-brand-surface rounded-lg shadow-lg p-6 flex flex-col h-full">
                <TaskInput tasks={tasks} setTasks={setTasks} />
                <button
                  onClick={handleGenerateSchedule}
                  disabled={isLoading || tasks.length === 0}
                  className="mt-6 w-full flex items-center justify-center gap-3 bg-brand-accent hover:bg-red-500 disabled:bg-gray-500 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-transform duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-bg focus:ring-brand-accent"
                >
                  {isLoading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Generating...
                    </>
                  ) : (
                    <>
                      <SparklesIcon />
                      Generate Week's Schedule
                    </>
                  )}
                </button>
                 {error && <p className="text-red-400 mt-4 text-center">{error}</p>}
              </div>

              <div className="lg:col-span-2 space-y-8">
                <TodaysFocus tasks={tasks} onCompleteTask={handleCompleteTask} />
                <div>
                  <h2 className="text-2xl font-bold text-brand-text-primary mb-4">This Week's AI Schedule</h2>
                  <ScheduleView schedule={schedule} isLoading={isLoading} onCompleteTask={handleCompleteTask} />
                </div>
              </div>
            </div>
          )}
          {activeTab === 'classes' && (
            <ClassScheduleView classes={classSchedule} setClasses={setClassSchedule} />
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
