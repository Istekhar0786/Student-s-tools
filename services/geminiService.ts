import { GoogleGenAI, Type } from "@google/genai";
import { Task, Schedule, Priority } from '../types';
import { DAYS_OF_WEEK } from '../constants';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const scheduleSchema = {
    type: Type.OBJECT,
    properties: DAYS_OF_WEEK.reduce((acc, day) => {
        acc[day] = {
            type: Type.ARRAY,
            description: `A list of tasks scheduled for ${day}.`,
            items: {
                type: Type.OBJECT,
                properties: {
                    id: {
                        type: Type.STRING,
                        description: "The unique ID of the task."
                    },
                    name: {
                        type: Type.STRING,
                        description: "The name of the task."
                    },
                    time: {
                        type: Type.STRING,
                        description: "The allocated time slot for the task, e.g., '9:00 AM - 11:00 AM'."
                    },
                    priority: {
                        type: Type.STRING,
                        enum: [Priority.Low, Priority.Medium, Priority.High],
                        description: "The priority of the task."
                    }
                },
                required: ["id", "name", "time", "priority"]
            }
        };
        return acc;
    }, {} as any),
    required: DAYS_OF_WEEK
};

export async function generateSchedule(tasks: Task[]): Promise<Schedule> {
    const tasksByDay: Record<string, Task[]> = DAYS_OF_WEEK.reduce((acc, day) => ({ ...acc, [day]: [] }), {});

    tasks.forEach(task => {
        const taskDate = new Date(task.dueDate + 'T00:00:00');
        const dayIndex = taskDate.getDay();
        const adjustedIndex = dayIndex === 0 ? 6 : dayIndex - 1; // Sunday is 0 -> 6, Monday is 1 -> 0
        const dayOfWeek = DAYS_OF_WEEK[adjustedIndex];
        if (dayOfWeek && tasksByDay[dayOfWeek]) {
            tasksByDay[dayOfWeek].push(task);
        }
    });

    const taskListString = Object.entries(tasksByDay)
        .map(([day, dayTasks]) => {
            if (dayTasks.length === 0) return '';
            const tasksStr = dayTasks.map(t => `  - Task: "${t.name}" (ID: ${t.id}, Priority: ${t.priority})`).join('\n');
            return `${day}:\n${tasksStr}`;
        })
        .filter(Boolean)
        .join('\n\n');

    const prompt = `
        You are an expert personal assistant specializing in productivity and time management.
        Your task is to create an optimized 7-day schedule from Monday to Sunday by assigning time slots to the following tasks. The tasks are already grouped by the day they must be completed.

        Tasks for the Week:
        ${taskListString}

        Instructions:
        1.  For each task provided for a specific day, assign a reasonable time slot (e.g., "10:00 AM - 11:30 AM").
        2.  Give higher priority tasks more prominent time slots (e.g., earlier in the day).
        3.  Avoid scheduling tasks back-to-back without any gaps.
        4.  For days with no tasks provided, return an empty array for that day.
        5.  The output must be a JSON object that strictly follows the provided schema. Crucially, you MUST include the original 'id' for each task in the output.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: scheduleSchema,
            },
        });

        const jsonText = response.text.trim();
        const parsedSchedule = JSON.parse(jsonText);
        
        // Ensure all days are present in the final object
        const completeSchedule: Schedule = {};
        for (const day of DAYS_OF_WEEK) {
            completeSchedule[day] = parsedSchedule[day] || [];
        }

        return completeSchedule;
    } catch (error) {
        console.error("Error generating schedule with Gemini:", error);
        throw new Error("Failed to parse the schedule from AI response.");
    }
}