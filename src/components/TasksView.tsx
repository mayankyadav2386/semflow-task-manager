import { useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Flame,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  ExtraActivity,
  Priority,
  Subject,
  TaskItem,
  TaskKind,
} from '../types';
import { TONE_STYLES } from '../utils/attendance';

interface TasksViewProps {
  subjects: Subject[];
  activities: ExtraActivity[];
  tasks: TaskItem[];
  onToggleTask: (id: string) => void;
  onAddTask: (task: Omit<TaskItem, 'id' | 'completed'>) => void;
  onDeleteTask: (id: string) => void;
  onAddActivity: (name: string) => void;
  onDeleteActivity: (id: string) => void;
}

export function TasksView({
  subjects,
  activities,
  tasks,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  onAddActivity,
  onDeleteActivity,
}: TasksViewProps) {
  const [kindFilter, setKindFilter] = useState<'all' | TaskKind>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | Priority>('all');
  const [search, setSearch] = useState('');
  const [showCompleted, setShowCompleted] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [newActivityName, setNewActivityName] = useState('');

  // Add Task form state
  const [title, setTitle] = useState('');
  const [kind, setKind] = useState<TaskKind>('academic');
  const [categoryId, setCategoryId] = useState(subjects[0]?.id ?? 'os');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueBucket, setDueBucket] = useState<'today' | 'upcoming' | 'later'>('today');
  const [estimateMins, setEstimateMins] = useState(40);
  const [notes, setNotes] = useState('');

  const handleKindChange = (nextKind: TaskKind) => {
    setKind(nextKind);
    setCategoryId(
      nextKind === 'academic'
        ? subjects[0]?.id ?? 'os'
        : activities[0]?.id ?? 'coding-club'
    );
  };

  const getCategoryMeta = (task: TaskItem) => {
    if (task.kind === 'academic') {
      const s = subjects.find((item) => item.id === task.categoryId);
      return s
        ? { label: s.shortName, full: s.name, tone: s.tone }
        : { label: 'Subject', full: 'Subject', tone: 'slate' as const };
    }
    const a = activities.find((item) => item.id === task.categoryId);
    return a
      ? { label: a.shortName, full: a.name, tone: a.tone }
      : { label: 'Extra', full: 'Extra Activity', tone: 'amber' as const };
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => {
      if (kindFilter !== 'all' && t.kind !== kindFilter) return false;
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
      if (!showCompleted && t.completed) return false;
      if (q) {
        const meta = getCategoryMeta(t);
        const hay = `${t.title} ${t.notes ?? ''} ${meta.label} ${meta.full}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tasks, kindFilter, priorityFilter, showCompleted, search, subjects, activities]);

  const sections: { key: 'today' | 'upcoming' | 'later'; title: string; subtitle: string }[] = [
    { key: 'today', title: 'Today', subtitle: 'Focus tasks on your desk today' },
    { key: 'upcoming', title: 'Upcoming', subtitle: 'Due over the next few days' },
    { key: 'later', title: 'Later / Backlog', subtitle: 'Low-pressure goals & creative practice' },
  ];

  const academicPending = tasks.filter((t) => t.kind === 'academic' && !t.completed).length;
  const extraPending = tasks.filter((t) => t.kind === 'extra' && !t.completed).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    const dueLabelMap = {
      today: 'Today · Evening',
      upcoming: 'This week',
      later: 'Next week',
    };
    onAddTask({
      title: trimmed,
      kind,
      categoryId,
      priority,
      dueBucket,
      dueLabel: dueLabelMap[dueBucket],
      estimateMins: Math.max(10, Number(estimateMins) || 30),
      notes: notes.trim() || undefined,
    });
    setTitle('');
    setNotes('');
    setEstimateMins(40);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl sm:text-[36px] font-normal tracking-tight text-[#2B2622]">
            Tasks &amp; Extra Activities
          </h1>
          <p className="mt-1 text-[14px] text-[#6B6157]">
            Keep 4th semester assignments, lab reports, clubs, and personal habits in one calm list.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#C25E40] px-4 py-2.5 text-[13.5px] font-semibold text-[#FFFDF9] shadow-sm transition-colors hover:bg-[#AD4F33] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          New task
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-3.5 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-[#E5DDD0] bg-[#F4EFE7] p-0.5 text-[12.5px]">
            <button
              onClick={() => setKindFilter('all')}
              className={`rounded-lg px-3 py-1.5 font-medium transition-all cursor-pointer ${
                kindFilter === 'all'
                  ? 'bg-[#FFFDF9] text-[#2B2622] shadow-sm'
                  : 'text-[#6B6157] hover:text-[#2B2622]'
              }`}
            >
              All ({tasks.filter((t) => !t.completed).length})
            </button>
            <button
              onClick={() => setKindFilter('academic')}
              className={`rounded-lg px-3 py-1.5 font-medium transition-all cursor-pointer ${
                kindFilter === 'academic'
                  ? 'bg-[#FFFDF9] text-[#2B2622] shadow-sm'
                  : 'text-[#6B6157] hover:text-[#2B2622]'
              }`}
            >
              4th Sem ({academicPending})
            </button>
            <button
              onClick={() => setKindFilter('extra')}
              className={`rounded-lg px-3 py-1.5 font-medium transition-all cursor-pointer ${
                kindFilter === 'extra'
                  ? 'bg-[#FFFDF9] text-[#2B2622] shadow-sm'
                  : 'text-[#6B6157] hover:text-[#2B2622]'
              }`}
            >
              Extra ({extraPending})
            </button>
          </div>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as 'all' | Priority)}
            className="rounded-xl border border-[#E5DDD0] bg-[#FAF7F2] px-3 py-1.5 text-[12.5px] font-medium text-[#5C534A] outline-none cursor-pointer"
          >
            <option value="all">All priorities</option>
            <option value="high">High priority</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <button
            onClick={() => setShowCompleted((v) => !v)}
            className={`rounded-xl border px-3 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer ${
              showCompleted
                ? 'border-[#E5DDD0] bg-[#FAF7F2] text-[#5C534A]'
                : 'border-[#EACBC0] bg-[#F7E8E2] text-[#A2492F]'
            }`}
          >
            {showCompleted ? 'Showing completed' : 'Hiding completed'}
          </button>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#E5DDD0] bg-[#FAF7F2] px-3 py-1.5 md:w-64 focus-within:border-[#C25E40]">
          <Search className="h-4 w-4 text-[#9A8F83]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks or subjects..."
            className="w-full bg-transparent text-[13px] text-[#2B2622] placeholder-[#A4998D] outline-none"
          />
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Task Buckets */}
        <div className="space-y-4 xl:col-span-8">
          {sections.map((section) => {
            const items = filtered.filter((t) => t.dueBucket === section.key);
            if (items.length === 0 && search.trim()) return null;

            return (
              <section
                key={section.key}
                className="rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] overflow-hidden shadow-[0_1px_2px_rgba(43,38,34,0.03)]"
              >
                <div className="flex items-center justify-between border-b border-[#EFE8DC] px-5 py-3.5 bg-[#FAF7F2]/60">
                  <div>
                    <h2 className="font-display text-lg font-medium text-[#2B2622]">
                      {section.title}
                    </h2>
                    <p className="text-[11.5px] text-[#8A7F73]">{section.subtitle}</p>
                  </div>
                  <span className="rounded-full bg-[#EDE6DA] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#5C534A] tabular-nums">
                    {items.length}
                  </span>
                </div>

                {items.length === 0 ? (
                  <div className="px-5 py-6 text-[13px] text-[#9A8F83]">
                    Nothing here right now.
                  </div>
                ) : (
                  <div className="divide-y divide-[#F3EDE3]">
                    {items.map((task) => {
                      const meta = getCategoryMeta(task);
                      const tone = TONE_STYLES[meta.tone];
                      return (
                        <div
                          key={task.id}
                          className="group flex items-start gap-3.5 px-5 py-3.5 transition-colors hover:bg-[#FAF6EF]"
                        >
                          <button
                            onClick={() => onToggleTask(task.id)}
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all cursor-pointer ${
                              task.completed
                                ? 'border-[#4D745C] bg-[#4D745C] text-white'
                                : 'border-[#CBBFAD] bg-[#FFFDF9] hover:border-[#C25E40]'
                            }`}
                          >
                            {task.completed && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                          </button>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <span
                                className={`text-[14px] font-medium ${
                                  task.completed
                                    ? 'text-[#9A8F83] line-through decoration-[#C9BEB0]'
                                    : 'text-[#2B2622]'
                                }`}
                              >
                                {task.title}
                              </span>
                              <button
                                onClick={() => onDeleteTask(task.id)}
                                className="opacity-0 group-hover:opacity-100 rounded-lg p-1 text-[#9A8F83] hover:bg-[#FBE9E7] hover:text-[#B5463F] transition-all cursor-pointer"
                                aria-label="Delete task"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            {task.notes && (
                              <p className="mt-0.5 text-[12.5px] text-[#7E7368]">{task.notes}</p>
                            )}
                            <div className="mt-2 flex flex-wrap items-center gap-2 text-[11.5px]">
                              <span className={`rounded-md px-2 py-0.5 font-medium ${tone.badge}`}>
                                {meta.label}
                              </span>
                              <span className="rounded-md bg-[#F2ECE2] px-2 py-0.5 text-[#6B6157]">
                                {task.kind === 'academic' ? '4th Sem' : 'Extra'}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[#8A7F73]">
                                <Clock className="h-3 w-3" />
                                {task.estimateMins}m
                              </span>
                              <span className="text-[#8A7F73]">{task.dueLabel}</span>
                              {task.priority === 'high' && !task.completed && (
                                <span className="rounded-md bg-[#FBE9E7] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#B5463F]">
                                  High priority
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {/* Right Column: Extra Activities & Subjects overview */}
        <div className="space-y-4 xl:col-span-4">
          <section className="rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-5 shadow-[0_1px_2px_rgba(43,38,34,0.03)]">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-medium text-[#2B2622]">
                Extra Activities
              </h2>
              <span className="text-[11.5px] font-medium text-[#8A7F73]">Weekly balance</span>
            </div>
            <p className="mt-1 text-[12.5px] text-[#7E7368]">
              Keep non-academic habits steady alongside exam prep.
            </p>

            <div className="mt-4 space-y-3">
              {activities.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#D6CBB9] bg-[#FAF7F2] px-4 py-5 text-center text-[12.5px] text-[#8A7F73]">
                  No activities yet. Add a club, sport, or hobby below.
                </div>
              ) : (
                activities.map((act) => {
                  const tone = TONE_STYLES[act.tone];
                  const actTasks = tasks.filter(
                    (t) => t.kind === 'extra' && t.categoryId === act.id
                  );
                  const done = actTasks.filter((t) => t.completed).length;
                  return (
                    <div
                      key={act.id}
                      className="group rounded-xl border border-[#EFE8DC] bg-[#FAF7F2]/70 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${tone.dot}`} />
                          <span className="truncate text-[13.5px] font-semibold text-[#2B2622]">
                            {act.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF0DC] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[#8F5F14]">
                            <Flame className="h-3 w-3" />
                            {act.streakDays}d
                          </span>
                          <button
                            onClick={() => onDeleteActivity(act.id)}
                            className="opacity-0 group-hover:opacity-100 rounded-md p-1 text-[#9A8F83] hover:bg-[#FBE9E7] hover:text-[#B5463F] transition-all cursor-pointer"
                            title="Remove activity"
                            aria-label="Remove activity"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[11.5px] text-[#7E7368]">
                        <span>Goal: {act.weeklyGoalHours}h / week</span>
                        <span>
                          {done}/{actTasks.length} tasks done
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const trimmed = newActivityName.trim();
                if (!trimmed) return;
                onAddActivity(trimmed);
                setNewActivityName('');
              }}
              className="mt-3 flex items-center gap-2"
            >
              <input
                type="text"
                value={newActivityName}
                onChange={(e) => setNewActivityName(e.target.value)}
                placeholder="Add activity or club..."
                className="min-w-0 flex-1 rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] px-3 py-1.5 text-[12.5px] text-[#2B2622] placeholder-[#A4998D] outline-none focus:border-[#C25E40]"
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-[#2B2622] px-3 py-1.5 text-[12px] font-semibold text-[#FAF7F2] hover:bg-[#3F3832] cursor-pointer"
              >
                Add
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-5 shadow-[0_1px_2px_rgba(43,38,34,0.03)]">
            <h2 className="font-display text-lg font-medium text-[#2B2622]">
              Subjects
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {subjects.length === 0 ? (
                <p className="text-[12.5px] text-[#8A7F73]">
                  No subjects added yet. Add them in Attendance.
                </p>
              ) : (
                subjects.map((sub) => {
                  const pending = tasks.filter(
                    (t) => t.kind === 'academic' && t.categoryId === sub.id && !t.completed
                  ).length;
                  return (
                    <div
                      key={sub.id}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[12px] font-medium ${TONE_STYLES[sub.tone].badge}`}
                    >
                      <span>{sub.shortName}</span>
                      {pending > 0 && (
                        <span className="rounded-full bg-white/70 px-1.5 text-[10.5px] font-semibold tabular-nums">
                          {pending}
                        </span>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Add Task Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B2622]/35 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-lg rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-6 shadow-xl animate-fade-up">
            <div className="flex items-center justify-between pb-4 border-b border-[#EFE8DC]">
              <h3 className="font-display text-2xl font-medium text-[#2B2622]">
                Add a new task
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-[#7E7368] hover:bg-[#F3EDE3] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-[12px] font-semibold text-[#5C534A]">
                  Task title
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Finish CN Wireshark lab notes"
                  className="mt-1.5 w-full rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] px-3.5 py-2.5 text-[14px] text-[#2B2622] outline-none focus:border-[#C25E40] focus:ring-2 focus:ring-[#C25E40]/15"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#5C534A]">Type</label>
                  <div className="mt-1.5 grid grid-cols-2 rounded-xl border border-[#DFD6C7] bg-[#F4EFE7] p-0.5 text-[12.5px]">
                    <button
                      type="button"
                      onClick={() => handleKindChange('academic')}
                      className={`rounded-lg py-1.5 font-medium cursor-pointer ${
                        kind === 'academic' ? 'bg-[#FFFDF9] text-[#2B2622] shadow-sm' : 'text-[#6B6157]'
                      }`}
                    >
                      4th Sem
                    </button>
                    <button
                      type="button"
                      onClick={() => handleKindChange('extra')}
                      className={`rounded-lg py-1.5 font-medium cursor-pointer ${
                        kind === 'extra' ? 'bg-[#FFFDF9] text-[#2B2622] shadow-sm' : 'text-[#6B6157]'
                      }`}
                    >
                      Extra
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#5C534A]">
                    {kind === 'academic' ? 'Subject' : 'Activity'}
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] px-3 py-2 text-[13px] text-[#2B2622] outline-none cursor-pointer"
                  >
                    {kind === 'academic'
                      ? subjects.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.shortName} — {s.name}
                          </option>
                        ))
                      : activities.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name}
                          </option>
                        ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#5C534A]">When</label>
                  <select
                    value={dueBucket}
                    onChange={(e) => setDueBucket(e.target.value as 'today' | 'upcoming' | 'later')}
                    className="mt-1.5 w-full rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] px-3 py-2 text-[13px] text-[#2B2622] outline-none cursor-pointer"
                  >
                    <option value="today">Today</option>
                    <option value="upcoming">Upcoming</option>
                    <option value="later">Later</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#5C534A]">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as Priority)}
                    className="mt-1.5 w-full rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] px-3 py-2 text-[13px] text-[#2B2622] outline-none cursor-pointer"
                  >
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#5C534A]">
                    Estimate (min)
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={240}
                    step={5}
                    value={estimateMins}
                    onChange={(e) => setEstimateMins(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] px-3 py-2 text-[13px] text-[#2B2622] outline-none tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#5C534A]">
                  Notes <span className="font-normal text-[#9A8F83]">(optional)</span>
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any chapters, links, or checklist reminders..."
                  className="mt-1.5 w-full rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] px-3.5 py-2 text-[13px] text-[#2B2622] outline-none focus:border-[#C25E40]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[#DFD6C7] px-4 py-2 text-[13px] font-medium text-[#5C534A] hover:bg-[#F3EDE3] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#C25E40] px-5 py-2 text-[13px] font-semibold text-[#FFFDF9] hover:bg-[#AD4F33] cursor-pointer"
                >
                  Add to list
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
