export type ViewId =
  | 'today'
  | 'tasks'
  | 'timetable'
  | 'attendance'
  | 'focus'
  | 'canvas'
  | 'rishiverse';

export type AccentTone = 'terracotta' | 'sage' | 'amber' | 'slate' | 'plum';

export type TaskKind = 'academic' | 'extra';
export type Priority = 'high' | 'medium' | 'low';

export interface Subject {
  id: string;
  code: string;
  shortName: string;
  name: string;
  professor: string;
  credits: number;
  room: string;
  tone: AccentTone;
  attended: number;
  total: number;
  targetPct: number;
  lastAction?: 'present' | 'absent' | null;
}

export interface ExtraActivity {
  id: string;
  name: string;
  shortName: string;
  tag: string;
  tone: AccentTone;
  weeklyGoalHours: number;
  streakDays: number;
}

export interface TaskItem {
  id: string;
  title: string;
  kind: TaskKind;
  categoryId: string; // subject.id or extraActivity.id
  dueLabel: string; // e.g., "Today", "Tomorrow", "Mon, 28 Dec"
  dueBucket: 'today' | 'upcoming' | 'later';
  priority: Priority;
  estimateMins: number;
  completed: boolean;
  notes?: string;
}

export type DayOfWeek = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';

export type SlotType = 'lecture' | 'lab' | 'extra' | 'focus';

export interface TimetableSlot {
  id: string;
  day: DayOfWeek;
  startHour: number; // e.g., 9 or 9.5
  durationHours: number; // e.g., 1 or 2
  title: string;
  subtitle: string;
  location: string;
  type: SlotType;
  tone: AccentTone;
  categoryId?: string;
}

export interface FocusSession {
  id: string;
  label: string;
  kind: TaskKind;
  categoryId: string;
  minutes: number;
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
  timeLabel: string;
  tone: AccentTone;
}

export type TimerMode = 'focus' | 'short' | 'long';

export interface AttendanceHistoryEvent {
  id: string;
  subjectId: string;
  subjectCode: string;
  status: 'present' | 'absent';
  timestamp: string;
}

export interface CanvasSyllabusModule {
  id: string;
  title: string;
  topics: string[];
  completed: boolean;
}

export interface CanvasCourse {
  id: string;
  code: string;
  name: string;
  shortName: string;
  instructor: string;
  term: string;
  credits: number;
  tone: AccentTone;
  syllabusSummary: string;
  gradingPolicy: { label: string; weight: string }[];
  modules: CanvasSyllabusModule[];
  rawSyllabusText?: string; // Used when synced from live Canvas API
}

export type CanvasSubmissionStatus = 'unsubmitted' | 'submitted' | 'graded' | 'missing';

export interface CanvasAssignment {
  id: string;
  courseId: string;
  courseShortName: string;
  title: string;
  dueLabel: string;
  dueIso?: string;
  points: number;
  status: CanvasSubmissionStatus;
  score?: number;
  tone: AccentTone;
  importedToTasks?: boolean;
  htmlUrl?: string;
}

export interface CanvasConnectionState {
  mode: 'demo' | 'live' | 'disconnected';
  baseUrl: string;
  lastSyncedLabel: string;
  userEmail?: string;
}

export interface RishiverseRecord {
  code: string;
  name: string;
  attended: number;
  total: number;
  matchedSubjectId?: string;
}
