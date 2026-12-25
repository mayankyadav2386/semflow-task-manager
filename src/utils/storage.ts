import {
  AttendanceHistoryEvent,
  CanvasAssignment,
  CanvasConnectionState,
  CanvasCourse,
  ExtraActivity,
  FocusSession,
  Subject,
  TaskItem,
  TimetableSlot,
} from '../types';

export const STORAGE_KEY = 'semflow_workspace_v1';

export interface PersistedWorkspace {
  dataMode: 'sample' | 'custom' | 'empty';
  subjects: Subject[];
  activities: ExtraActivity[];
  tasks: TaskItem[];
  timetable: TimetableSlot[];
  sessions: FocusSession[];
  attendanceLog: AttendanceHistoryEvent[];
  canvasCourses: CanvasCourse[];
  canvasAssignments: CanvasAssignment[];
  canvasConnection: CanvasConnectionState;
  rishiverseLastSynced: string | null;
}

export function loadWorkspace(): PersistedWorkspace | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedWorkspace>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (!Array.isArray(parsed.subjects) || !Array.isArray(parsed.tasks)) return null;
    return {
      dataMode:
        parsed.dataMode === 'sample' || parsed.dataMode === 'empty'
          ? parsed.dataMode
          : 'custom',
      subjects: parsed.subjects,
      activities: Array.isArray(parsed.activities) ? parsed.activities : [],
      tasks: parsed.tasks,
      timetable: Array.isArray(parsed.timetable) ? parsed.timetable : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      attendanceLog: Array.isArray(parsed.attendanceLog) ? parsed.attendanceLog : [],
      canvasCourses: Array.isArray(parsed.canvasCourses) ? parsed.canvasCourses : [],
      canvasAssignments: Array.isArray(parsed.canvasAssignments)
        ? parsed.canvasAssignments
        : [],
      canvasConnection: parsed.canvasConnection ?? {
        mode: 'disconnected',
        baseUrl: 'https://canvas.instructure.com',
        lastSyncedLabel: 'Not synced',
      },
      rishiverseLastSynced: parsed.rishiverseLastSynced ?? null,
    };
  } catch {
    return null;
  }
}

export function saveWorkspace(data: PersistedWorkspace): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

export function clearWorkspaceStorage(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
