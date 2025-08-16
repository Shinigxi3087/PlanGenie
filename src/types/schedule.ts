export type Priority = "high" | "med" | "low";

export type Goal = {
  id: string;
  title: string;
  notes?: string;
  priority: Priority;
  estimatedMinutes?: number;
};

export type ScheduleRequest = {
  goals: Goal[];
  startTimeISO: string; // e.g. "2025-08-12T09:00:00+06:00"
  endTimeISO: string;
  focusBlockMinutes: number; // e.g. 50
  breakEveryMinutes: number; // e.g. 50
  breakLengthMinutes: number; // e.g. 10
  timezone: string; // IANA TZ
};

export type ScheduleSlot = {
  startISO: string;
  endISO: string;
  title: string;
  type: "work" | "break" | "buffer" | "meal" | "wrap";
  notes?: string;
  goalRef?: string; // optional link to a goal title
};

export type ScheduleResponse = {
  slots: ScheduleSlot[];
  summary: string;
};

export type WorkStyle = {
  label: string;
  focusMinutes: number;
  breakEvery: number;
  breakLength: number;
};

export const WORK_STYLES: WorkStyle[] = [
  {
    label: "Pomodoro (25 min focus)",
    focusMinutes: 25,
    breakEvery: 25,
    breakLength: 5
  },
  {
    label: "Deep Work (45 min focus)",
    focusMinutes: 45,
    breakEvery: 45,
    breakLength: 10
  },
  {
    label: "Flow State (60 min focus)",
    focusMinutes: 60,
    breakEvery: 60,
    breakLength: 15
  }
];