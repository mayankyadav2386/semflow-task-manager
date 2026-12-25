import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CheckCircle2,
  Clock,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  ExtraActivity,
  FocusSession,
  Subject,
  TimerMode,
} from '../types';
import { TONE_STYLES, formatDuration } from '../utils/attendance';
import { ProgressRing } from './ProgressRing';

interface FocusAnalyticsViewProps {
  subjects: Subject[];
  activities: ExtraActivity[];
  sessions: FocusSession[];
  timerMode: TimerMode;
  timerRunning: boolean;
  timerSecondsLeft: number;
  timerDurationSecs: number;
  timerCategoryKey: string; // e.g. "academic:dbms" or "extra:gym"
  focusMinutesSetting: number;
  onChangeMode: (mode: TimerMode) => void;
  onChangeFocusDuration: (mins: number) => void;
  onChangeCategory: (key: string) => void;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onLogSessionNow: () => void;
}

const WEEK_DAYS: FocusSession['day'][] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function formatClock(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export function FocusAnalyticsView({
  subjects,
  activities,
  sessions,
  timerMode,
  timerRunning,
  timerSecondsLeft,
  timerDurationSecs,
  timerCategoryKey,
  focusMinutesSetting,
  onChangeMode,
  onChangeFocusDuration,
  onChangeCategory,
  onToggleTimer,
  onResetTimer,
  onLogSessionNow,
}: FocusAnalyticsViewProps) {
  const progress =
    timerDurationSecs > 0
      ? ((timerDurationSecs - timerSecondsLeft) / timerDurationSecs) * 100
      : 0;

  const totalWeeklyMins = sessions.reduce((sum, s) => sum + s.minutes, 0);
  const academicMins = sessions
    .filter((s) => s.kind === 'academic')
    .reduce((sum, s) => sum + s.minutes, 0);
  const extraMins = sessions
    .filter((s) => s.kind === 'extra')
    .reduce((sum, s) => sum + s.minutes, 0);

  const avgDailyMins = Math.round(totalWeeklyMins / 7);

  const weeklyChartData = useMemo(() => {
    return WEEK_DAYS.map((day) => {
      const daySessions = sessions.filter((s) => s.day === day);
      const academic = daySessions
        .filter((s) => s.kind === 'academic')
        .reduce((sum, s) => sum + s.minutes, 0);
      const extra = daySessions
        .filter((s) => s.kind === 'extra')
        .reduce((sum, s) => sum + s.minutes, 0);
      return {
        day,
        academic: Number((academic / 60).toFixed(2)),
        extra: Number((extra / 60).toFixed(2)),
      };
    });
  }, [sessions]);

  const breakdownData = useMemo(() => {
    const map = new Map<string, { name: string; minutes: number; color: string; kind: string }>();
    sessions.forEach((s) => {
      const existing = map.get(`${s.kind}:${s.categoryId}`);
      if (existing) {
        existing.minutes += s.minutes;
        return;
      }
      if (s.kind === 'academic') {
        const sub = subjects.find((item) => item.id === s.categoryId);
        map.set(`${s.kind}:${s.categoryId}`, {
          name: sub?.shortName ?? s.categoryId,
          minutes: s.minutes,
          color: TONE_STYLES[sub?.tone ?? s.tone].hex,
          kind: '4th Sem',
        });
      } else {
        const act = activities.find((item) => item.id === s.categoryId);
        map.set(`${s.kind}:${s.categoryId}`, {
          name: act?.shortName ?? s.categoryId,
          minutes: s.minutes,
          color: TONE_STYLES[act?.tone ?? s.tone].hex,
          kind: 'Extra',
        });
      }
    });
    return Array.from(map.values()).sort((a, b) => b.minutes - a.minutes);
  }, [sessions, subjects, activities]);

  const ringColor =
    timerMode === 'focus'
      ? '#C25E40'
      : timerMode === 'short'
      ? '#4D745C'
      : '#4A6A85';

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl sm:text-[36px] font-normal tracking-tight text-[#2B2622]">
            Focus Timer &amp; Analytics
          </h1>
          <p className="mt-1 text-[14px] text-[#6B6157]">
            Run Pomodoro sessions linked to your subjects or extra activities and watch your balance live.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E5DDD0] bg-[#FFFDF9] px-3.5 py-1.5 text-[12px] font-medium text-[#5C534A]">
          <Flame className="h-4 w-4 text-[#C25E40]" />
          <span>{sessions.length} sessions logged this week</span>
        </div>
      </div>

      {/* Top Row: Pomodoro Studio + Key Stats */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Pomodoro Timer Card */}
        <section className="flex flex-col items-center rounded-3xl border border-[#E5DDD0] bg-[#FFFDF9] p-6 sm:p-8 shadow-[0_1px_4px_rgba(43,38,34,0.04)] xl:col-span-5">
          {/* Mode Tabs */}
          <div className="inline-flex rounded-xl border border-[#E5DDD0] bg-[#F4EFE7] p-1 text-[12.5px]">
            {(
              [
                { id: 'focus', label: 'Focus' },
                { id: 'short', label: 'Short Break' },
                { id: 'long', label: 'Long Break' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                onClick={() => onChangeMode(m.id)}
                className={`rounded-lg px-3.5 py-1.5 font-medium transition-all cursor-pointer ${
                  timerMode === m.id
                    ? 'bg-[#FFFDF9] text-[#2B2622] shadow-sm'
                    : 'text-[#6B6157] hover:text-[#2B2622]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Preset pills (only in Focus mode) */}
          {timerMode === 'focus' && (
            <div className="mt-4 flex items-center gap-2 text-[12px]">
              {[25, 45, 50].map((mins) => (
                <button
                  key={mins}
                  onClick={() => onChangeFocusDuration(mins)}
                  className={`rounded-full border px-3 py-1 font-mono font-medium transition-colors cursor-pointer ${
                    focusMinutesSetting === mins
                      ? 'border-[#C25E40] bg-[#F7E8E2] text-[#A2492F]'
                      : 'border-[#E5DDD0] bg-[#FAF7F2] text-[#6B6157] hover:text-[#2B2622]'
                  }`}
                >
                  {mins}m
                </button>
              ))}
            </div>
          )}

          {/* Circular Timer */}
          <div className="my-7">
            <ProgressRing
              value={progress}
              size={212}
              strokeWidth={10}
              color={ringColor}
              trackColor="#EFE8DC"
            >
              <div className="text-[11px] font-semibold tracking-[0.12em] text-[#8A7F73] uppercase">
                {timerRunning ? 'In session' : 'Ready'}
              </div>
              <div className="mt-1 font-mono text-[46px] font-medium tracking-tight text-[#2B2622] tabular-nums leading-none">
                {formatClock(timerSecondsLeft)}
              </div>
              <div className="mt-2 text-[12px] text-[#7E7368]">
                {timerMode === 'focus'
                  ? 'Stay gentle & focused'
                  : 'Step away & hydrate'}
              </div>
            </ProgressRing>
          </div>

          {/* Linked Category */}
          <div className="w-full max-w-xs">
            <label className="block text-center text-[11px] font-semibold tracking-wider text-[#8A7F73] uppercase">
              Logging time toward
            </label>
            <select
              value={timerCategoryKey}
              onChange={(e) => onChangeCategory(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] px-3 py-2 text-[13px] font-medium text-[#2B2622] outline-none focus:border-[#C25E40] cursor-pointer"
            >
              <optgroup label="4th Semester Subjects">
                {subjects.map((s) => (
                  <option key={s.id} value={`academic:${s.id}`}>
                    {s.shortName} — {s.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Extra Activities">
                {activities.map((a) => (
                  <option key={a.id} value={`extra:${a.id}`}>
                    {a.name}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          {/* Controls */}
          <div className="mt-5 flex items-center gap-3">
            <button
              onClick={onResetTimer}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] text-[#5C534A] transition-colors hover:bg-[#EDE6DA] cursor-pointer"
              title="Reset timer"
              aria-label="Reset timer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>

            <button
              onClick={onToggleTimer}
              className="inline-flex h-11 min-w-[140px] items-center justify-center gap-2 rounded-xl bg-[#2B2622] px-6 text-[14px] font-semibold text-[#FAF7F2] shadow-sm transition-colors hover:bg-[#3F3832] cursor-pointer"
            >
              {timerRunning ? (
                <>
                  <Pause className="h-4 w-4" /> Pause
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 ml-0.5" /> Start Focus
                </>
              )}
            </button>

            <button
              onClick={onLogSessionNow}
              className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-[#C8DDD0] bg-[#E5EFE8] px-3.5 text-[12.5px] font-semibold text-[#325740] transition-colors hover:bg-[#D6E6DC] cursor-pointer"
              title="Complete and log this focus block to analytics"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span className="hidden sm:inline">Log</span>
            </button>
          </div>
          <p className="mt-3 text-center text-[11px] text-[#9A8F83]">
            Timer keeps running as you switch tabs. Click <span className="font-semibold text-[#6B6157]">Log</span> to test analytics live.
          </p>
        </section>

        {/* Analytics Right Column */}
        <div className="space-y-5 xl:col-span-7">
          {/* Summary Stats */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-4">
              <div className="flex items-center justify-between text-[12px] font-medium text-[#7A6F63]">
                <span>Total This Week</span>
                <Clock className="h-4 w-4 text-[#C25E40]" />
              </div>
              <div className="mt-2 font-display text-3xl text-[#2B2622] tabular-nums">
                {formatDuration(totalWeeklyMins)}
              </div>
              <div className="mt-1 text-[11.5px] text-[#8A7F73]">
                Avg {formatDuration(avgDailyMins)} / day
              </div>
            </div>

            <div className="rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-4">
              <div className="flex items-center justify-between text-[12px] font-medium text-[#7A6F63]">
                <span>4th Sem Study</span>
                <span className="h-2.5 w-2.5 rounded-full bg-[#4A6A85]" />
              </div>
              <div className="mt-2 font-display text-3xl text-[#2B2622] tabular-nums">
                {formatDuration(academicMins)}
              </div>
              <div className="mt-1 text-[11.5px] text-[#8A7F73] tabular-nums">
                {totalWeeklyMins > 0 ? Math.round((academicMins / totalWeeklyMins) * 100) : 0}% of total time
              </div>
            </div>

            <div className="rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-4">
              <div className="flex items-center justify-between text-[12px] font-medium text-[#7A6F63]">
                <span>Extra Activities</span>
                <span className="h-2.5 w-2.5 rounded-full bg-[#C25E40]" />
              </div>
              <div className="mt-2 font-display text-3xl text-[#2B2622] tabular-nums">
                {formatDuration(extraMins)}
              </div>
              <div className="mt-1 text-[11.5px] text-[#8A7F73] tabular-nums">
                {totalWeeklyMins > 0 ? Math.round((extraMins / totalWeeklyMins) * 100) : 0}% of total time
              </div>
            </div>
          </div>

          {/* Weekly Stacked Bar Chart */}
          <section className="rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-5 shadow-[0_1px_2px_rgba(43,38,34,0.03)]">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
              <div>
                <h2 className="font-display text-xl font-medium text-[#2B2622]">
                  Study vs. Extra Activity Rhythm
                </h2>
                <p className="text-[12px] text-[#7E7368]">Hours focused across Monday to Sunday</p>
              </div>
              <div className="flex items-center gap-4 text-[12px] text-[#5C534A]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#4A6A85]" />
                  4th Sem
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#C25E40]" />
                  Extra
                </span>
              </div>
            </div>

            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyChartData} margin={{ top: 6, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EFE8DC" />
                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#7E7368', fontSize: 12 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#8A7F73', fontSize: 11 }}
                    unit="h"
                  />
                  <Tooltip
                    cursor={{ fill: '#F7F2E9' }}
                    contentStyle={{
                      backgroundColor: '#FFFDF9',
                      border: '1px solid #E5DDD0',
                      borderRadius: '12px',
                      boxShadow: '0 8px 20px rgba(43,38,34,0.08)',
                      fontSize: '12.5px',
                      color: '#2B2622',
                    }}
                    formatter={(value: number, name: string) => [
                      `${value} hrs`,
                      name === 'academic' ? '4th Sem Study' : 'Extra Activities',
                    ]}
                  />
                  <Bar dataKey="academic" stackId="a" fill="#4A6A85" radius={[0, 0, 4, 4]} maxBarSize={38} />
                  <Bar dataKey="extra" stackId="a" fill="#C25E40" radius={[6, 6, 0, 0]} maxBarSize={38} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      </div>

      {/* Bottom Row: Time Breakdown + Session Log */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <section className="rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-5 shadow-[0_1px_2px_rgba(43,38,34,0.03)] xl:col-span-5">
          <h2 className="font-display text-xl font-medium text-[#2B2622]">
            Where Your Hours Went
          </h2>
          <p className="text-[12px] text-[#7E7368]">Distribution across subjects &amp; clubs</p>

          <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row">
            <div className="h-[190px] w-[190px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={breakdownData}
                    dataKey="minutes"
                    nameKey="name"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={2}
                    stroke="#FFFDF9"
                    strokeWidth={2}
                  >
                    {breakdownData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => formatDuration(value)}
                    contentStyle={{
                      backgroundColor: '#FFFDF9',
                      border: '1px solid #E5DDD0',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="flex-1 w-full space-y-1.5 pr-1">
              {breakdownData.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-[12.5px]">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate font-medium text-[#2B2622]">{item.name}</span>
                  </div>
                  <span className="ml-2 shrink-0 font-mono text-[11.5px] text-[#6B6157] tabular-nums">
                    {formatDuration(item.minutes)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-5 shadow-[0_1px_2px_rgba(43,38,34,0.03)] xl:col-span-7">
          <div className="flex items-center justify-between pb-3 border-b border-[#EFE8DC]">
            <div>
              <h2 className="font-display text-xl font-medium text-[#2B2622]">
                Recent Focus Log
              </h2>
              <p className="text-[12px] text-[#7E7368]">Your latest completed blocks</p>
            </div>
            <Sparkles className="h-4 w-4 text-[#C25E40]" />
          </div>

          <div className="mt-2 divide-y divide-[#F3EDE3] max-h-[225px] overflow-y-auto pr-1">
            {sessions.slice(0, 10).map((session) => {
              const t = TONE_STYLES[session.tone];
              return (
                <div
                  key={session.id}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${t.dot}`} />
                    <div className="min-w-0">
                      <div className="truncate text-[13.5px] font-medium text-[#2B2622]">
                        {session.label}
                      </div>
                      <div className="text-[11.5px] text-[#8A7F73]">
                        {session.day} · {session.timeLabel} ·{' '}
                        {session.kind === 'academic' ? '4th Sem' : 'Extra Activity'}
                      </div>
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-lg px-2.5 py-1 font-mono text-[11.5px] font-semibold tabular-nums ${t.badge}`}>
                    {session.minutes}m
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
