import {
  AccentTone,
  CanvasAssignment,
  CanvasCourse,
  CanvasSubmissionStatus,
  RishiverseRecord,
  Subject,
} from '../types';

const TONE_ROTATION: AccentTone[] = ['slate', 'terracotta', 'sage', 'amber', 'plum'];

export function htmlToReadableText(rawHtml: string | null | undefined): string {
  if (!rawHtml) return '';
  if (typeof DOMParser === 'undefined') {
    return rawHtml.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  }
  const doc = new DOMParser().parseFromString(rawHtml, 'text/html');
  doc.querySelectorAll('script, style, iframe, object').forEach((el) => el.remove());
  doc.querySelectorAll('br').forEach((el) => el.replaceWith('\n'));
  doc.querySelectorAll('p, div, li, h1, h2, h3, h4, tr').forEach((el) => {
    el.append('\n');
  });
  return (doc.body.textContent || '')
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');
}

interface RawCanvasCourse {
  id: number;
  name?: string;
  course_code?: string;
  syllabus_body?: string | null;
  term?: { name?: string };
}

interface RawCanvasAssignment {
  id: number;
  name?: string;
  due_at?: string | null;
  points_possible?: number | null;
  html_url?: string;
  submission?: {
    workflow_state?: string;
    score?: number | null;
    missing?: boolean;
  };
}

async function canvasProxyGet<T>(baseUrl: string, token: string, path: string): Promise<T> {
  const res = await fetch('/api/canvas-proxy', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ baseUrl, token, path }),
  });

  if (!res.ok) {
    let message = `Canvas returned HTTP ${res.status}`;
    try {
      const errJson = (await res.json()) as { error?: string; errors?: { message?: string }[] };
      if (errJson.error) message = errJson.error;
      else if (errJson.errors?.[0]?.message) message = errJson.errors[0].message;
    } catch {
      // keep default
    }
    throw new Error(message);
  }

  return (await res.json()) as T;
}

export async function syncLiveCanvasData(
  baseUrl: string,
  token: string
): Promise<{ courses: CanvasCourse[]; assignments: CanvasAssignment[] }> {
  const rawCourses = await canvasProxyGet<RawCanvasCourse[]>(
    baseUrl,
    token,
    '/api/v1/courses?enrollment_state=active&include[]=syllabus_body&include[]=term&per_page=20'
  );

  const validCourses = rawCourses.filter((c) => c && c.name);
  const courses: CanvasCourse[] = validCourses.map((c, idx) => {
    const code = (c.course_code || `COURSE-${c.id}`).trim();
    const shortName = code.split(/\s+/)[0].slice(0, 8);
    const cleanedSyllabus = htmlToReadableText(c.syllabus_body);
    return {
      id: `live-${c.id}`,
      code,
      shortName,
      name: c.name || code,
      instructor: 'Synced from Canvas',
      term: c.term?.name || 'Active Term',
      credits: 4,
      tone: TONE_ROTATION[idx % TONE_ROTATION.length],
      syllabusSummary:
        cleanedSyllabus.slice(0, 260) ||
        'No syllabus body was published for this course yet on Canvas.',
      rawSyllabusText: cleanedSyllabus || undefined,
      gradingPolicy: [],
      modules: [],
    };
  });

  const assignments: CanvasAssignment[] = [];
  await Promise.all(
    validCourses.slice(0, 10).map(async (c, idx) => {
      try {
        const rawList = await canvasProxyGet<RawCanvasAssignment[]>(
          baseUrl,
          token,
          `/api/v1/courses/${c.id}/assignments?include[]=submission&order_by=due_at&per_page=30`
        );
        const courseShort = (c.course_code || c.name || 'Course').split(/\s+/)[0].slice(0, 8);
        rawList.forEach((a) => {
          const state = a.submission?.workflow_state;
          let status: CanvasSubmissionStatus = 'unsubmitted';
          if (a.submission?.missing) status = 'missing';
          else if (state === 'graded') status = 'graded';
          else if (state === 'submitted' || state === 'pending_review') status = 'submitted';

          const dueLabel = a.due_at
            ? new Date(a.due_at).toLocaleDateString([], {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
              })
            : 'No due date';

          assignments.push({
            id: `live-a-${a.id}`,
            courseId: `live-${c.id}`,
            courseShortName: courseShort,
            title: a.name || 'Untitled Assignment',
            dueLabel,
            dueIso: a.due_at || undefined,
            points: Number(a.points_possible ?? 0),
            status,
            score: typeof a.submission?.score === 'number' ? a.submission.score : undefined,
            tone: TONE_ROTATION[idx % TONE_ROTATION.length],
            htmlUrl: a.html_url,
          });
        });
      } catch {
        // Ignore individual locked courses gracefully
      }
    })
  );

  return { courses, assignments };
}

function matchSubject(
  code: string,
  name: string,
  subjects: Subject[]
): string | undefined {
  const codeNorm = code.replace(/[^a-z0-9]/gi, '').toLowerCase();
  const nameNorm = name.toLowerCase();

  const exactCode = subjects.find(
    (s) => s.code.replace(/[^a-z0-9]/gi, '').toLowerCase() === codeNorm
  );
  if (exactCode) return exactCode.id;

  const shortMatch = subjects.find(
    (s) =>
      s.shortName.toLowerCase() === codeNorm ||
      nameNorm.includes(s.shortName.toLowerCase()) ||
      s.name.toLowerCase().includes(nameNorm) ||
      nameNorm.includes(s.name.toLowerCase().split(' ')[0])
  );
  return shortMatch?.id;
}

export function parseRishiverseInput(
  rawText: string,
  subjects: Subject[]
): RishiverseRecord[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const records: RishiverseRecord[] = [];

  for (const line of lines) {
    // Skip header lines
    if (/^(subject|course|code)\b/i.test(line) && /attended|total|present|percentage/i.test(line)) {
      continue;
    }

    // Try delimited formats first (tab, pipe, comma)
    const parts = line
      .split(/\t|\||,/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (parts.length >= 3) {
      // Look for attended / total either as "24/30" or two consecutive integers
      const fracIdx = parts.findIndex((p) => /^\d+\s*\/\s*\d+$/.test(p));
      if (fracIdx !== -1) {
        const [att, tot] = parts[fracIdx].split('/').map((n) => Number(n.trim()));
        const code = parts[0];
        const name = fracIdx >= 2 ? parts[1] : parts[0];
        if (Number.isFinite(att) && Number.isFinite(tot) && tot > 0 && att <= tot) {
          records.push({
            code,
            name,
            attended: att,
            total: tot,
            matchedSubjectId: matchSubject(code, name, subjects),
          });
          continue;
        }
      }

      if (parts.length >= 4) {
        const n1 = Number(parts[2]);
        const n2 = Number(parts[3]);
        if (Number.isFinite(n1) && Number.isFinite(n2) && n2 > 0 && n1 <= n2) {
          records.push({
            code: parts[0],
            name: parts[1],
            attended: n1,
            total: n2,
            matchedSubjectId: matchSubject(parts[0], parts[1], subjects),
          });
          continue;
        }
      }
    }

    // Fallback: regex search for "CODE Name 24/30" or "Name 24 30"
    const fracMatch = /^([A-Za-z0-9-]+)?\s*([^0-9/]+?)\s+(\d+)\s*\/\s*(\d+)/.exec(line);
    if (fracMatch) {
      const code = (fracMatch[1] || '').trim();
      const name = (fracMatch[2] || code).trim();
      const att = Number(fracMatch[3]);
      const tot = Number(fracMatch[4]);
      if (tot > 0 && att <= tot) {
        records.push({
          code: code || name.slice(0, 6).toUpperCase(),
          name,
          attended: att,
          total: tot,
          matchedSubjectId: matchSubject(code, name, subjects),
        });
      }
    }
  }

  return records;
}

export function tryParseRishiverseJson(
  rawJson: string,
  subjects: Subject[]
): RishiverseRecord[] {
  const parsed = JSON.parse(rawJson) as unknown;
  if (!Array.isArray(parsed)) return [];
  const results: RishiverseRecord[] = [];
  for (const item of parsed) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const code = String(obj.code ?? obj.courseCode ?? '').trim();
    const name = String(obj.name ?? obj.subject ?? code).trim();
    const attended = Number(obj.attended ?? obj.present);
    const total = Number(obj.total ?? obj.classes ?? obj.conducted);
    if (name && Number.isFinite(attended) && Number.isFinite(total) && total > 0 && attended <= total) {
      results.push({
        code: code || name.slice(0, 6).toUpperCase(),
        name,
        attended,
        total,
        matchedSubjectId: matchSubject(code, name, subjects),
      });
    }
  }
  return results;
}
