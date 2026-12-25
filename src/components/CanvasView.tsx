import { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  Link2,
  Loader2,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CanvasAssignment,
  CanvasConnectionState,
  CanvasCourse,
  CanvasSubmissionStatus,
} from '../types';
import { TONE_STYLES } from '../utils/attendance';
import { syncLiveCanvasData } from '../utils/integrations';

interface CanvasViewProps {
  courses: CanvasCourse[];
  assignments: CanvasAssignment[];
  connection: CanvasConnectionState;
  onUpdateConnection: (next: CanvasConnectionState) => void;
  onReplaceCanvasData: (courses: CanvasCourse[], assignments: CanvasAssignment[]) => void;
  onToggleModule: (courseId: string, moduleId: string) => void;
  onImportAssignment: (assignment: CanvasAssignment) => void;
  onImportAllPending: () => void;
  onLoadDemoCanvas: () => void;
}

export function CanvasView({
  courses,
  assignments,
  connection,
  onUpdateConnection,
  onReplaceCanvasData,
  onToggleModule,
  onImportAssignment,
  onImportAllPending,
  onLoadDemoCanvas,
}: CanvasViewProps) {
  const [activeTab, setActiveTab] = useState<'assignments' | 'syllabi'>('assignments');
  const [selectedCourseId, setSelectedCourseId] = useState<string>(courses[0]?.id ?? '');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'missing' | 'done'>('all');
  const [courseFilter, setCourseFilter] = useState<string>('all');

  // Connect modal state
  const [connectOpen, setConnectOpen] = useState(false);
  const [canvasUrl, setCanvasUrl] = useState(
    connection.mode === 'live' ? connection.baseUrl : 'https://canvas.instructure.com'
  );
  const [accessToken, setAccessToken] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const activeCourse =
    courses.find((c) => c.id === selectedCourseId) ?? courses[0] ?? null;

  const filteredAssignments = useMemo(() => {
    return assignments.filter((a) => {
      if (courseFilter !== 'all' && a.courseId !== courseFilter) return false;
      if (statusFilter === 'pending') {
        return a.status === 'unsubmitted' || a.status === 'missing';
      }
      if (statusFilter === 'missing') return a.status === 'missing';
      if (statusFilter === 'done') return a.status === 'submitted' || a.status === 'graded';
      return true;
    });
  }, [assignments, courseFilter, statusFilter]);

  const pendingUnimportedCount = assignments.filter(
    (a) => (a.status === 'unsubmitted' || a.status === 'missing') && !a.importedToTasks
  ).length;
  const missingCount = assignments.filter((a) => a.status === 'missing').length;

  const statusBadge = (status: CanvasSubmissionStatus, score?: number, points?: number) => {
    if (status === 'missing') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-[#EAC5BF] bg-[#FBE9E7] px-2 py-0.5 text-[11px] font-semibold text-[#A33B34]">
          <AlertCircle className="h-3 w-3" /> Missing
        </span>
      );
    }
    if (status === 'graded') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-[#C8DDD0] bg-[#E5EFE8] px-2 py-0.5 text-[11px] font-semibold text-[#325740]">
          <CheckCircle2 className="h-3 w-3" /> Graded {score !== undefined ? `· ${score}/${points}` : ''}
        </span>
      );
    }
    if (status === 'submitted') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-[#C9D8E5] bg-[#E6EDF3] px-2 py-0.5 text-[11px] font-semibold text-[#38536A]">
          <Check className="h-3 w-3" /> Submitted
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-[#EAD3A6] bg-[#FAF0DC] px-2 py-0.5 text-[11px] font-semibold text-[#8F5F14]">
        Due soon
      </span>
    );
  };

  const handleLiveConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    setSyncError(null);
    setIsSyncing(true);
    try {
      const cleanUrl = canvasUrl.trim().replace(/\/+$/, '');
      const result = await syncLiveCanvasData(cleanUrl, accessToken.trim());
      if (result.courses.length === 0) {
        setSyncError('Connected, but no active courses were returned for this token.');
        setIsSyncing(false);
        return;
      }
      onReplaceCanvasData(result.courses, result.assignments);
      setSelectedCourseId(result.courses[0].id);
      setCourseFilter('all');
      onUpdateConnection({
        mode: 'live',
        baseUrl: cleanUrl,
        lastSyncedLabel: `Just now · ${new Date().toLocaleTimeString([], {
          hour: 'numeric',
          minute: '2-digit',
        })}`,
      });
      setConnectOpen(false);
    } catch (err) {
      setSyncError(
        err instanceof Error
          ? err.message
          : 'Could not reach Canvas API. Double-check the URL and Personal Access Token.'
      );
    } finally {
      setIsSyncing(false);
    }
  };

  const handleQuickResync = async () => {
    if (connection.mode === 'live' && accessToken.trim()) {
      setIsSyncing(true);
      setSyncError(null);
      try {
        const result = await syncLiveCanvasData(connection.baseUrl, accessToken.trim());
        onReplaceCanvasData(result.courses, result.assignments);
        onUpdateConnection({
          ...connection,
          lastSyncedLabel: `Synced ${new Date().toLocaleTimeString([], {
            hour: 'numeric',
            minute: '2-digit',
          })}`,
        });
      } catch (err) {
        setSyncError(err instanceof Error ? err.message : 'Resync failed');
      } finally {
        setIsSyncing(false);
      }
      return;
    }
    if (connection.mode === 'live') {
      setConnectOpen(true);
      return;
    }
    onUpdateConnection({
      ...connection,
      lastSyncedLabel: `Preview refreshed · ${new Date().toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit',
      })}`,
    });
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E5DDD0] bg-[#FFFDF9] px-3 py-1 text-[11.5px] font-medium text-[#7A6F63]">
            <Link2 className="h-3.5 w-3.5 text-[#C25E40]" />
            <span>LMS Integration · Canvas</span>
          </div>
          <h1 className="mt-2.5 font-display text-3xl sm:text-[36px] font-normal tracking-tight text-[#2B2622]">
            Canvas Syllabus &amp; Assignments
          </h1>
          <p className="mt-1 text-[14px] text-[#6B6157]">
            Connect your Canvas LMS with a Personal Access Token to view real syllabi, due dates, and import assignments into your task desk.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleQuickResync}
            disabled={isSyncing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD6C7] bg-[#FFFDF9] px-3.5 py-2.5 text-[13px] font-medium text-[#4A423A] transition-colors hover:bg-[#F3EDE3] cursor-pointer"
          >
            {isSyncing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Sync now
          </button>
          <button
            onClick={() => {
              setSyncError(null);
              setConnectOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2B2622] px-4 py-2.5 text-[13px] font-semibold text-[#FAF7F2] shadow-sm transition-colors hover:bg-[#3F3832] cursor-pointer"
          >
            <Link2 className="h-4 w-4" />
            {connection.mode === 'live' ? 'Reconnect Canvas' : 'Connect live Canvas'}
          </button>
        </div>
      </div>

      {/* Connection Status Strip */}
      <div
        className={`flex flex-col gap-3 rounded-2xl border px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between ${
          connection.mode === 'live'
            ? 'border-[#C8DDD0] bg-[#E5EFE8]'
            : 'border-[#E5DDD0] bg-[#F5EFE6]'
        }`}
      >
        <div className="flex items-start gap-3">
          <div
            className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
              connection.mode === 'live'
                ? 'bg-[#D3E5D9] text-[#2F593F]'
                : 'bg-[#EAE0D2] text-[#7A5E3B]'
            }`}
          >
            {connection.mode === 'live' ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[13.5px] font-semibold text-[#2B2622]">
                {connection.mode === 'live'
                  ? `Connected to ${connection.baseUrl}`
                  : connection.mode === 'disconnected'
                  ? 'Canvas not connected yet'
                  : 'Preview mode · Sample Canvas courses'}
              </span>
              <span className="text-[11.5px] text-[#6B6157]">
                · {connection.lastSyncedLabel}
              </span>
            </div>
            <p className="mt-0.5 text-[12px] text-[#6B6157]">
              {connection.mode === 'live'
                ? `${courses.length} active courses and ${assignments.length} assignments loaded via read-only proxy.`
                : connection.mode === 'disconnected'
                ? 'Click “Connect live Canvas” to sync your real courses, syllabi, and assignments, or load sample data to preview.'
                : 'Showing sample Canvas courses & assignments so you can test the flow. Click “Connect live Canvas” to pull your real account.'}
            </p>
          </div>
        </div>
        {(connection.mode === 'live' || connection.mode === 'disconnected') && (
          <button
            onClick={() => {
              onLoadDemoCanvas();
              setAccessToken('');
            }}
            className="shrink-0 rounded-xl border border-[#C2D4C8] bg-[#FFFDF9] px-3 py-1.5 text-[12px] font-medium text-[#395B46] hover:bg-[#F5FAF6] cursor-pointer"
          >
            Load sample
          </button>
        )}
      </div>

      {syncError && !connectOpen && (
        <div className="flex items-center gap-2 rounded-xl border border-[#EAC5BF] bg-[#FBE9E7] px-4 py-2.5 text-[12.5px] text-[#9B3630]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{syncError}</span>
        </div>
      )}

      {/* Mode Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-[#E5DDD0] bg-[#FFFDF9] p-1 text-[13px]">
          <button
            onClick={() => setActiveTab('assignments')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 font-medium transition-all cursor-pointer ${
              activeTab === 'assignments'
                ? 'bg-[#2B2622] text-[#FAF7F2] shadow-sm'
                : 'text-[#6B6157] hover:text-[#2B2622]'
            }`}
          >
            <ClipboardList className="h-4 w-4" />
            Assignments
            <span
              className={`rounded-full px-1.5 py-0.5 font-mono text-[10.5px] tabular-nums ${
                activeTab === 'assignments'
                  ? 'bg-white/20 text-white'
                  : 'bg-[#EDE6DA] text-[#5C534A]'
              }`}
            >
              {assignments.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('syllabi')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 font-medium transition-all cursor-pointer ${
              activeTab === 'syllabi'
                ? 'bg-[#2B2622] text-[#FAF7F2] shadow-sm'
                : 'text-[#6B6157] hover:text-[#2B2622]'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            Syllabi &amp; Units
            <span
              className={`rounded-full px-1.5 py-0.5 font-mono text-[10.5px] tabular-nums ${
                activeTab === 'syllabi'
                  ? 'bg-white/20 text-white'
                  : 'bg-[#EDE6DA] text-[#5C534A]'
              }`}
            >
              {courses.length}
            </span>
          </button>
        </div>

        {activeTab === 'assignments' && pendingUnimportedCount > 0 && (
          <button
            onClick={onImportAllPending}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#C25E40] px-4 py-2 text-[12.5px] font-semibold text-[#FFFDF9] transition-colors hover:bg-[#AD4F33] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Send {pendingUnimportedCount} pending to Tasks
          </button>
        )}
      </div>

      {/* Assignments Tab */}
      {activeTab === 'assignments' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: `All (${assignments.length})` },
                  {
                    id: 'pending',
                    label: `Due / Pending (${assignments.filter((a) => a.status === 'unsubmitted' || a.status === 'missing').length})`,
                  },
                  { id: 'missing', label: `Missing (${missingCount})` },
                  {
                    id: 'done',
                    label: `Submitted / Graded (${assignments.filter((a) => a.status === 'submitted' || a.status === 'graded').length})`,
                  },
                ] as const
              ).map((chip) => (
                <button
                  key={chip.id}
                  onClick={() => setStatusFilter(chip.id)}
                  className={`rounded-xl px-3 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer ${
                    statusFilter === chip.id
                      ? 'bg-[#F7E8E2] text-[#A2492F] border border-[#EACBC0]'
                      : 'bg-[#F4EFE7] text-[#6B6157] hover:text-[#2B2622] border border-transparent'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>

            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="rounded-xl border border-[#E5DDD0] bg-[#FAF7F2] px-3 py-1.5 text-[12.5px] font-medium text-[#5C534A] outline-none cursor-pointer"
            >
              <option value="all">All courses</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.shortName} — {c.name}
                </option>
              ))}
            </select>
          </div>

          <section className="overflow-hidden rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] shadow-[0_1px_2px_rgba(43,38,34,0.03)]">
            {filteredAssignments.length === 0 ? (
              <div className="px-6 py-10 text-center text-sm text-[#8A7F73]">
                No assignments match this filter.
              </div>
            ) : (
              <div className="divide-y divide-[#F2ECE2]">
                {filteredAssignments.map((assignment) => {
                  const tone = TONE_STYLES[assignment.tone];
                  return (
                    <div
                      key={assignment.id}
                      className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-[#FAF6EF] sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${tone.badge}`}>
                            {assignment.courseShortName}
                          </span>
                          {statusBadge(assignment.status, assignment.score, assignment.points)}
                          <span className="font-mono text-[11.5px] text-[#7E7368] tabular-nums">
                            {assignment.points} pts
                          </span>
                        </div>
                        <div className="mt-1.5 text-[14.5px] font-semibold text-[#2B2622]">
                          {assignment.title}
                        </div>
                        <div className="mt-0.5 text-[12px] text-[#7E7368]">
                          {assignment.dueLabel}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        {assignment.htmlUrl && (
                          <a
                            href={assignment.htmlUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] text-[#6B6157] hover:bg-[#EDE6DA]"
                            title="Open in Canvas"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        )}
                        {assignment.importedToTasks ? (
                          <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#C8DDD0] bg-[#E5EFE8] px-3 py-1.5 text-[12px] font-semibold text-[#325740]">
                            <Check className="h-3.5 w-3.5" /> In Tasks
                          </span>
                        ) : assignment.status === 'unsubmitted' || assignment.status === 'missing' ? (
                          <button
                            onClick={() => onImportAssignment(assignment)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD6C7] bg-[#FFFDF9] px-3 py-1.5 text-[12px] font-semibold text-[#2B2622] transition-colors hover:border-[#C25E40] hover:bg-[#FCF3EF] hover:text-[#A2492F] cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Add to Tasks
                          </button>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Syllabi Tab */}
      {activeTab === 'syllabi' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Course List */}
          <div className="space-y-2.5 lg:col-span-4">
            {courses.map((course) => {
              const selected = activeCourse?.id === course.id;
              const tone = TONE_STYLES[course.tone];
              const totalMods = course.modules.length;
              const doneMods = course.modules.filter((m) => m.completed).length;
              const pct = totalMods > 0 ? Math.round((doneMods / totalMods) * 100) : 0;

              return (
                <button
                  key={course.id}
                  onClick={() => setSelectedCourseId(course.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                    selected
                      ? 'border-[#C25E40] bg-[#FFFDF9] shadow-sm ring-1 ring-[#F0D3C8]'
                      : 'border-[#E5DDD0] bg-[#FFFDF9]/80 hover:border-[#D6CBB9]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`rounded-md px-2 py-0.5 font-mono text-[10.5px] font-semibold ${tone.badge}`}>
                      {course.code}
                    </span>
                    <span className="text-[11px] font-medium text-[#8A7F73]">
                      {course.credits} credits
                    </span>
                  </div>
                  <div className="mt-2 font-display text-[18px] leading-snug text-[#2B2622]">
                    {course.name}
                  </div>
                  <div className="mt-0.5 text-[12px] text-[#7E7368]">{course.instructor}</div>

                  {totalMods > 0 && (
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-[11px] text-[#7E7368] tabular-nums">
                        <span>
                          {doneMods}/{totalMods} units covered
                        </span>
                        <span className="font-mono font-semibold text-[#2B2622]">{pct}%</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#EFE8DC]">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${tone.bar}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Syllabus Reader */}
          <div className="lg:col-span-8">
            {activeCourse ? (
              <section className="rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-6 shadow-[0_1px_3px_rgba(43,38,34,0.03)]">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EFE8DC] pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold ${TONE_STYLES[activeCourse.tone].badge}`}
                      >
                        {activeCourse.code}
                      </span>
                      <span className="text-[12px] text-[#8A7F73]">{activeCourse.term}</span>
                    </div>
                    <h2 className="mt-2 font-display text-2xl sm:text-3xl font-normal text-[#2B2622]">
                      {activeCourse.name}
                    </h2>
                    <p className="mt-1 text-[13px] text-[#7E7368]">
                      {activeCourse.instructor} · {activeCourse.credits} Credits
                    </p>
                  </div>
                </div>

                {/* Summary */}
                <div className="mt-4">
                  <h3 className="text-[11.5px] font-semibold tracking-wider text-[#8A7F73] uppercase">
                    Course Overview
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-[#4A423A] whitespace-pre-line">
                    {activeCourse.rawSyllabusText || activeCourse.syllabusSummary}
                  </p>
                </div>

                {/* Grading Policy */}
                {activeCourse.gradingPolicy.length > 0 && (
                  <div className="mt-6">
                    <h3 className="text-[11.5px] font-semibold tracking-wider text-[#8A7F73] uppercase">
                      Grading Breakdown
                    </h3>
                    <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {activeCourse.gradingPolicy.map((g) => (
                        <div
                          key={g.label}
                          className="rounded-xl border border-[#EFE8DC] bg-[#FAF7F2] px-3.5 py-2.5"
                        >
                          <div className="font-mono text-lg font-semibold text-[#2B2622] tabular-nums">
                            {g.weight}
                          </div>
                          <div className="text-[11.5px] text-[#6B6157]">{g.label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Syllabus Modules */}
                {activeCourse.modules.length > 0 && (
                  <div className="mt-6">
                    <h3 className="text-[11.5px] font-semibold tracking-wider text-[#8A7F73] uppercase">
                      Syllabus Units (Click to Track Progress)
                    </h3>
                    <div className="mt-3 space-y-2.5">
                      {activeCourse.modules.map((mod) => (
                        <div
                          key={mod.id}
                          className={`rounded-xl border p-4 transition-colors ${
                            mod.completed
                              ? 'border-[#C8DDD0] bg-[#F2F7F4]'
                              : 'border-[#EFE8DC] bg-[#FAF7F2]/70'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <button
                              onClick={() => onToggleModule(activeCourse.id, mod.id)}
                              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors cursor-pointer ${
                                mod.completed
                                  ? 'border-[#4D745C] bg-[#4D745C] text-white'
                                  : 'border-[#CBBFAD] bg-[#FFFDF9] hover:border-[#C25E40]'
                              }`}
                              aria-label={mod.completed ? 'Mark unit incomplete' : 'Mark unit complete'}
                            >
                              {mod.completed && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                            </button>
                            <div className="min-w-0 flex-1">
                              <div
                                className={`text-[14px] font-semibold ${
                                  mod.completed ? 'text-[#2F593F]' : 'text-[#2B2622]'
                                }`}
                              >
                                {mod.title}
                              </div>
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {mod.topics.map((topic) => (
                                  <span
                                    key={topic}
                                    className="rounded-lg border border-[#E5DDD0] bg-[#FFFDF9] px-2.5 py-1 text-[11.5px] text-[#5C534A]"
                                  >
                                    {topic}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            ) : null}
          </div>
        </div>
      )}

      {/* Connect Live Canvas Modal */}
      {connectOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B2622]/35 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-lg rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-6 shadow-xl animate-fade-up">
            <div className="flex items-center justify-between border-b border-[#EFE8DC] pb-4">
              <div>
                <h3 className="font-display text-2xl font-medium text-[#2B2622]">
                  Connect Canvas LMS
                </h3>
                <p className="text-[12.5px] text-[#7E7368]">
                  Uses the official Canvas REST API through your local dev proxy.
                </p>
              </div>
              <button
                onClick={() => setConnectOpen(false)}
                className="rounded-lg p-1.5 text-[#7E7368] hover:bg-[#F3EDE3] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleLiveConnect} className="mt-4 space-y-4">
              <div>
                <label className="block text-[12px] font-semibold text-[#5C534A]">
                  Canvas Domain URL
                </label>
                <input
                  type="url"
                  required
                  value={canvasUrl}
                  onChange={(e) => setCanvasUrl(e.target.value)}
                  placeholder="https://yourcollege.instructure.com"
                  className="mt-1.5 w-full rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] px-3.5 py-2.5 text-[13.5px] text-[#2B2622] outline-none focus:border-[#C25E40]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#5C534A]">
                  Personal Access Token
                </label>
                <input
                  type="password"
                  required
                  value={accessToken}
                  onChange={(e) => setAccessToken(e.target.value)}
                  placeholder="Paste your Canvas API token"
                  className="mt-1.5 w-full rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] px-3.5 py-2.5 font-mono text-[13px] text-[#2B2622] outline-none focus:border-[#C25E40]"
                />
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#7E7368]">
                  Generate one in Canvas → <span className="font-medium text-[#4A423A]">Account → Settings → Approved Integrations → + New Access Token</span>.
                </p>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl border border-[#E5DDD0] bg-[#FAF7F2] p-3 text-[11.5px] text-[#6B6157]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#4D745C]" />
                <span>
                  Read-only access to courses &amp; assignments only. Your token stays in memory for this session and is never saved to disk.
                </span>
              </div>

              {syncError && (
                <div className="flex items-start gap-2 rounded-xl border border-[#EAC5BF] bg-[#FBE9E7] px-3.5 py-2.5 text-[12px] text-[#9B3630]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{syncError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConnectOpen(false)}
                  className="rounded-xl border border-[#DFD6C7] px-4 py-2 text-[13px] font-medium text-[#5C534A] hover:bg-[#F3EDE3] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSyncing}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2B2622] px-5 py-2 text-[13px] font-semibold text-[#FAF7F2] hover:bg-[#3F3832] cursor-pointer disabled:opacity-60"
                >
                  {isSyncing && <Loader2 className="h-4 w-4 animate-spin" />}
                  {isSyncing ? 'Syncing…' : 'Connect & Sync'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
