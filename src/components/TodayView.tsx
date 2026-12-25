import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Clock,
  Flame,
  MapPin,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  DayOfWeek,
  ExtraActivity,
  FocusSession,
  Subject,
  TaskItem,
  TimerMode,
  TimetableSlot,
  ViewId,
} from '../types';
import {
  TONE_STYLES,
  formatDuration,
  formatHour,
  getAttendanceStats,
} from '../utils/attendance';
import { FULL_DAY_NAMES } from '../data/mockData';
import { ProgressRing } from './ProgressRing';

interface TodayViewProps {
  todayDay: DayOfWeek;
  subjects: Subject[];
  activities: ExtraActivity[];
  tasks: TaskItem[];
  timetable: TimetableSlot[];
  sessions: FocusSession[];
  onToggleTask: (id: string) => void;
  onQuickAddTask: (title: string, kind: 'academic' | 'extra', categoryId: string) => void;
  onNavigate: (view: ViewId) => void;
  timerMode: TimerMode;
  timerRunning: boolean;
  timerSecondsLeft: number;
  timerDurationSecs: number;
  timerLabel: string;
  onToggleTimer: () => void;
  onResetTimer: () => void;
}

function formatClock(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export function TodayView({
  todayDay,
  subjects,
  activities,
  tasks,
  timetable,
  sessions,
  onToggleTask,
  onQuickAddTask,
  onNavigate,
  timerMode,
  timerRunning,
  timerSecondsLeft,
  timerDurationSecs,
  timerLabel,
  onToggleTimer,
  onResetTimer,
}: TodayViewProps) {
  const [quickTitle, setQuickTitle] = useState('');
  const [quickKind, setQuickKind] = useState<'academic' | 'extra'>('academic');
  const [taskFilter, setTaskFilter] = useState<'all' | 'academic' | 'extra'>('all');

  const lowAttendanceSubjects = subjects
    .map((s) => ({ subject: s, stats: getAttendanceStats(s) }))
    .filter((entry) => entry.stats.status === 'danger')
    .sort((a, b) => a.stats.percentage - b.stats.percentage);

  const totalAttended = subjects.reduce((sum, s) => sum + s.attended, 0);
  const totalClasses = subjects.reduce((sum, s) => sum + s.total, 0);
  const overallAttendance = totalClasses > 0 ? (totalAttended / totalClasses) * 100 : 100;

  const todayTasks = tasks.filter((t) => t.dueBucket === 'today');
  const filteredTodayTasks = todayTasks.filter((t) =>
    taskFilter === 'all' ? true : t.kind === taskFilter
  );
  const completedTodayCount = todayTasks.filter((t) => t.completed).length;

  const todayFocusMins = sessions
    .filter((s) => s.day === todayDay)
    .reduce((sum, s) => sum + s.minutes, 0);

  const todaySchedule = timetable
    .filter((slot) => slot.day === todayDay)
    .sort((a, b) => a.startHour - b.startHour);

  const getCategoryMeta = (task: TaskItem) => {
    if (task.kind === 'academic') {
      const sub = subjects.find((s) => s.id === task.categoryId);
      return sub
        ? { label: sub.shortName, tone: sub.tone }
        : { label: 'Subject', tone: 'slate' as const };
    }
    const act = activities.find((a) => a.id === task.categoryId);
    return act
      ? { label: act.shortName, tone: act.tone }
      : { label: 'Extra', tone: 'amber' as const };
  };

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickTitle.trim();
    if (!trimmed) return;
    const defaultCat = quickKind === 'academic' ? subjects[0]?.id ?? 'os' : activities[0]?.id ?? 'coding-club';
    onQuickAddTask(trimmed, quickKind, defaultCat);
    setQuickTitle('');
  };

  const timerProgress =
    timerDurationSecs > 0
      ? ((timerDurationSecs - timerSecondsLeft) / timerDurationSecs) * 100
      : 0;

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header Greeting */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E5DDD0] bg-[#FFFDF9] px-3 py-1 text-[11.5px] font-medium text-[#7A6F63]">
            <Sparkles className="h-3.5 w-3.5 text-[#C25E40]" />
            <span>4th Semester · Week 8 · {FULL_DAY_NAMES[todayDay]}, 25 Dec</span>
          </div>
          <h1 className="mt-3 font-display text-3xl sm:text-[38px] font-normal tracking-tight text-[#2B2622] leading-[1.12]">
            Good afternoon, here’s your desk.
          </h1>
          <p className="mt-1.5 text-[14.5px] text-[#6B6157]">
            Balance core lectures, catch up on DBMS attendance, and save space for your extra activities.
          </p>
        </div>

        <button
          onClick={() => onNavigate('tasks')}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#2B2622] px-4 py-2.5 text-[13.5px] font-medium text-[#FAF7F2] shadow-sm transition-all hover:bg-[#3F3832] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Manage all tasks
        </button>
      </div>

      {/* 75% Attendance Alert Banner */}
      {lowAttendanceSubjects.length > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-[#EAC5BF] bg-[#FBECE9] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4D5CF] text-[#B5463F]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[14px] font-semibold text-[#8E312B]">
                Attendance alert · {lowAttendanceSubjects.length}{' '}
                {lowAttendanceSubjects.length === 1 ? 'subject is' : 'subjects are'} below 75%
              </div>
              <p className="mt-0.5 text-[13px] text-[#9B4842]">
                {lowAttendanceSubjects
                  .map(
                    ({ subject, stats }) =>
                      `${subject.shortName} (${stats.percentage.toFixed(1)}% — attend next ${stats.mustAttend})`
                  )
                  .join('  ·  ')}
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('attendance')}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#E0ABA3] bg-[#FFFDF9] px-3.5 py-2 text-[12.5px] font-semibold text-[#9B3630] transition-colors hover:bg-[#FFF5F3] cursor-pointer"
          >
            Open tracker
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-4 shadow-[0_1px_2px_rgba(43,38,34,0.03)]">
          <div className="flex items-center justify-between text-[12px] font-medium text-[#7A6F63]">
            <span>Today’s Progress</span>
            <Target className="h-4 w-4 text-[#C25E40]" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="font-display text-3xl text-[#2B2622] tabular-nums">
              {completedTodayCount}/{todayTasks.length}
            </span>
            <span className="text-xs text-[#8A7F73]">tasks done</span>
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#EFE8DC]">
            <div
              className="h-full rounded-full bg-[#C25E40] transition-all duration-500"
              style={{
                width: `${
                  todayTasks.length > 0 ? (completedTodayCount / todayTasks.length) * 100 : 0
                }%`,
              }}
            />
          </div>
        </div>

        <button
          onClick={() => onNavigate('attendance')}
          className="rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-4 text-left shadow-[0_1px_2px_rgba(43,38,34,0.03)] transition-colors hover:border-[#D6CBB9] cursor-pointer"
        >
          <div className="flex items-center justify-between text-[12px] font-medium text-[#7A6F63]">
            <span>Overall Attendance</span>
            <span
              className={`h-2 w-2 rounded-full ${
                overallAttendance >= 75 ? 'bg-[#4D745C]' : 'bg-[#B5463F]'
              }`}
            />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="font-display text-3xl text-[#2B2622] tabular-nums">
              {overallAttendance.toFixed(1)}%
            </span>
            <span className="text-xs text-[#8A7F73]">
              {totalAttended}/{totalClasses}
            </span>
          </div>
          <div className="mt-3 text-[11.5px] font-medium text-[#6B6157]">
            {lowAttendanceSubjects.length > 0
              ? `${lowAttendanceSubjects.length} subject${lowAttendanceSubjects.length > 1 ? 's' : ''} need recovery`
              : 'All subjects above 75%'}
          </div>
        </button>

        <button
          onClick={() => onNavigate('focus')}
          className="rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-4 text-left shadow-[0_1px_2px_rgba(43,38,34,0.03)] transition-colors hover:border-[#D6CBB9] cursor-pointer"
        >
          <div className="flex items-center justify-between text-[12px] font-medium text-[#7A6F63]">
            <span>Focused Today</span>
            <Clock className="h-4 w-4 text-[#4A6A85]" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="font-display text-3xl text-[#2B2622] tabular-nums">
              {formatDuration(todayFocusMins)}
            </span>
            <span className="text-xs text-[#8A7F73]">of 4h goal</span>
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#EFE8DC]">
            <div
              className="h-full rounded-full bg-[#4A6A85] transition-all duration-500"
              style={{ width: `${Math.min(100, (todayFocusMins / 240) * 100)}%` }}
            />
          </div>
        </button>

        <div className="rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-4 shadow-[0_1px_2px_rgba(43,38,34,0.03)]">
          <div className="flex items-center justify-between text-[12px] font-medium text-[#7A6F63]">
            <span>Extra Activities</span>
            <Flame className="h-4 w-4 text-[#BA8028]" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="font-display text-3xl text-[#2B2622] tabular-nums">
              {activities.length}
            </span>
            <span className="text-xs text-[#8A7F73]">active clubs &amp; habits</span>
          </div>
          <div className="mt-3 flex items-center gap-1.5 overflow-hidden">
            {activities.slice(0, 3).map((act) => (
              <span
                key={act.id}
                className={`truncate rounded-full px-2 py-0.5 text-[10.5px] font-medium ${TONE_STYLES[act.tone].badge}`}
              >
                {act.shortName}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left: Today's Tasks */}
        <section className="flex flex-col rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] shadow-[0_1px_3px_rgba(43,38,34,0.03)] xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE8DC] px-5 py-4">
            <div>
              <h2 className="font-display text-xl font-medium text-[#2B2622]">
                Today’s Focus List
              </h2>
              <p className="text-[12.5px] text-[#7E7368]">
                Check off coursework and extra activities as you move through the day.
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-[#E5DDD0] bg-[#F4EFE7] p-0.5 text-[12px]">
              {(['all', 'academic', 'extra'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setTaskFilter(tab)}
                  className={`rounded-lg px-2.5 py-1 font-medium capitalize transition-all cursor-pointer ${
                    taskFilter === tab
                      ? 'bg-[#FFFDF9] text-[#2B2622] shadow-sm'
                      : 'text-[#6B6157] hover:text-[#2B2622]'
                  }`}
                >
                  {tab === 'academic' ? '4th Sem' : tab}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-[#F2ECE2] px-2 py-1">
            {filteredTodayTasks.length === 0 ? (
              <div className="px-4 py-10 text-center text-sm text-[#8A7F73]">
                No tasks in this view for today. Enjoy the breather or add one below!
              </div>
            ) : (
              filteredTodayTasks.map((task) => {
                const cat = getCategoryMeta(task);
                const tone = TONE_STYLES[cat.tone];
                return (
                  <div
                    key={task.id}
                    className="group flex items-start gap-3.5 rounded-xl px-3 py-3.5 transition-colors hover:bg-[#FAF6EF]"
                  >
                    <button
                      onClick={() => onToggleTask(task.id)}
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all cursor-pointer ${
                        task.completed
                          ? 'border-[#4D745C] bg-[#4D745C] text-white'
                          : 'border-[#CBBFAD] bg-[#FFFDF9] hover:border-[#C25E40]'
                      }`}
                      aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
                    >
                      {task.completed && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[14px] font-medium transition-colors ${
                            task.completed
                              ? 'text-[#9A8F83] line-through decoration-[#C9BEB0]'
                              : 'text-[#2B2622]'
                          }`}
                        >
                          {task.title}
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11.5px]">
                        <span className={`rounded-md px-2 py-0.5 font-medium ${tone.badge}`}>
                          {cat.label}
                        </span>
                        <span className="text-[#8A7F73]">{task.dueLabel}</span>
                        <span className="text-[#C8BCAE]">·</span>
                        <span className="font-mono text-[#7E7368]">{task.estimateMins}m</span>
                        {task.priority === 'high' && !task.completed && (
                          <span className="rounded-md bg-[#FBE9E7] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#B5463F]">
                            High
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Quick-add bar */}
          <form
            onSubmit={handleQuickSubmit}
            className="mt-auto flex flex-col gap-2.5 border-t border-[#EFE8DC] bg-[#FAF7F2]/70 p-4 sm:flex-row sm:items-center rounded-b-2xl"
          >
            <div className="flex flex-1 items-center gap-2 rounded-xl border border-[#DFD6C7] bg-[#FFFDF9] px-3 py-2 focus-within:border-[#C25E40] focus-within:ring-2 focus-within:ring-[#C25E40]/15">
              <Plus className="h-4 w-4 text-[#9A8F83]" />
              <input
                type="text"
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
                placeholder="Add a task for today (e.g. Revise TCP handshake)..."
                className="w-full bg-transparent text-[13.5px] text-[#2B2622] placeholder-[#A4998D] outline-none"
              />
            </div>
            <div className="flex items-center gap-2">
              <select
                value={quickKind}
                onChange={(e) => setQuickKind(e.target.value as 'academic' | 'extra')}
                className="rounded-xl border border-[#DFD6C7] bg-[#FFFDF9] px-2.5 py-2 text-[12.5px] font-medium text-[#5C534A] outline-none cursor-pointer"
              >
                <option value="academic">4th Sem</option>
                <option value="extra">Extra</option>
              </select>
              <button
                type="submit"
                className="rounded-xl bg-[#C25E40] px-4 py-2 text-[13px] font-semibold text-[#FFFDF9] transition-colors hover:bg-[#AD4F33] cursor-pointer"
              >
                Add
              </button>
            </div>
          </form>
        </section>

        {/* Right: Schedule + Mini Focus Timer */}
        <div className="space-y-5 xl:col-span-5">
          {/* Mini Pomodoro Card */}
          <div className="rounded-2xl border border-[#E5DDD0] bg-[#2B2622] p-5 text-[#FAF7F2] shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="text-[11px] font-semibold tracking-[0.1em] text-[#C8BDB0] uppercase">
                  {timerMode === 'focus'
                    ? 'Focus Session'
                    : timerMode === 'short'
                    ? 'Short Break'
                    : 'Long Break'}
                </div>
                <div className="mt-1 font-display text-[19px] leading-snug text-[#FAF7F2] truncate">
                  {timerLabel}
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <button
                    onClick={onToggleTimer}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#C25E40] px-3.5 py-2 text-[12.5px] font-semibold text-[#FFFDF9] transition-colors hover:bg-[#D16A4C] cursor-pointer"
                  >
                    {timerRunning ? (
                      <>
                        <Pause className="h-3.5 w-3.5" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" />
                        Start timer
                      </>
                    )}
                  </button>
                  <button
                    onClick={onResetTimer}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#4C443D] text-[#D8CEC2] transition-colors hover:bg-[#3B342E] cursor-pointer"
                    aria-label="Reset timer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => onNavigate('focus')}
                    className="ml-auto text-[12px] font-medium text-[#D6CBB9] hover:text-white underline underline-offset-4 cursor-pointer"
                  >
                    Open studio
                  </button>
                </div>
              </div>

              <div className="shrink-0">
                <ProgressRing
                  value={timerProgress}
                  size={86}
                  strokeWidth={6}
                  color="#D77656"
                  trackColor="#453E38"
                >
                  <span className="font-mono text-[15px] font-semibold text-[#FAF7F2] tabular-nums">
                    {formatClock(timerSecondsLeft)}
                  </span>
                </ProgressRing>
              </div>
            </div>
          </div>

          {/* Today's Schedule */}
          <section className="rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-5 shadow-[0_1px_3px_rgba(43,38,34,0.03)]">
            <div className="flex items-center justify-between pb-3.5 border-b border-[#EFE8DC]">
              <div>
                <h2 className="font-display text-xl font-medium text-[#2B2622]">
                  {FULL_DAY_NAMES[todayDay]}’s Schedule
                </h2>
                <p className="text-[12px] text-[#7E7368]">
                  {todaySchedule.length} classes, focus blocks &amp; activities
                </p>
              </div>
              <button
                onClick={() => onNavigate('timetable')}
                className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#C25E40] hover:text-[#9E452B] cursor-pointer"
              >
                Full week
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-3.5 space-y-2.5">
              {todaySchedule.map((slot) => {
                const tone = TONE_STYLES[slot.tone];
                return (
                  <div
                    key={slot.id}
                    className="flex items-start gap-3 rounded-xl border border-[#EFE8DC] bg-[#FAF7F2]/60 p-3 transition-colors hover:bg-[#F5EFE5]"
                  >
                    <div className="w-[68px] shrink-0 pt-0.5 text-right">
                      <div className="font-mono text-[11.5px] font-semibold text-[#2B2622] tabular-nums">
                        {formatHour(slot.startHour)}
                      </div>
                      <div className="text-[10.5px] text-[#8A7F73]">
                        {formatDuration(Math.round(slot.durationHours * 60))}
                      </div>
                    </div>

                    <div className={`w-1 self-stretch rounded-full ${tone.bar}`} />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[13.5px] font-semibold text-[#2B2622]">
                          {slot.title}
                        </span>
                        <span
                          className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${tone.badge}`}
                        >
                          {slot.type}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[12px] text-[#6B6157]">{slot.subtitle}</div>
                      <div className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#8A7F73]">
                        <MapPin className="h-3 w-3" />
                        {slot.location}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
