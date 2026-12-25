import { AccentTone, Subject } from '../types';

export interface ToneClasses {
  dot: string;
  bgSoft: string;
  text: string;
  border: string;
  bar: string;
  badge: string;
  ringHex: string;
  softHex: string;
  hex: string;
}

export const TONE_STYLES: Record<AccentTone, ToneClasses> = {
  terracotta: {
    dot: 'bg-[#C25E40]',
    bgSoft: 'bg-[#F7E8E2]',
    text: 'text-[#A2492F]',
    border: 'border-[#EACBC0]',
    bar: 'bg-[#C25E40]',
    badge: 'bg-[#F7E8E2] text-[#A2492F] border border-[#EACBC0]',
    ringHex: '#C25E40',
    softHex: '#F7E8E2',
    hex: '#C25E40',
  },
  sage: {
    dot: 'bg-[#4D745C]',
    bgSoft: 'bg-[#E5EFE8]',
    text: 'text-[#395B46]',
    border: 'border-[#C8DDD0]',
    bar: 'bg-[#4D745C]',
    badge: 'bg-[#E5EFE8] text-[#395B46] border border-[#C8DDD0]',
    ringHex: '#4D745C',
    softHex: '#E5EFE8',
    hex: '#4D745C',
  },
  amber: {
    dot: 'bg-[#BA8028]',
    bgSoft: 'bg-[#FAF0DC]',
    text: 'text-[#8F5F14]',
    border: 'border-[#EAD3A6]',
    bar: 'bg-[#BA8028]',
    badge: 'bg-[#FAF0DC] text-[#8F5F14] border border-[#EAD3A6]',
    ringHex: '#BA8028',
    softHex: '#FAF0DC',
    hex: '#BA8028',
  },
  slate: {
    dot: 'bg-[#4A6A85]',
    bgSoft: 'bg-[#E6EDF3]',
    text: 'text-[#38536A]',
    border: 'border-[#C9D8E5]',
    bar: 'bg-[#4A6A85]',
    badge: 'bg-[#E6EDF3] text-[#38536A] border border-[#C9D8E5]',
    ringHex: '#4A6A85',
    softHex: '#E6EDF3',
    hex: '#4A6A85',
  },
  plum: {
    dot: 'bg-[#795C7A]',
    bgSoft: 'bg-[#EFE8EF]',
    text: 'text-[#5E445F]',
    border: 'border-[#D9CBD9]',
    bar: 'bg-[#795C7A]',
    badge: 'bg-[#EFE8EF] text-[#5E445F] border border-[#D9CBD9]',
    ringHex: '#795C7A',
    softHex: '#EFE8EF',
    hex: '#795C7A',
  },
};

export interface AttendanceStats {
  percentage: number;
  status: 'safe' | 'watch' | 'danger';
  canSkip: number;
  mustAttend: number;
  message: string;
}

export function getAttendanceStats(subject: Pick<Subject, 'attended' | 'total' | 'targetPct'>): AttendanceStats {
  const { attended, total, targetPct } = subject;
  const target = targetPct / 100;

  if (total === 0) {
    return {
      percentage: 100,
      status: 'safe',
      canSkip: 0,
      mustAttend: 0,
      message: 'No classes logged yet',
    };
  }

  const percentage = (attended / total) * 100;

  if (percentage < targetPct) {
    // Solve (attended + x) / (total + x) >= target => x >= (target*total - attended) / (1 - target)
    const raw = (target * total - attended) / (1 - target);
    const mustAttend = Math.max(1, Math.ceil(raw - 1e-9));
    return {
      percentage,
      status: 'danger',
      canSkip: 0,
      mustAttend,
      message: `Attend next ${mustAttend} ${mustAttend === 1 ? 'class' : 'classes'} to hit ${targetPct}%`,
    };
  }

  // Solve attended / (total + y) >= target => y <= attended / target - total
  const rawSkip = attended / target - total;
  const canSkip = Math.max(0, Math.floor(rawSkip + 1e-9));

  if (canSkip === 0) {
    return {
      percentage,
      status: 'watch',
      canSkip: 0,
      mustAttend: 0,
      message: 'On the edge — next miss drops below 75%',
    };
  }

  return {
    percentage,
    status: 'safe',
    canSkip,
    mustAttend: 0,
    message: `Safe to skip ${canSkip} ${canSkip === 1 ? 'class' : 'classes'}`,
  };
}

export function formatHour(hour: number): string {
  const whole = Math.floor(hour);
  const mins = Math.round((hour - whole) * 60);
  const suffix = whole >= 12 ? 'PM' : 'AM';
  const display = whole === 0 ? 12 : whole > 12 ? whole - 12 : whole;
  if (mins === 0) return `${display}:00 ${suffix}`;
  return `${display}:${mins.toString().padStart(2, '0')} ${suffix}`;
}

export function formatDuration(mins: number): string {
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}
