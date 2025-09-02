
import React, { useState } from 'react';
import { Class } from '../types';
import { DAYS_OF_WEEK } from '../constants';
import { PlusIcon } from './icons/PlusIcon';
import { TrashIcon } from './icons/TrashIcon';

interface ClassScheduleViewProps {
  classes: Class[];
  setClasses: React.Dispatch<React.SetStateAction<Class[]>>;
}

export const ClassScheduleView: React.FC<ClassScheduleViewProps> = ({ classes, setClasses }) => {
  const [className, setClassName] = useState('');
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:30');
  const [location, setLocation] = useState('');

  const handleDayToggle = (day: string) => {
    setSelectedDays(prev => 
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const addClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!className.trim() || selectedDays.length === 0) return;

    const newClass: Class = {
      id: new Date().toISOString(),
      name: className.trim(),
      days: selectedDays,
      startTime,
      endTime,
      location: location.trim(),
    };

    setClasses(prev => [...prev, newClass]);

    setClassName('');
    setSelectedDays([]);
    setLocation('');
  };
  
  const removeClass = (id: string) => {
    setClasses(classes.filter(c => c.id !== id));
  }
  
  const timeToMinutes = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  };
  
  const startHour = 8;
  const endHour = 20;
  const totalHours = endHour - startHour;

  const colorPalette = [
    'bg-blue-500/30 border-blue-400',
    'bg-purple-500/30 border-purple-400',
    'bg-green-500/30 border-green-400',
    'bg-pink-500/30 border-pink-400',
    'bg-indigo-500/30 border-indigo-400',
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-1 bg-brand-surface rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold mb-4 text-brand-text-primary">Add a Class</h2>
        <form onSubmit={addClass} className="space-y-4">
          <div>
            <label htmlFor="className" className="block text-sm font-medium text-brand-text-secondary mb-2">Class Name</label>
            <input id="className" type="text" value={className} onChange={e => setClassName(e.target.value)} placeholder="e.g., Calculus II" className="w-full bg-brand-primary border border-brand-secondary text-brand-text-primary rounded-md p-2 focus:ring-brand-accent focus:border-brand-accent" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-text-secondary mb-2">Days</label>
            <div className="grid grid-cols-4 gap-2">
              {DAYS_OF_WEEK.map(day => (
                <button key={day} type="button" onClick={() => handleDayToggle(day)} className={`p-2 rounded text-xs transition-colors ${selectedDays.includes(day) ? 'bg-brand-accent text-white' : 'bg-brand-primary hover:bg-brand-primary/70'}`}>{day.substring(0,3)}</button>
              ))}
            </div>
          </div>
          <div className="flex gap-4">
            <div className="flex-1">
              <label htmlFor="startTime" className="block text-sm font-medium text-brand-text-secondary mb-2">Start Time</label>
              <input id="startTime" type="time" value={startTime} onChange={e => setStartTime(e.target.value)} className="w-full bg-brand-primary border border-brand-secondary text-brand-text-primary rounded-md p-2 focus:ring-brand-accent focus:border-brand-accent" required />
            </div>
            <div className="flex-1">
              <label htmlFor="endTime" className="block text-sm font-medium text-brand-text-secondary mb-2">End Time</label>
              <input id="endTime" type="time" value={endTime} onChange={e => setEndTime(e.target.value)} className="w-full bg-brand-primary border border-brand-secondary text-brand-text-primary rounded-md p-2 focus:ring-brand-accent focus:border-brand-accent" required />
            </div>
          </div>
          <div>
            <label htmlFor="location" className="block text-sm font-medium text-brand-text-secondary mb-2">Location (Optional)</label>
            <input id="location" type="text" value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g., Science Bldg, Room 301" className="w-full bg-brand-primary border border-brand-secondary text-brand-text-primary rounded-md p-2 focus:ring-brand-accent focus:border-brand-accent" />
          </div>
          <button type="submit" className="w-full flex items-center justify-center gap-2 bg-brand-secondary hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-md transition-colors">
            <PlusIcon /> Add Class to Schedule
          </button>
        </form>
      </div>

      <div className="lg:col-span-2 bg-brand-surface rounded-lg shadow-lg p-6 flex flex-col">
          <h2 className="text-2xl font-bold mb-4 text-brand-text-primary shrink-0">Weekly Class Schedule</h2>
          
          {classes.length === 0 && (
             <div className="flex-grow flex items-center justify-center">
                <p className="text-brand-text-secondary text-center py-16">Your class schedule is empty. Add a class to see it here.</p>
             </div>
           )}

          {classes.length > 0 && (
            <div className="flex-grow overflow-auto relative">
              {/* Sticky Header */}
              <div className="sticky top-0 bg-brand-surface z-20 grid grid-cols-[3.5rem_repeat(7,minmax(0,1fr))]">
                <div /> {/* Top-left empty cell */}
                {DAYS_OF_WEEK.map(day => <div key={day} className="text-center font-semibold text-brand-text-primary text-sm py-2 border-b border-l border-brand-primary/50">{day}</div>)}
              </div>

              <div className="flex">
                {/* Time Gutter */}
                <div className="w-14 pr-2 text-right text-xs text-brand-text-secondary shrink-0">
                  {Array.from({ length: totalHours }).map((_, i) => {
                    const hour = startHour + i;
                    const displayHour = hour > 12 ? hour - 12 : (hour === 0 ? 12 : hour);
                    const ampm = hour >= 12 && hour < 24 ? 'PM' : 'AM';
                    return (
                      <div key={hour} className="h-20 relative -top-2.5 pt-2.5">
                        <span>{displayHour}:00 {ampm}</span>
                      </div>
                    );
                  })}
                </div>
                
                {/* Main Schedule Area */}
                <div className="flex-1 grid grid-cols-7" style={{ height: `${totalHours * 5}rem` }}>
                  {DAYS_OF_WEEK.map((day) => (
                    <div key={day} className="relative border-l border-brand-primary/50">
                      {/* Background hour lines */}
                      {Array.from({ length: totalHours }).map((_, i) => (
                        <div key={i} className="h-20 border-t border-brand-primary/50"></div>
                      ))}
                      
                      {/* Classes for this day */}
                      <div className="absolute inset-0">
                        {classes.filter(c => c.days.includes(day)).map((c, classIndex) => {
                          const topMinutes = timeToMinutes(c.startTime) - startHour * 60;
                          const durationMinutes = timeToMinutes(c.endTime) - timeToMinutes(c.startTime);

                          if (durationMinutes <= 0 || topMinutes < 0) return null;

                          const top = (topMinutes / 60) * 5; // in rem, as 1 hour = 5rem
                          const height = (durationMinutes / 60) * 5; // in rem
                          const color = colorPalette[classIndex % colorPalette.length];

                          return (
                            <div
                              key={`${c.id}-${day}`}
                              className={`absolute left-1 right-1 p-2 rounded-md border-l-4 text-white group ${color} z-10 overflow-hidden`}
                              style={{ top: `${top}rem`, height: `${height}rem`, minHeight: '2rem' }}
                            >
                              <p className="font-bold text-xs leading-tight">{c.name}</p>
                              <p className="text-xs opacity-80 leading-tight">{c.startTime} - {c.endTime}</p>
                              {c.location && <p className="text-xs opacity-60 mt-1 leading-tight">{c.location}</p>}
                              <button onClick={() => removeClass(c.id)} className="absolute top-1 right-1 p-1 rounded-full bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity">
                                <TrashIcon className="h-3 w-3" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
      </div>
    </div>
  );
};
