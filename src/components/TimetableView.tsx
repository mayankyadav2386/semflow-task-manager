import { useState } from 'react';
import { Clock, MapPin, Plus, Trash2, X } from 'lucide-react';
import { AccentTone, DayOfWeek, SlotType, TimetableSlot } from '../types';
import { DAYS_OF_WEEK, FULL_DAY_NAMES } from '../data/mockData';
import { TONE_STYLES, formatDuration, formatHour } from '../utils/attendance';

interface TimetableViewProps {
  todayDay: DayOfWeek;
  timetable: TimetableSlot[];
  onAddSlot: (slot: Omit<TimetableSlot, 'id'>) => void;
  onDeleteSlot: (id: string) => void;
}

const START_HOUR = 8;
const END_HOUR = 21;
const HOUR_HEIGHT = 60; // px per hour

export function TimetableView({
  todayDay,
  timetable,
  onAddSlot,
  onDeleteSlot,
}: TimetableViewProps) {
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(todayDay);
  const [typeFilter, setTypeFilter] = useState<'all' | SlotType>('all');
  const [activeSlot, setActiveSlot] = useState<TimetableSlot | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Form state
  const [day, setDay] = useState<DayOfWeek>(todayDay);
  const [startHour, setStartHour] = useState(16);
  const [durationHours, setDurationHours] = useState(1);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [location, setLocation] = useState('Library');
  const [slotType, setSlotType] = useState<SlotType>('focus');
  const [tone, setTone] = useState<AccentTone>('terracotta');

  const hours = Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, i) => START_HOUR + i);

  const visibleSlots = timetable.filter((slot) =>
    typeFilter === 'all' ? true : slot.type === typeFilter
  );

  const dayListSlots = visibleSlots
    .filter((s) => s.day === selectedDay)
    .sort((a, b) => a.startHour - b.startHour);

  const totalWeeklyHours = timetable.reduce((sum, s) => sum + s.durationHours, 0);
  const academicHours = timetable
    .filter((s) => s.type === 'lecture' || s.type === 'lab')
    .reduce((sum, s) => sum + s.durationHours, 0);
  const extraHours = timetable
    .filter((s) => s.type === 'extra')
    .reduce((sum, s) => sum + s.durationHours, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onAddSlot({
      day,
      startHour: Number(startHour),
      durationHours: Number(durationHours),
      title: trimmed,
      subtitle: subtitle.trim() || 'Scheduled session',
      location: location.trim() || 'Campus',
      type: slotType,
      tone,
    });
    setTitle('');
    setSubtitle('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl sm:text-[36px] font-normal tracking-tight text-[#2B2622]">
            Weekly Timetable
          </h1>
          <p className="mt-1 text-[14px] text-[#6B6157]">
            {totalWeeklyHours} hrs planned · {academicHours} hrs lectures &amp; labs · {extraHours} hrs extra activities.
          </p>
        </div>

        <button
          onClick={() => {
            setDay(selectedDay);
            setModalOpen(true);
          }}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#2B2622] px-4 py-2.5 text-[13.5px] font-medium text-[#FAF7F2] shadow-sm transition-colors hover:bg-[#3F3832] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add time block
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: 'Everything' },
              { id: 'lecture', label: 'Lectures' },
              { id: 'lab', label: 'Labs' },
              { id: 'focus', label: 'Focus blocks' },
              { id: 'extra', label: 'Extra activities' },
            ] as const
          ).map((chip) => (
            <button
              key={chip.id}
              onClick={() => setTypeFilter(chip.id)}
              className={`rounded-xl px-3 py-1.5 text-[12.5px] font-medium transition-all cursor-pointer ${
                typeFilter === chip.id
                  ? 'bg-[#2B2622] text-[#FAF7F2]'
                  : 'bg-[#F4EFE7] text-[#6B6157] hover:bg-[#EAE2D6] hover:text-[#2B2622]'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 px-2 text-[11.5px] text-[#7E7368]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#4A6A85]" /> OS / DM
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#C25E40]" /> DBMS / Club
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#4D745C]" /> DAA / Gym
          </span>
        </div>
      </div>

      {/* Day Switcher (visible on mobile & tablet) */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 lg:hidden">
        {DAYS_OF_WEEK.map((d) => (
          <button
            key={d}
            onClick={() => setSelectedDay(d)}
            className={`shrink-0 rounded-xl border px-3.5 py-2 text-[13px] font-semibold transition-colors cursor-pointer ${
              selectedDay === d
                ? 'border-[#C25E40] bg-[#F7E8E2] text-[#A2492F]'
                : 'border-[#E5DDD0] bg-[#FFFDF9] text-[#5C534A]'
            }`}
          >
            {d}
            {d === todayDay && <span className="ml-1.5 h-1.5 w-1.5 inline-block rounded-full bg-[#C25E40]" />}
          </button>
        ))}
      </div>

      {/* Mobile Day List View */}
      <div className="space-y-3 lg:hidden">
        <div className="font-display text-xl text-[#2B2622]">
          {FULL_DAY_NAMES[selectedDay]}
          {selectedDay === todayDay && (
            <span className="ml-2 rounded-full bg-[#F7E8E2] px-2.5 py-0.5 font-sans text-[11px] font-semibold text-[#A2492F]">
              Today
            </span>
          )}
        </div>
        {dayListSlots.length === 0 ? (
          <div className="rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-6 text-center text-sm text-[#8A7F73]">
            No sessions scheduled for {FULL_DAY_NAMES[selectedDay]}.
          </div>
        ) : (
          dayListSlots.map((slot) => {
            const t = TONE_STYLES[slot.tone];
            return (
              <div
                key={slot.id}
                onClick={() => setActiveSlot(slot)}
                className="flex items-start gap-3 rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-4 shadow-[0_1px_2px_rgba(43,38,34,0.03)]"
              >
                <div className="w-[70px] shrink-0 text-right">
                  <div className="font-mono text-xs font-semibold text-[#2B2622]">
                    {formatHour(slot.startHour)}
                  </div>
                  <div className="text-[11px] text-[#8A7F73]">
                    {formatDuration(Math.round(slot.durationHours * 60))}
                  </div>
                </div>
                <div className={`w-1 self-stretch rounded-full ${t.bar}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-semibold text-[#2B2622]">{slot.title}</div>
                    <span className={`rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase ${t.badge}`}>
                      {slot.type}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[12.5px] text-[#6B6157]">{slot.subtitle}</div>
                  <div className="mt-1 inline-flex items-center gap-1 text-[11.5px] text-[#8A7F73]">
                    <MapPin className="h-3 w-3" /> {slot.location}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Weekly Grid */}
      <div className="hidden lg:block rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] overflow-hidden shadow-[0_1px_3px_rgba(43,38,34,0.04)]">
        {/* Column Headers */}
        <div className="grid grid-cols-[68px_repeat(6,minmax(0,1fr))] border-b border-[#E5DDD0] bg-[#F6F1E9]">
          <div className="border-r border-[#E5DDD0] p-3 text-center text-[10.5px] font-semibold tracking-wider text-[#8A7F73] uppercase">
            Time
          </div>
          {DAYS_OF_WEEK.map((d) => {
            const isToday = d === todayDay;
            return (
              <div
                key={d}
                className={`border-r last:border-r-0 border-[#E5DDD0] px-3 py-3 text-center ${
                  isToday ? 'bg-[#F7E8E2]/70' : ''
                }`}
              >
                <div
                  className={`text-[12.5px] font-semibold ${
                    isToday ? 'text-[#A2492F]' : 'text-[#3F3832]'
                  }`}
                >
                  {FULL_DAY_NAMES[d]}
                </div>
                <div className="mt-0.5 text-[10.5px] text-[#8A7F73]">
                  {isToday ? 'Today · Active' : `${timetable.filter((s) => s.day === d).length} slots`}
                </div>
              </div>
            );
          })}
        </div>

        {/* Time Grid */}
        <div className="overflow-x-auto">
          <div
            className="relative grid grid-cols-[68px_repeat(6,minmax(0,1fr))]"
            style={{ height: `${(END_HOUR - START_HOUR + 1) * HOUR_HEIGHT}px` }}
          >
            {/* Hour axis */}
            <div className="relative border-r border-[#E5DDD0] bg-[#FAF7F2]">
              {hours.map((h) => (
                <div
                  key={h}
                  className="absolute left-0 right-0 pr-2 text-right font-mono text-[10.5px] text-[#8A7F73] tabular-nums"
                  style={{ top: `${(h - START_HOUR) * HOUR_HEIGHT + 4}px` }}
                >
                  {h === 12 ? '12 PM' : h > 12 ? `${h - 12} PM` : `${h} AM`}
                </div>
              ))}
            </div>

            {/* Day columns */}
            {DAYS_OF_WEEK.map((d) => {
              const isToday = d === todayDay;
              const colSlots = visibleSlots.filter((s) => s.day === d);
              return (
                <div
                  key={d}
                  className={`relative border-r last:border-r-0 border-[#EDE6DA] ${
                    isToday ? 'bg-[#FCF4F0]/45' : ''
                  }`}
                >
                  {/* Hour guide lines */}
                  {hours.map((h) => (
                    <div
                      key={h}
                      className="absolute left-0 right-0 border-t border-[#F0EAE0]"
                      style={{ top: `${(h - START_HOUR) * HOUR_HEIGHT}px` }}
                    />
                  ))}

                  {/* Slot cards */}
                  {colSlots.map((slot) => {
                    const top = (slot.startHour - START_HOUR) * HOUR_HEIGHT + 2;
                    const height = Math.max(40, slot.durationHours * HOUR_HEIGHT - 4);
                    const t = TONE_STYLES[slot.tone];
                    return (
                      <button
                        key={slot.id}
                        onClick={() => setActiveSlot(slot)}
                        className={`group absolute left-1.5 right-1.5 flex flex-col justify-between overflow-hidden rounded-xl border p-2 text-left transition-all hover:z-10 hover:shadow-md cursor-pointer ${t.bgSoft} ${t.border}`}
                        style={{ top: `${top}px`, height: `${height}px` }}
                      >
                        <div className="min-w-0">
                          <div className={`truncate text-[11.5px] font-semibold leading-tight ${t.text}`}>
                            {slot.title}
                          </div>
                          {height >= 54 && (
                            <div className="mt-0.5 truncate text-[10px] text-[#5C534A]/85">
                              {slot.subtitle}
                            </div>
                          )}
                        </div>
                        {height >= 66 && (
                          <div className="flex items-center justify-between gap-1 text-[9.5px] font-medium text-[#6B6157]">
                            <span className="truncate">{slot.location}</span>
                            <span className="uppercase opacity-75">{slot.type}</span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Selected Slot Detail Modal */}
      {activeSlot && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B2622]/30 p-4 backdrop-blur-[2px]"
          onClick={() => setActiveSlot(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-5 shadow-xl animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span
                  className={`inline-block rounded-md px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide ${TONE_STYLES[activeSlot.tone].badge}`}
                >
                  {activeSlot.type}
                </span>
                <h3 className="mt-2 font-display text-2xl text-[#2B2622]">
                  {activeSlot.title}
                </h3>
                <p className="mt-0.5 text-[13px] text-[#6B6157]">{activeSlot.subtitle}</p>
              </div>
              <button
                onClick={() => setActiveSlot(null)}
                className="rounded-lg p-1 text-[#7E7368] hover:bg-[#F3EDE3] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2 rounded-xl border border-[#EFE8DC] bg-[#FAF7F2] p-3.5 text-[13px] text-[#5C534A]">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#8A7F73]" />
                <span>
                  {FULL_DAY_NAMES[activeSlot.day]} · {formatHour(activeSlot.startHour)} –{' '}
                  {formatHour(activeSlot.startHour + activeSlot.durationHours)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#8A7F73]" />
                <span>{activeSlot.location}</span>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <button
                onClick={() => {
                  onDeleteSlot(activeSlot.id);
                  setActiveSlot(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-[12.5px] font-semibold text-[#B5463F] hover:bg-[#FBE9E7] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove slot
              </button>
              <button
                onClick={() => setActiveSlot(null)}
                className="rounded-xl bg-[#2B2622] px-4 py-2 text-[12.5px] font-medium text-[#FAF7F2] hover:bg-[#3F3832] cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Slot Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B2622]/35 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-6 shadow-xl animate-fade-up">
            <div className="flex items-center justify-between pb-4 border-b border-[#EFE8DC]">
              <h3 className="font-display text-2xl text-[#2B2622]">Add time block</h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-[#7E7368] hover:bg-[#F3EDE3] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-[12px] font-semibold text-[#5C534A]">Title</label>
                <input
                  required
                  type="text"
                  autoFocus
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Robotics Club Meeting"
                  className="mt-1.5 w-full rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] px-3.5 py-2.5 text-[14px] text-[#2B2622] outline-none focus:border-[#C25E40]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#5C534A]">Day</label>
                  <select
                    value={day}
                    onChange={(e) => setDay(e.target.value as DayOfWeek)}
                    className="mt-1.5 w-full rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] px-3 py-2 text-[13px] cursor-pointer"
                  >
                    {DAYS_OF_WEEK.map((d) => (
                      <option key={d} value={d}>
                        {FULL_DAY_NAMES[d]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#5C534A]">Category</label>
                  <select
                    value={slotType}
                    onChange={(e) => setSlotType(e.target.value as SlotType)}
                    className="mt-1.5 w-full rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] px-3 py-2 text-[13px] cursor-pointer"
                  >
                    <option value="lecture">Lecture</option>
                    <option value="lab">Lab</option>
                    <option value="focus">Focus block</option>
                    <option value="extra">Extra activity</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#5C534A]">
                    Start time
                  </label>
                  <select
                    value={startHour}
                    onChange={(e) => setStartHour(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] px-3 py-2 text-[13px] cursor-pointer"
                  >
                    {Array.from({ length: 13 }, (_, i) => 8 + i).map((h) => (
                      <option key={h} value={h}>
                        {formatHour(h)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#5C534A]">
                    Duration
                  </label>
                  <select
                    value={durationHours}
                    onChange={(e) => setDurationHours(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] px-3 py-2 text-[13px] cursor-pointer"
                  >
                    <option value={1}>1 hour</option>
                    <option value={1.5}>1.5 hours</option>
                    <option value={2}>2 hours</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#5C534A]">Note</label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="Topic or agenda"
                    className="mt-1.5 w-full rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] px-3 py-2 text-[13px] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#5C534A]">Room / Place</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] px-3 py-2 text-[13px] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#5C534A]">Color tag</label>
                <div className="mt-2 flex items-center gap-2">
                  {(['terracotta', 'sage', 'amber', 'slate', 'plum'] as AccentTone[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTone(t)}
                      className={`h-7 w-7 rounded-full border-2 transition-transform cursor-pointer ${TONE_STYLES[t].dot} ${
                        tone === t ? 'scale-110 border-[#2B2622]' : 'border-transparent opacity-75'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[#DFD6C7] px-4 py-2 text-[13px] font-medium text-[#5C534A] hover:bg-[#F3EDE3] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#2B2622] px-5 py-2 text-[13px] font-semibold text-[#FAF7F2] hover:bg-[#3F3832] cursor-pointer"
                >
                  Save slot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
