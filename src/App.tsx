import { useCallback, useEffect, useMemo, useState } from 'react';
import { Menu } from 'lucide-react';
import {
  AttendanceHistoryEvent,
  CanvasAssignment,
  CanvasConnectionState,
  CanvasCourse,
  DayOfWeek,
  FocusSession,
  RishiverseRecord,
  Subject,
  TaskItem,
  TimerMode,
  TimetableSlot,
  ViewId,
} from './types';
import {
  INITIAL_ATTENDANCE_LOG,
  INITIAL_EXTRA_ACTIVITIES,
  INITIAL_FOCUS_SESSIONS,
  INITIAL_SUBJECTS,
  INITIAL_TASKS,
  INITIAL_TIMETABLE,
} from './data/mockData';
import {
  INITIAL_CANVAS_ASSIGNMENTS,
  INITIAL_CANVAS_COURSES,
} from './data/integrationsData';
import { getAttendanceStats } from './utils/attendance';
import { Sidebar } from './components/Sidebar';
import { TodayView } from './components/TodayView';
import { TasksView } from './components/TasksView';
import { TimetableView } from './components/TimetableView';
import { AttendanceView } from './components/AttendanceView';
import { FocusAnalyticsView } from './components/FocusAnalyticsView';
import { CanvasView } from './components/CanvasView';
import { RishiverseView } from './components/RishiverseView';

const TODAY_DAY: DayOfWeek = 'Fri';

const MODE_DEFAULT_MINS: Record<TimerMode, number> = {
  focus: 25,
  short: 5,
  long: 15,
};

export function App() {
  const [activeView, setActiveView] = useState<ViewId>('today');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [subjects, setSubjects] = useState<Subject[]>(INITIAL_SUBJECTS);
  const [activities] = useState(INITIAL_EXTRA_ACTIVITIES);
  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [timetable, setTimetable] = useState<TimetableSlot[]>(INITIAL_TIMETABLE);
  const [sessions, setSessions] = useState<FocusSession[]>(INITIAL_FOCUS_SESSIONS);
  const [attendanceLog, setAttendanceLog] =
    useState<AttendanceHistoryEvent[]>(INITIAL_ATTENDANCE_LOG);

  // Integrations state: Canvas LMS & Rishiverse
  const [canvasCourses, setCanvasCourses] = useState<CanvasCourse[]>(INITIAL_CANVAS_COURSES);
  const [canvasAssignments, setCanvasAssignments] = useState<CanvasAssignment[]>(
    INITIAL_CANVAS_ASSIGNMENTS
  );
  const [canvasConnection, setCanvasConnection] = useState<CanvasConnectionState>({
    mode: 'demo',
    baseUrl: 'https://canvas.instructure.com',
    lastSyncedLabel: 'Sample snapshot',
  });
  const [rishiverseLastSynced, setRishiverseLastSynced] = useState<string | null>(null);

  // Global Pomodoro Timer state
  const [timerMode, setTimerMode] = useState<TimerMode>('focus');
  const [focusMinutesSetting, setFocusMinutesSetting] = useState<number>(25);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [timerSecondsLeft, setTimerSecondsLeft] = useState<number>(25 * 60);
  const [timerCategoryKey, setTimerCategoryKey] = useState<string>('academic:dbms');

  // Toast feedback
  const [toast, setToast] = useState<string | null>(null);
  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const timerDurationSecs = useMemo(() => {
    if (timerMode === 'focus') return focusMinutesSetting * 60;
    return MODE_DEFAULT_MINS[timerMode] * 60;
  }, [timerMode, focusMinutesSetting]);

  const timerCategoryInfo = useMemo(() => {
    const [kind, id] = timerCategoryKey.split(':') as ['academic' | 'extra', string];
    if (kind === 'academic') {
      const sub = subjects.find((s) => s.id === id) ?? subjects[0];
      return {
        kind: 'academic' as const,
        categoryId: sub?.id ?? 'dbms',
        label: sub ? `${sub.shortName} Study` : 'Study Block',
        tone: sub?.tone ?? ('terracotta' as const),
      };
    }
    const act = activities.find((a) => a.id === id) ?? activities[0];
    return {
      kind: 'extra' as const,
      categoryId: act?.id ?? 'coding-club',
      label: act ? act.shortName : 'Extra Activity',
      tone: act?.tone ?? ('amber' as const),
    };
  }, [timerCategoryKey, subjects, activities]);

  const logFocusSession = useCallback(
    (minutesLogged: number) => {
      const now = new Date();
      const timeLabel = now.toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit',
      });
      const newSession: FocusSession = {
        id: `f-${Date.now()}`,
        label:
          timerMode === 'focus'
            ? `${timerCategoryInfo.label} (Pomodoro)`
            : timerMode === 'short'
            ? 'Short recharge break'
            : 'Long break',
        kind: timerCategoryInfo.kind,
        categoryId: timerCategoryInfo.categoryId,
        minutes: Math.max(1, minutesLogged),
        day: TODAY_DAY,
        timeLabel,
        tone: timerCategoryInfo.tone,
      };
      if (timerMode === 'focus') {
        setSessions((prev) => [newSession, ...prev]);
        showToast(`Logged ${minutesLogged}m toward ${timerCategoryInfo.label}`);
      } else {
        showToast('Break complete — ready to focus again');
      }
    },
    [timerMode, timerCategoryInfo, showToast]
  );

  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setTimerSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          const mins =
            timerMode === 'focus' ? focusMinutesSetting : MODE_DEFAULT_MINS[timerMode];
          window.setTimeout(() => logFocusSession(mins), 0);
          return timerDurationSecs;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning, timerMode, focusMinutesSetting, timerDurationSecs, logFocusSession]);

  const handleChangeTimerMode = (mode: TimerMode) => {
    setTimerRunning(false);
    setTimerMode(mode);
    const nextMins = mode === 'focus' ? focusMinutesSetting : MODE_DEFAULT_MINS[mode];
    setTimerSecondsLeft(nextMins * 60);
  };

  const handleChangeFocusDuration = (mins: number) => {
    setTimerRunning(false);
    setFocusMinutesSetting(mins);
    if (timerMode === 'focus') {
      setTimerSecondsLeft(mins * 60);
    }
  };

  const handleResetTimer = () => {
    setTimerRunning(false);
    setTimerSecondsLeft(timerDurationSecs);
  };

  const handleLogSessionNow = () => {
    const elapsedMins = Math.round((timerDurationSecs - timerSecondsLeft) / 60);
    const minsToLog = elapsedMins >= 1 ? elapsedMins : focusMinutesSetting;
    setTimerRunning(false);
    setTimerSecondsLeft(timerDurationSecs);
    logFocusSession(minsToLog);
  };

  // Tasks handlers
  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleQuickAddTask = (
    title: string,
    kind: 'academic' | 'extra',
    categoryId: string
  ) => {
    const newTask: TaskItem = {
      id: `t-${Date.now()}`,
      title,
      kind,
      categoryId,
      dueLabel: 'Today',
      dueBucket: 'today',
      priority: 'medium',
      estimateMins: 30,
      completed: false,
    };
    setTasks((prev) => [newTask, ...prev]);
    showToast('Task added to today’s desk');
  };

  const handleAddTask = (taskData: Omit<TaskItem, 'id' | 'completed'>) => {
    const newTask: TaskItem = {
      ...taskData,
      id: `t-${Date.now()}`,
      completed: false,
    };
    setTasks((prev) => [newTask, ...prev]);
    showToast(`Added "${taskData.title}"`);
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    showToast('Task removed');
  };

  // Timetable handlers
  const handleAddSlot = (slotData: Omit<TimetableSlot, 'id'>) => {
    setTimetable((prev) => [...prev, { ...slotData, id: `s-${Date.now()}` }]);
    showToast(`Added "${slotData.title}" to ${slotData.day}`);
  };

  const handleDeleteSlot = (id: string) => {
    setTimetable((prev) => prev.filter((s) => s.id !== id));
    showToast('Time block removed');
  };

  // Attendance handlers
  const handleMarkAttendance = (subjectId: string, status: 'present' | 'absent') => {
    const target = subjects.find((s) => s.id === subjectId);
    if (!target) return;

    const updatedAttended = target.attended + (status === 'present' ? 1 : 0);
    const updatedTotal = target.total + 1;
    const nextStats = getAttendanceStats({
      attended: updatedAttended,
      total: updatedTotal,
      targetPct: target.targetPct,
    });

    setSubjects((prev) =>
      prev.map((s) =>
        s.id === subjectId
          ? {
              ...s,
              attended: updatedAttended,
              total: updatedTotal,
              lastAction: status,
            }
          : s
      )
    );

    const nowLabel = `Just now · ${new Date().toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    })}`;
    setAttendanceLog((prev) => [
      {
        id: `a-${Date.now()}`,
        subjectId: target.id,
        subjectCode: target.code,
        status,
        timestamp: nowLabel,
      },
      ...prev,
    ]);

    if (nextStats.status === 'danger') {
      showToast(
        `${target.shortName}: ${nextStats.percentage.toFixed(1)}% — attend next ${nextStats.mustAttend}!`
      );
    } else {
      showToast(`${target.shortName} marked ${status} (${nextStats.percentage.toFixed(1)}%)`);
    }
  };

  const handleUndoAttendance = (subjectId: string) => {
    const target = subjects.find((s) => s.id === subjectId);
    if (!target || !target.lastAction) return;

    setSubjects((prev) =>
      prev.map((s) => {
        if (s.id !== subjectId || !s.lastAction) return s;
        return {
          ...s,
          attended: Math.max(0, s.attended - (s.lastAction === 'present' ? 1 : 0)),
          total: Math.max(0, s.total - 1),
          lastAction: null,
        };
      })
    );
    showToast(`Undid last mark for ${target.shortName}`);
  };

  // Canvas handlers
  const handleToggleCanvasModule = (courseId: string, moduleId: string) => {
    setCanvasCourses((prev) =>
      prev.map((c) =>
        c.id === courseId
          ? {
              ...c,
              modules: c.modules.map((m) =>
                m.id === moduleId ? { ...m, completed: !m.completed } : m
              ),
            }
          : c
      )
    );
  };

  const handleImportCanvasAssignment = (assignment: CanvasAssignment) => {
    const matchedSub =
      subjects.find(
        (s) =>
          s.shortName.toLowerCase() === assignment.courseShortName.toLowerCase() ||
          s.code.toLowerCase() === assignment.courseShortName.toLowerCase()
      ) ?? subjects[0];

    const newTask: TaskItem = {
      id: `canvas-task-${assignment.id}-${Date.now()}`,
      title: `[Canvas] ${assignment.title}`,
      kind: 'academic',
      categoryId: matchedSub?.id ?? 'os',
      dueLabel: assignment.dueLabel,
      dueBucket: assignment.dueLabel.toLowerCase().includes('today') ? 'today' : 'upcoming',
      priority: assignment.status === 'missing' ? 'high' : 'medium',
      estimateMins: 45,
      completed: false,
      notes: `Imported from Canvas (${assignment.courseShortName} · ${assignment.points} pts)`,
    };

    setTasks((prev) => [newTask, ...prev]);
    setCanvasAssignments((prev) =>
      prev.map((a) => (a.id === assignment.id ? { ...a, importedToTasks: true } : a))
    );
    showToast(`Sent "${assignment.title}" to Tasks`);
  };

  const handleImportAllPendingCanvas = () => {
    const pending = canvasAssignments.filter(
      (a) => (a.status === 'unsubmitted' || a.status === 'missing') && !a.importedToTasks
    );
    if (pending.length === 0) return;

    const newTasks: TaskItem[] = pending.map((assignment, idx) => {
      const matchedSub =
        subjects.find(
          (s) =>
            s.shortName.toLowerCase() === assignment.courseShortName.toLowerCase() ||
            s.code.toLowerCase() === assignment.courseShortName.toLowerCase()
        ) ?? subjects[0];
      return {
        id: `canvas-bulk-${assignment.id}-${Date.now()}-${idx}`,
        title: `[Canvas] ${assignment.title}`,
        kind: 'academic',
        categoryId: matchedSub?.id ?? 'os',
        dueLabel: assignment.dueLabel,
        dueBucket: assignment.dueLabel.toLowerCase().includes('today') ? 'today' : 'upcoming',
        priority: assignment.status === 'missing' ? 'high' : 'medium',
        estimateMins: 45,
        completed: false,
        notes: `Imported from Canvas (${assignment.courseShortName} · ${assignment.points} pts)`,
      };
    });

    setTasks((prev) => [...newTasks, ...prev]);
    const importedIds = new Set(pending.map((a) => a.id));
    setCanvasAssignments((prev) =>
      prev.map((a) => (importedIds.has(a.id) ? { ...a, importedToTasks: true } : a))
    );
    showToast(`Imported ${pending.length} Canvas assignments to Tasks`);
  };

  const handleReplaceCanvasData = (
    nextCourses: CanvasCourse[],
    nextAssignments: CanvasAssignment[]
  ) => {
    setCanvasCourses(nextCourses);
    setCanvasAssignments(nextAssignments);
    showToast(`Synced ${nextCourses.length} courses & ${nextAssignments.length} assignments`);
  };

  const handleLoadDemoCanvas = () => {
    setCanvasCourses(INITIAL_CANVAS_COURSES);
    setCanvasAssignments(INITIAL_CANVAS_ASSIGNMENTS);
    setCanvasConnection({
      mode: 'demo',
      baseUrl: 'https://canvas.instructure.com',
      lastSyncedLabel: 'Sample snapshot',
    });
    showToast('Switched back to sample Canvas data');
  };

  // Rishiverse sync handler
  const handleApplyRishiverseSync = (records: RishiverseRecord[]) => {
    let updatedCount = 0;
    const timestamp = `Rishiverse · ${new Date().toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    })}`;

    setSubjects((prev) =>
      prev.map((sub) => {
        const match = records.find((r) => r.matchedSubjectId === sub.id);
        if (!match) return sub;
        updatedCount += 1;
        return {
          ...sub,
          attended: match.attended,
          total: match.total,
          lastAction: null,
        };
      })
    );

    const newLogEvents: AttendanceHistoryEvent[] = records
      .filter((r) => r.matchedSubjectId)
      .slice(0, 4)
      .map((r, idx) => ({
        id: `rv-${Date.now()}-${idx}`,
        subjectId: r.matchedSubjectId!,
        subjectCode: r.code,
        status: r.attended / r.total >= 0.75 ? 'present' : 'absent',
        timestamp,
      }));
    if (newLogEvents.length > 0) {
      setAttendanceLog((prev) => [...newLogEvents, ...prev]);
    }

    setRishiverseLastSynced(
      `Today · ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`
    );
    showToast(`Synced ${updatedCount} subjects from Rishiverse`);
    setActiveView('attendance');
  };

  const handleResetSampleData = () => {
    setSubjects(INITIAL_SUBJECTS);
    setTasks(INITIAL_TASKS);
    setTimetable(INITIAL_TIMETABLE);
    setSessions(INITIAL_FOCUS_SESSIONS);
    setAttendanceLog(INITIAL_ATTENDANCE_LOG);
    setCanvasCourses(INITIAL_CANVAS_COURSES);
    setCanvasAssignments(INITIAL_CANVAS_ASSIGNMENTS);
    setCanvasConnection({
      mode: 'demo',
      baseUrl: 'https://canvas.instructure.com',
      lastSyncedLabel: 'Sample snapshot',
    });
    setRishiverseLastSynced(null);
    setTimerRunning(false);
    setTimerMode('focus');
    setFocusMinutesSetting(25);
    setTimerSecondsLeft(25 * 60);
    showToast('Sample data restored');
  };

  const pendingTodayCount = tasks.filter(
    (t) => t.dueBucket === 'today' && !t.completed
  ).length;
  const lowAttendanceCount = subjects.filter(
    (s) => getAttendanceStats(s).status === 'danger'
  ).length;
  const canvasPendingCount = canvasAssignments.filter(
    (a) => a.status === 'unsubmitted' || a.status === 'missing'
  ).length;

  return (
    <div className="flex min-h-screen bg-[#FAF7F2] text-[#2B2622]">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        pendingTodayCount={pendingTodayCount}
        lowAttendanceCount={lowAttendanceCount}
        canvasPendingCount={canvasPendingCount}
        canvasLiveConnected={canvasConnection.mode === 'live'}
        timerRunning={timerRunning}
        timerSecondsLeft={timerSecondsLeft}
        timerMode={timerMode}
        timerLabel={timerCategoryInfo.label}
        onToggleTimer={() => setTimerRunning((r) => !r)}
        onResetSampleData={handleResetSampleData}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Header */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#E5DDD0] bg-[#FAF7F2]/90 px-4 py-3 backdrop-blur-md lg:hidden">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DFD6C7] bg-[#FFFDF9] text-[#2B2622]"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-display text-xl font-medium tracking-tight text-[#2B2622]">
            SemFlow
          </span>
          <button
            onClick={() => setActiveView('focus')}
            className="rounded-xl border border-[#DFD6C7] bg-[#FFFDF9] px-2.5 py-1.5 font-mono text-[12px] font-semibold text-[#C25E40] tabular-nums"
          >
            {Math.floor(timerSecondsLeft / 60)
              .toString()
              .padStart(2, '0')}
            :{(timerSecondsLeft % 60).toString().padStart(2, '0')}
          </button>
        </header>

        {/* Main Workspace */}
        <main className="mx-auto w-full max-w-[1260px] flex-1 px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
          {activeView === 'today' && (
            <TodayView
              todayDay={TODAY_DAY}
              subjects={subjects}
              activities={activities}
              tasks={tasks}
              timetable={timetable}
              sessions={sessions}
              onToggleTask={handleToggleTask}
              onQuickAddTask={handleQuickAddTask}
              onNavigate={setActiveView}
              timerMode={timerMode}
              timerRunning={timerRunning}
              timerSecondsLeft={timerSecondsLeft}
              timerDurationSecs={timerDurationSecs}
              timerLabel={timerCategoryInfo.label}
              onToggleTimer={() => setTimerRunning((r) => !r)}
              onResetTimer={handleResetTimer}
            />
          )}

          {activeView === 'tasks' && (
            <TasksView
              subjects={subjects}
              activities={activities}
              tasks={tasks}
              onToggleTask={handleToggleTask}
              onAddTask={handleAddTask}
              onDeleteTask={handleDeleteTask}
            />
          )}

          {activeView === 'timetable' && (
            <TimetableView
              todayDay={TODAY_DAY}
              timetable={timetable}
              onAddSlot={handleAddSlot}
              onDeleteSlot={handleDeleteSlot}
            />
          )}

          {activeView === 'attendance' && (
            <AttendanceView
              subjects={subjects}
              history={attendanceLog}
              onMarkAttendance={handleMarkAttendance}
              onUndoAttendance={handleUndoAttendance}
              onOpenRishiverse={() => setActiveView('rishiverse')}
            />
          )}

          {activeView === 'canvas' && (
            <CanvasView
              courses={canvasCourses}
              assignments={canvasAssignments}
              connection={canvasConnection}
              onUpdateConnection={setCanvasConnection}
              onReplaceCanvasData={handleReplaceCanvasData}
              onToggleModule={handleToggleCanvasModule}
              onImportAssignment={handleImportCanvasAssignment}
              onImportAllPending={handleImportAllPendingCanvas}
              onLoadDemoCanvas={handleLoadDemoCanvas}
            />
          )}

          {activeView === 'rishiverse' && (
            <RishiverseView
              subjects={subjects}
              lastSyncedLabel={rishiverseLastSynced}
              onApplyRishiverseSync={handleApplyRishiverseSync}
              onNavigateAttendance={() => setActiveView('attendance')}
            />
          )}

          {activeView === 'focus' && (
            <FocusAnalyticsView
              subjects={subjects}
              activities={activities}
              sessions={sessions}
              timerMode={timerMode}
              timerRunning={timerRunning}
              timerSecondsLeft={timerSecondsLeft}
              timerDurationSecs={timerDurationSecs}
              timerCategoryKey={timerCategoryKey}
              focusMinutesSetting={focusMinutesSetting}
              onChangeMode={handleChangeTimerMode}
              onChangeFocusDuration={handleChangeFocusDuration}
              onChangeCategory={setTimerCategoryKey}
              onToggleTimer={() => setTimerRunning((r) => !r)}
              onResetTimer={handleResetTimer}
              onLogSessionNow={handleLogSessionNow}
            />
          )}
        </main>
      </div>

      {/* Warm Floating Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-2xl border border-[#453D36] bg-[#2B2622] px-4 py-2.5 text-[13px] font-medium text-[#FAF7F2] shadow-lg animate-fade-up">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
