import {
  BookOpenCheck,
  CalendarDays,
  CheckSquare,
  FileSpreadsheet,
  Flame,
  GraduationCap,
  LayoutDashboard,
  Pause,
  Play,
  RotateCcw,
  Timer,
  Trash2,
  X,
} from 'lucide-react';
import { TimerMode, ViewId } from '../types';

interface SidebarProps {
  activeView: ViewId;
  onSelectView: (view: ViewId) => void;
  pendingTodayCount: number;
  lowAttendanceCount: number;
  canvasPendingCount: number;
  canvasLiveConnected: boolean;
  dataMode: 'sample' | 'custom' | 'empty';
  weeklySessionCount: number;
  timerRunning: boolean;
  timerSecondsLeft: number;
  timerMode: TimerMode;
  timerLabel: string;
  onToggleTimer: () => void;
  onResetSampleData: () => void;
  onRequestClearAll: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function formatClock(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export function Sidebar({
  activeView,
  onSelectView,
  pendingTodayCount,
  lowAttendanceCount,
  canvasPendingCount,
  canvasLiveConnected,
  dataMode,
  weeklySessionCount,
  timerRunning,
  timerSecondsLeft,
  timerMode,
  timerLabel,
  onToggleTimer,
  onResetSampleData,
  onRequestClearAll,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navItems: {
    id: ViewId;
    label: string;
    subtitle: string;
    icon: typeof LayoutDashboard;
    badge?: string | number;
    badgeTone?: 'warm' | 'alert';
  }[] = [
    {
      id: 'today',
      label: 'Today',
      subtitle: 'Daily overview',
      icon: LayoutDashboard,
    },
    {
      id: 'tasks',
      label: 'Tasks & Activities',
      subtitle: 'Assignments & goals',
      icon: CheckSquare,
      badge: pendingTodayCount > 0 ? pendingTodayCount : undefined,
      badgeTone: 'warm',
    },
    {
      id: 'timetable',
      label: 'Timetable',
      subtitle: 'Weekly schedule',
      icon: CalendarDays,
    },
    {
      id: 'attendance',
      label: 'Attendance',
      subtitle: '75% threshold guard',
      icon: BookOpenCheck,
      badge: lowAttendanceCount > 0 ? `${lowAttendanceCount} alert` : undefined,
      badgeTone: 'alert',
    },
    {
      id: 'focus',
      label: 'Focus & Analytics',
      subtitle: 'Pomodoro & insights',
      icon: Timer,
    },
  ];

  const handleNav = (id: ViewId) => {
    onSelectView(id);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#2B2622]/25 backdrop-blur-[2px] lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[264px] flex-col border-r border-[#E5DDD0] bg-[#F4EFE7] transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        {/* Brand header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-5">
          <button
            onClick={() => handleNav('today')}
            className="flex items-center gap-3 text-left group"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2B2622] text-[#FAF7F2] shadow-sm transition-transform group-hover:scale-105">
              <span className="font-display text-lg font-medium tracking-tight">S</span>
            </div>
            <div>
              <div className="font-display text-[21px] leading-none font-medium tracking-tight text-[#2B2622]">
                SemFlow
              </div>
              <div className="mt-1 text-[11px] font-medium tracking-wide text-[#7E7368] uppercase">
                Study Desk
              </div>
            </div>
          </button>
          <button
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-[#6B6157] hover:bg-[#E7E0D4] lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 space-y-1 px-3.5 py-2 overflow-y-auto">
          <div className="px-3 pb-2 text-[10.5px] font-semibold tracking-[0.09em] text-[#9A8F83] uppercase">
            Workspace
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-all ${
                  active
                    ? 'bg-[#FFFDF9] text-[#2B2622] shadow-[0_1px_2px_rgba(43,38,34,0.06)] ring-1 ring-[#E2D9CB]'
                    : 'text-[#5C534A] hover:bg-[#EBE4D8]/80 hover:text-[#2B2622]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                      active
                        ? 'bg-[#F7E8E2] text-[#C25E40]'
                        : 'bg-transparent text-[#857A6F] group-hover:text-[#2B2622]'
                    }`}
                  >
                    <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2.1 : 1.8} />
                  </div>
                  <div className="min-w-0">
                    <div className={`truncate text-[13.5px] ${active ? 'font-semibold' : 'font-medium'}`}>
                      {item.label}
                    </div>
                    <div className="truncate text-[11px] text-[#92877B]">{item.subtitle}</div>
                  </div>
                </div>

                {item.badge !== undefined && (
                  <span
                    className={`ml-2 shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-semibold tabular-nums ${
                      item.badgeTone === 'alert'
                        ? 'bg-[#FBE9E7] text-[#B5463F] border border-[#ECC6C2]'
                        : 'bg-[#EDE6DA] text-[#5C534A]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          {/* Integrations section */}
          <div className="pt-5">
            <div className="px-3 pb-2 text-[10.5px] font-semibold tracking-[0.09em] text-[#9A8F83] uppercase">
              Integrations
            </div>
            {(
              [
                {
                  id: 'canvas' as ViewId,
                  label: 'Canvas LMS',
                  subtitle: canvasLiveConnected ? 'Live API connected' : 'Syllabus & assignments',
                  icon: GraduationCap,
                  badge: canvasPendingCount > 0 ? canvasPendingCount : undefined,
                  isLive: canvasLiveConnected,
                },
                {
                  id: 'rishiverse' as ViewId,
                  label: 'Rishiverse',
                  subtitle: 'Portal attendance sync',
                  icon: FileSpreadsheet,
                  badge: undefined,
                  isLive: false,
                },
              ]
            ).map((item) => {
              const Icon = item.icon;
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-[#FFFDF9] text-[#2B2622] shadow-[0_1px_2px_rgba(43,38,34,0.06)] ring-1 ring-[#E2D9CB]'
                      : 'text-[#5C534A] hover:bg-[#EBE4D8]/80 hover:text-[#2B2622]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                        active
                          ? 'bg-[#F7E8E2] text-[#C25E40]'
                          : 'bg-transparent text-[#857A6F] group-hover:text-[#2B2622]'
                      }`}
                    >
                      <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2.1 : 1.8} />
                    </div>
                    <div className="min-w-0">
                      <div className={`flex items-center gap-1.5 truncate text-[13.5px] ${active ? 'font-semibold' : 'font-medium'}`}>
                        <span>{item.label}</span>
                        {item.isLive && (
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#4D745C]" />
                        )}
                      </div>
                      <div className="truncate text-[11px] text-[#92877B]">{item.subtitle}</div>
                    </div>
                  </div>
                  {item.badge !== undefined && (
                    <span className="ml-2 shrink-0 rounded-full bg-[#FAF0DC] border border-[#EAD3A6] px-2 py-0.5 text-[10.5px] font-semibold text-[#8F5F14] tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Compact Streak Card */}
          <div className="mt-6 px-1">
            <div className="rounded-2xl border border-[#E5DDD0] bg-[#FAF7F2]/80 p-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#5C534A]">
                  <Flame className="h-4 w-4 text-[#C25E40]" />
                  <span>Study Rhythm</span>
                </div>
                <span className="font-mono text-xs font-semibold text-[#C25E40] tabular-nums">
                  {weeklySessionCount} {weeklySessionCount === 1 ? 'log' : 'logs'}
                </span>
              </div>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#7E7368]">
                {weeklySessionCount > 0
                  ? 'Keep your daily momentum steady across lectures and activities.'
                  : 'Start a focus session to build your study rhythm.'}
              </p>
              <div className="mt-3 flex items-center gap-1.5">
                {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, idx) => (
                  <div
                    key={idx}
                    className={`flex h-6 flex-1 items-center justify-center rounded-md text-[10px] font-semibold ${
                      weeklySessionCount > 0 && idx < Math.min(5, weeklySessionCount)
                        ? 'bg-[#C25E40] text-[#FFFDF9]'
                        : 'bg-[#EAE2D6] text-[#9A8F83]'
                    }`}
                  >
                    {d}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </nav>

        {/* Bottom persistent focus mini-player + sample badge */}
        <div className="space-y-2.5 border-t border-[#E5DDD0] p-3.5">
          <div className="rounded-2xl border border-[#E2D9CB] bg-[#FFFDF9] p-3 shadow-[0_1px_2px_rgba(43,38,34,0.04)]">
            <div className="flex items-center justify-between gap-2">
              <button
                onClick={() => handleNav('focus')}
                className="min-w-0 flex-1 text-left"
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      timerRunning ? 'bg-[#C25E40] animate-soft-pulse' : 'bg-[#B9AFA2]'
                    }`}
                  />
                  <span className="text-[10.5px] font-semibold tracking-wider text-[#8C8175] uppercase">
                    {timerMode === 'focus'
                      ? 'Focus timer'
                      : timerMode === 'short'
                      ? 'Short break'
                      : 'Long break'}
                  </span>
                </div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-mono text-lg font-semibold text-[#2B2622] tabular-nums">
                    {formatClock(timerSecondsLeft)}
                  </span>
                  <span className="truncate text-[11px] text-[#7E7368]">{timerLabel}</span>
                </div>
              </button>
              <button
                onClick={onToggleTimer}
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                  timerRunning
                    ? 'bg-[#F7E8E2] text-[#C25E40] hover:bg-[#F0D7CD]'
                    : 'bg-[#2B2622] text-[#FAF7F2] hover:bg-[#413A34]'
                }`}
                aria-label={timerRunning ? 'Pause timer' : 'Start timer'}
              >
                {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5 px-1.5 pt-0.5 text-[11px] text-[#8A7F73]">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    dataMode === 'sample'
                      ? 'bg-[#BA8028]'
                      : dataMode === 'empty'
                      ? 'bg-[#9A8F83]'
                      : 'bg-[#4D745C]'
                  }`}
                />
                {dataMode === 'sample'
                  ? 'Sample data'
                  : dataMode === 'empty'
                  ? 'Blank workspace'
                  : 'Saved locally'}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-[#A2978B]">
                Auto-saved
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={onRequestClearAll}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-[#E6C5BF] bg-[#FCF2F0] px-2 py-1 text-[11px] font-medium text-[#A33B34] hover:bg-[#F7DFDC] transition-colors cursor-pointer"
                title="Clear all sample data and start blank"
              >
                <Trash2 className="h-3 w-3" />
                Start fresh
              </button>
              <button
                onClick={onResetSampleData}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-[#DFD6C7] bg-[#FAF7F2] px-2 py-1 text-[11px] font-medium text-[#5C534A] hover:bg-[#E7E0D4] hover:text-[#2B2622] transition-colors cursor-pointer"
                title="Restore sample data"
              >
                <RotateCcw className="h-3 w-3" />
                Sample
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
