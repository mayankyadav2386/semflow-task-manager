import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileSpreadsheet,
  History,
  Minus,
  Plus,
  RotateCcw,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import { AccentTone, AttendanceHistoryEvent, Subject } from '../types';
import { TONE_STYLES, getAttendanceStats } from '../utils/attendance';
import { ProgressRing } from './ProgressRing';

interface AttendanceViewProps {
  subjects: Subject[];
  history: AttendanceHistoryEvent[];
  onMarkAttendance: (subjectId: string, status: 'present' | 'absent') => void;
  onUndoAttendance: (subjectId: string) => void;
  onAddSubject: (subject: Omit<Subject, 'id' | 'lastAction'>) => void;
  onDeleteSubject: (subjectId: string) => void;
  onOpenRishiverse: () => void;
}

export function AttendanceView({
  subjects,
  history,
  onMarkAttendance,
  onUndoAttendance,
  onAddSubject,
  onDeleteSubject,
  onOpenRishiverse,
}: AttendanceViewProps) {
  const [filter, setFilter] = useState<'all' | 'alerts' | 'safe'>('all');
  const [addOpen, setAddOpen] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [professor, setProfessor] = useState('');
  const [room, setRoom] = useState('');
  const [credits, setCredits] = useState(4);
  const [attended, setAttended] = useState(0);
  const [total, setTotal] = useState(0);
  const [tone, setTone] = useState<AccentTone>('slate');

  const handleCreateSubject = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanCode = code.trim().toUpperCase();
    if (!cleanName || !cleanCode) return;
    const safeTotal = Math.max(0, Number(total) || 0);
    const safeAttended = Math.min(safeTotal, Math.max(0, Number(attended) || 0));
    const shortName =
      cleanName
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 5) || cleanCode;

    onAddSubject({
      code: cleanCode,
      shortName,
      name: cleanName,
      professor: professor.trim() || 'TBA',
      room: room.trim() || 'TBA',
      credits: Math.max(1, Number(credits) || 3),
      tone,
      attended: safeAttended,
      total: safeTotal,
      targetPct: 75,
    });
    setCode('');
    setName('');
    setProfessor('');
    setRoom('');
    setCredits(4);
    setAttended(0);
    setTotal(0);
    setAddOpen(false);
  };

  const enriched = subjects.map((subject) => ({
    subject,
    stats: getAttendanceStats(subject),
  }));

  const below75 = enriched.filter((e) => e.stats.status === 'danger');
  const borderline = enriched.filter((e) => e.stats.status === 'watch');
  const safeList = enriched.filter((e) => e.stats.status === 'safe');

  const totalAttended = subjects.reduce((sum, s) => sum + s.attended, 0);
  const totalClasses = subjects.reduce((sum, s) => sum + s.total, 0);
  const overallPct = totalClasses > 0 ? (totalAttended / totalClasses) * 100 : 100;
  const totalSkipsAvailable = safeList.reduce((sum, e) => sum + e.stats.canSkip, 0);

  const visibleSubjects = enriched.filter(({ stats }) => {
    if (filter === 'alerts') return stats.status === 'danger' || stats.status === 'watch';
    if (filter === 'safe') return stats.status === 'safe';
    return true;
  });

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl sm:text-[36px] font-normal tracking-tight text-[#2B2622]">
            Attendance Tracker
          </h1>
          <p className="mt-1 text-[14px] text-[#6B6157]">
            Automatic 75% threshold alerts with exact recovery &amp; safe-to-skip calculations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2B2622] px-3.5 py-2 text-[12.5px] font-semibold text-[#FAF7F2] transition-colors hover:bg-[#3F3832] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add subject
          </button>

          <button
            onClick={onOpenRishiverse}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#C8DDD0] bg-[#E5EFE8] px-3.5 py-2 text-[12.5px] font-semibold text-[#325740] transition-colors hover:bg-[#D5E6DC] cursor-pointer"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Sync from Rishiverse
          </button>

          <div className="inline-flex rounded-xl border border-[#E5DDD0] bg-[#FFFDF9] p-1 text-[12.5px]">
          <button
            onClick={() => setFilter('all')}
            className={`rounded-lg px-3 py-1.5 font-medium transition-colors cursor-pointer ${
              filter === 'all' ? 'bg-[#2B2622] text-[#FAF7F2]' : 'text-[#6B6157] hover:text-[#2B2622]'
            }`}
          >
            All ({subjects.length})
          </button>
          <button
            onClick={() => setFilter('alerts')}
            className={`rounded-lg px-3 py-1.5 font-medium transition-colors cursor-pointer ${
              filter === 'alerts'
                ? 'bg-[#B5463F] text-white'
                : 'text-[#6B6157] hover:text-[#2B2622]'
            }`}
          >
            Watch / Alert ({below75.length + borderline.length})
          </button>
          <button
            onClick={() => setFilter('safe')}
            className={`rounded-lg px-3 py-1.5 font-medium transition-colors cursor-pointer ${
              filter === 'safe'
                ? 'bg-[#4D745C] text-white'
                : 'text-[#6B6157] hover:text-[#2B2622]'
            }`}
          >
            Safe ({safeList.length})
          </button>
        </div>
        </div>
      </div>

      {/* Top Summary Overview */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="flex items-center gap-4 rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-5 shadow-[0_1px_2px_rgba(43,38,34,0.03)]">
          <ProgressRing
            value={overallPct}
            size={76}
            strokeWidth={7}
            color={overallPct >= 75 ? '#4D745C' : '#B5463F'}
            trackColor="#ECE4D8"
          >
            <span className="font-mono text-[14px] font-semibold text-[#2B2622] tabular-nums">
              {overallPct.toFixed(0)}%
            </span>
          </ProgressRing>
          <div>
            <div className="text-[11.5px] font-semibold tracking-wider text-[#8A7F73] uppercase">
              Overall 4th Sem
            </div>
            <div className="mt-1 font-display text-2xl text-[#2B2622] tabular-nums">
              {overallPct.toFixed(1)}%
            </div>
            <div className="text-[12.5px] text-[#6B6157] tabular-nums">
              {totalAttended} attended of {totalClasses} classes
            </div>
          </div>
        </div>

        <div
          className={`flex flex-col justify-between rounded-2xl border p-5 ${
            below75.length > 0
              ? 'border-[#EAC5BF] bg-[#FBECE9]'
              : 'border-[#C8DDD0] bg-[#E5EFE8]'
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-[11.5px] font-semibold tracking-wider uppercase ${
                below75.length > 0 ? 'text-[#9B3630]' : 'text-[#395B46]'
              }`}
            >
              75% Alert Guard
            </span>
            {below75.length > 0 ? (
              <ShieldAlert className="h-5 w-5 text-[#B5463F]" />
            ) : (
              <CheckCircle2 className="h-5 w-5 text-[#4D745C]" />
            )}
          </div>
          <div className="mt-2">
            <div
              className={`font-display text-2xl ${
                below75.length > 0 ? 'text-[#7F2A25]' : 'text-[#284433]'
              }`}
            >
              {below75.length > 0
                ? `${below75.length} ${below75.length === 1 ? 'subject' : 'subjects'} below 75%`
                : 'All subjects above 75%'}
            </div>
            <p
              className={`mt-1 text-[12.5px] ${
                below75.length > 0 ? 'text-[#9B4842]' : 'text-[#3E634B]'
              }`}
            >
              {below75.length > 0
                ? `Prioritize ${below75.map((b) => b.subject.shortName).join(' & ')} this week.`
                : 'Great buffer! Keep marking lectures to stay safe.'}
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-5 shadow-[0_1px_2px_rgba(43,38,34,0.03)]">
          <div className="text-[11.5px] font-semibold tracking-wider text-[#8A7F73] uppercase">
            Total Safe Buffer
          </div>
          <div className="mt-2">
            <div className="font-display text-2xl text-[#2B2622] tabular-nums">
              {totalSkipsAvailable} {totalSkipsAvailable === 1 ? 'class' : 'classes'}
            </div>
            <p className="mt-1 text-[12.5px] text-[#6B6157]">
              Combined buffer across your {safeList.length} safe subjects ({borderline.length} borderline).
            </p>
          </div>
        </div>
      </div>

      {/* Warning Callout */}
      {below75.length > 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#EAC5BF] bg-[#FFF5F3] px-5 py-3.5 text-[13px] text-[#8E312B]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B5463F]" />
          <div>
            <span className="font-semibold">Tip: </span>
            Use the <span className="font-semibold">Present</span> and{' '}
            <span className="font-semibold">Absent</span> buttons below to preview what happens if you attend or miss the next lecture.
          </div>
        </div>
      )}

      {/* Subject Cards Grid */}
      {visibleSubjects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D6CBB9] bg-[#FFFDF9] p-10 text-center">
          <h3 className="font-display text-2xl text-[#2B2622]">No subjects yet</h3>
          <p className="mt-1.5 text-[13.5px] text-[#6B6157]">
            Add your real subjects or import your attendance table from Rishiverse to start tracking 75% alerts.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              onClick={() => setAddOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2B2622] px-4 py-2.5 text-[13px] font-semibold text-[#FAF7F2] hover:bg-[#3F3832] cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Add your first subject
            </button>
            <button
              onClick={onOpenRishiverse}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#C8DDD0] bg-[#E5EFE8] px-4 py-2.5 text-[13px] font-semibold text-[#325740] hover:bg-[#D5E6DC] cursor-pointer"
            >
              <FileSpreadsheet className="h-4 w-4" /> Import from Rishiverse
            </button>
          </div>
        </div>
      ) : (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visibleSubjects.map(({ subject, stats }) => {
          const isDanger = stats.status === 'danger';
          const isWatch = stats.status === 'watch';
          const ringColor = isDanger
            ? '#B5463F'
            : isWatch
            ? '#BA8028'
            : '#4D745C';

          return (
            <div
              key={subject.id}
              className={`group flex flex-col rounded-2xl border bg-[#FFFDF9] p-5 shadow-[0_1px_3px_rgba(43,38,34,0.03)] transition-all ${
                isDanger
                  ? 'border-[#E6B8B1] ring-1 ring-[#F3CFC9]'
                  : isWatch
                  ? 'border-[#E9D1A5]'
                  : 'border-[#E5DDD0]'
              }`}
            >
              {/* Card Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-md px-2 py-0.5 font-mono text-[10.5px] font-semibold ${TONE_STYLES[subject.tone].badge}`}
                    >
                      {subject.code}
                    </span>
                    <button
                      onClick={() => onDeleteSubject(subject.id)}
                      className="opacity-0 group-hover:opacity-100 rounded-md p-0.5 text-[#9A8F83] hover:bg-[#FBE9E7] hover:text-[#B5463F] transition-all cursor-pointer"
                      title="Delete subject"
                      aria-label="Delete subject"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                    <span className="text-[11px] font-medium text-[#8A7F73]">
                      {subject.credits} credits
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-[20px] leading-snug font-medium text-[#2B2622]">
                    {subject.name}
                  </h3>
                  <p className="mt-0.5 text-[12px] text-[#7E7368]">
                    {subject.professor} · {subject.room}
                  </p>
                </div>

                <div className="shrink-0">
                  <ProgressRing
                    value={stats.percentage}
                    size={66}
                    strokeWidth={6}
                    color={ringColor}
                    trackColor={isDanger ? '#F7DFDC' : '#ECE4D8'}
                  >
                    <span
                      className={`font-mono text-[12px] font-semibold tabular-nums ${
                        isDanger
                          ? 'text-[#B5463F]'
                          : isWatch
                          ? 'text-[#8F5F14]'
                          : 'text-[#395B46]'
                      }`}
                    >
                      {stats.percentage.toFixed(0)}%
                    </span>
                  </ProgressRing>
                </div>
              </div>

              {/* Counts & Linear Bar with 75% Marker */}
              <div className="mt-auto pt-4">
                <div className="flex items-center justify-between text-[12.5px]">
                  <span className="font-medium text-[#5C534A] tabular-nums">
                    {subject.attended} / {subject.total} attended
                  </span>
                  <span className="font-mono text-[12px] font-semibold text-[#2B2622] tabular-nums">
                    {stats.percentage.toFixed(1)}%
                  </span>
                </div>
                <div className="relative mt-2 h-2 w-full overflow-hidden rounded-full bg-[#EFE8DC]">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, stats.percentage)}%`,
                      backgroundColor: ringColor,
                    }}
                  />
                  {/* 75% threshold tick */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-[#2B2622]/45"
                    style={{ left: '75%' }}
                    title="75% minimum requirement"
                  />
                </div>
              </div>

              {/* Status Alert Message */}
              <div
                className={`mt-3.5 rounded-xl px-3 py-2 text-[12px] font-medium flex items-center gap-2 ${
                  isDanger
                    ? 'bg-[#FBE9E7] text-[#9B3630]'
                    : isWatch
                    ? 'bg-[#FAF0DC] text-[#8F5F14]'
                    : 'bg-[#E5EFE8] text-[#395B46]'
                }`}
              >
                {isDanger ? (
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                )}
                <span>{stats.message}</span>
              </div>

              {/* Action Buttons */}
              <div className="mt-4 flex items-center gap-2 pt-1">
                <button
                  onClick={() => onMarkAttendance(subject.id, 'present')}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#C6DCCE] bg-[#EEF5F0] py-2 text-[12.5px] font-semibold text-[#2F593F] transition-colors hover:bg-[#DFEDE3] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Present
                </button>
                <button
                  onClick={() => onMarkAttendance(subject.id, 'absent')}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#EAC5BF] bg-[#FCF0EE] py-2 text-[12.5px] font-semibold text-[#A33B34] transition-colors hover:bg-[#F7DFDC] cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" />
                  Absent
                </button>
                <button
                  onClick={() => onUndoAttendance(subject.id)}
                  disabled={!subject.lastAction}
                  className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-colors ${
                    subject.lastAction
                      ? 'border-[#DFD6C7] bg-[#FAF7F2] text-[#5C534A] hover:bg-[#EDE6DA] cursor-pointer'
                      : 'border-[#EFE8DC] bg-[#FAF7F2] text-[#C8BCAE] cursor-not-allowed'
                  }`}
                  title="Undo last mark"
                  aria-label="Undo last mark"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
      )}

      {/* Recent Attendance Activity Log */}
      <section className="rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-5 shadow-[0_1px_2px_rgba(43,38,34,0.03)]">
        <div className="flex items-center gap-2 pb-3 border-b border-[#EFE8DC]">
          <History className="h-4 w-4 text-[#8A7F73]" />
          <h2 className="font-display text-lg font-medium text-[#2B2622]">
            Recent Check-ins
          </h2>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {history.length === 0 ? (
            <span className="text-[12.5px] text-[#8A7F73]">No attendance check-ins logged yet.</span>
          ) : history.slice(0, 8).map((ev) => (
            <div
              key={ev.id}
              className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-[12px] ${
                ev.status === 'present'
                  ? 'border-[#C8DDD0] bg-[#EEF5F0] text-[#325740]'
                  : 'border-[#EAC5BF] bg-[#FCF0EE] text-[#9E3831]'
              }`}
            >
              <span className="font-mono font-semibold">{ev.subjectCode}</span>
              <span className="capitalize">{ev.status}</span>
              <span className="text-[11px] opacity-70">· {ev.timestamp}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Add Subject Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B2622]/35 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-6 shadow-xl animate-fade-up">
            <div className="flex items-center justify-between border-b border-[#EFE8DC] pb-4">
              <h3 className="font-display text-2xl font-medium text-[#2B2622]">Add subject</h3>
              <button
                onClick={() => setAddOpen(false)}
                className="rounded-lg p-1.5 text-[#7E7368] hover:bg-[#F3EDE3] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateSubject} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#5C534A]">Code</label>
                  <input
                    required
                    autoFocus
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="CS401"
                    className="mt-1 w-full rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] px-3 py-2 text-[13px] outline-none focus:border-[#C25E40]"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[12px] font-semibold text-[#5C534A]">Subject name</label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Operating Systems"
                    className="mt-1 w-full rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] px-3 py-2 text-[13px] outline-none focus:border-[#C25E40]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#5C534A]">Professor</label>
                  <input
                    type="text"
                    value={professor}
                    onChange={(e) => setProfessor(e.target.value)}
                    placeholder="Optional"
                    className="mt-1 w-full rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] px-3 py-2 text-[13px] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#5C534A]">Room</label>
                  <input
                    type="text"
                    value={room}
                    onChange={(e) => setRoom(e.target.value)}
                    placeholder="LH-204"
                    className="mt-1 w-full rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] px-3 py-2 text-[13px] outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#5C534A]">Attended</label>
                  <input
                    type="number"
                    min={0}
                    value={attended}
                    onChange={(e) => setAttended(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] px-3 py-2 text-[13px] outline-none tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#5C534A]">Total classes</label>
                  <input
                    type="number"
                    min={0}
                    value={total}
                    onChange={(e) => setTotal(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] px-3 py-2 text-[13px] outline-none tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#5C534A]">Credits</label>
                  <input
                    type="number"
                    min={1}
                    max={6}
                    value={credits}
                    onChange={(e) => setCredits(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] px-3 py-2 text-[13px] outline-none tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#5C534A]">Color tag</label>
                <div className="mt-1.5 flex items-center gap-2">
                  {(['terracotta', 'sage', 'amber', 'slate', 'plum'] as AccentTone[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTone(t)}
                      className={`h-7 w-7 rounded-full border-2 cursor-pointer ${TONE_STYLES[t].dot} ${
                        tone === t ? 'scale-110 border-[#2B2622]' : 'border-transparent opacity-75'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="rounded-xl border border-[#DFD6C7] px-4 py-2 text-[13px] font-medium text-[#5C534A] hover:bg-[#F3EDE3] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#2B2622] px-5 py-2 text-[13px] font-semibold text-[#FAF7F2] hover:bg-[#3F3832] cursor-pointer"
                >
                  Save subject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
