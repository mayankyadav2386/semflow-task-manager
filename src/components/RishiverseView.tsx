import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  ExternalLink,
  FileSpreadsheet,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react';
import { RishiverseRecord, Subject } from '../types';
import {
  SAMPLE_RISHIVERSE_PASTE_TEXT,
  SAMPLE_RISHIVERSE_SNAPSHOT,
} from '../data/integrationsData';
import { parseRishiverseInput, tryParseRishiverseJson } from '../utils/integrations';
import { getAttendanceStats, TONE_STYLES } from '../utils/attendance';

interface RishiverseViewProps {
  subjects: Subject[];
  lastSyncedLabel: string | null;
  onApplyRishiverseSync: (records: RishiverseRecord[]) => void;
  onNavigateAttendance: () => void;
}

export function RishiverseView({
  subjects,
  lastSyncedLabel,
  onApplyRishiverseSync,
  onNavigateAttendance,
}: RishiverseViewProps) {
  const [pasteText, setPasteText] = useState('');
  const [parsedRecords, setParsedRecords] = useState<RishiverseRecord[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleParseText = (text: string) => {
    setPasteText(text);
    setUploadError(null);
    if (!text.trim()) {
      setParsedRecords([]);
      return;
    }
    const found = parseRishiverseInput(text, subjects);
    setParsedRecords(found);
  };

  const handleLoadSample = () => {
    setUploadError(null);
    setPasteText(SAMPLE_RISHIVERSE_PASTE_TEXT);
    setParsedRecords(SAMPLE_RISHIVERSE_SNAPSHOT.map((r) => ({ ...r })));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      try {
        if (file.name.toLowerCase().endsWith('.json')) {
          const parsed = tryParseRishiverseJson(content, subjects);
          if (parsed.length === 0) {
            setUploadError('No valid attendance records found in this JSON file.');
          }
          setParsedRecords(parsed);
        } else {
          setPasteText(content);
          const parsed = parseRishiverseInput(content, subjects);
          if (parsed.length === 0) {
            setUploadError('Could not detect rows. Try columns: Code, Subject, Attended, Total.');
          }
          setParsedRecords(parsed);
        }
      } catch {
        setUploadError('Unable to read this file. Please upload a valid CSV or JSON export.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleDownloadTemplate = () => {
    const header = 'Code,Subject,Attended,Total';
    const rows = subjects.map((s) => `${s.code},"${s.name}",${s.attended},${s.total}`);
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'rishiverse-attendance-template.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleMappingChange = (index: number, nextSubjectId: string) => {
    setParsedRecords((prev) =>
      prev.map((rec, i) =>
        i === index ? { ...rec, matchedSubjectId: nextSubjectId || undefined } : rec
      )
    );
  };

  const matchedCount = useMemo(
    () => parsedRecords.filter((r) => Boolean(r.matchedSubjectId)).length,
    [parsedRecords]
  );

  const handleApply = () => {
    const toApply = parsedRecords.filter((r) => r.matchedSubjectId);
    if (toApply.length === 0) return;
    onApplyRishiverseSync(toApply);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E5DDD0] bg-[#FFFDF9] px-3 py-1 text-[11.5px] font-medium text-[#7A6F63]">
            <FileSpreadsheet className="h-3.5 w-3.5 text-[#4D745C]" />
            <span>College Portal · Rishiverse ERP</span>
          </div>
          <h1 className="mt-2.5 font-display text-3xl sm:text-[36px] font-normal tracking-tight text-[#2B2622]">
            Rishiverse Attendance Sync
          </h1>
          <p className="mt-1 text-[14px] text-[#6B6157]">
            Bring your official Rishiverse attendance record straight into SemFlow’s 75% alert tracker — safely and without sharing your password.
          </p>
        </div>

        <a
          href="https://rishiverse.rishihood.edu.in"
          target="_blank"
          rel="noreferrer"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#2B2622] px-4 py-2.5 text-[13px] font-semibold text-[#FAF7F2] shadow-sm transition-colors hover:bg-[#3F3832]"
        >
          Open Rishiverse
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>

      {/* Honest API & Privacy Banner */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#E5DDD0] bg-[#F5EFE6] px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E5EFE8] text-[#395B46]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[13.5px] font-semibold text-[#2B2622]">
              Privacy-first portal sync (no Rishiverse password needed)
            </div>
            <p className="mt-0.5 text-[12.5px] leading-relaxed text-[#6B6157]">
              Rishiverse doesn’t publish a public student API, so we never ask for your college login. Just copy your attendance table directly from Rishiverse and paste it below, or upload a CSV/JSON export to update every subject instantly.
            </p>
            {lastSyncedLabel && (
              <div className="mt-1.5 inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#395B46]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Last synced: {lastSyncedLabel}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Import Options */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Paste Box */}
        <section className="rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-5 shadow-[0_1px_2px_rgba(43,38,34,0.03)] xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-medium text-[#2B2622]">
                1. Paste Attendance Table
              </h2>
              <p className="text-[12px] text-[#7E7368]">
                Copy rows straight from Rishiverse (<span className="font-mono">Code  Subject  Attended  Total</span> or <span className="font-mono">24/30</span>).
              </p>
            </div>
            <button
              onClick={handleLoadSample}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#EACBC0] bg-[#F7E8E2] px-3 py-1.5 text-[12px] font-semibold text-[#A2492F] hover:bg-[#F2DDD4] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Try sample snapshot
            </button>
          </div>

          <textarea
            rows={7}
            value={pasteText}
            onChange={(e) => handleParseText(e.target.value)}
            placeholder={`Paste from Rishiverse here, e.g.:\nCS401\tOperating Systems\t24\t30\t80.0%\nCS402\tDatabase Systems\t19\t26\t73.1%\nCS404\tComputer Networks\t21\t27\t77.8%`}
            className="mt-3 w-full rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] p-3.5 font-mono text-[12px] leading-relaxed text-[#2B2622] placeholder-[#A4998D] outline-none focus:border-[#C25E40] focus:ring-2 focus:ring-[#C25E40]/15"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#7E7368]">
            <span>
              Detected{' '}
              <span className="font-mono font-semibold text-[#2B2622]">{parsedRecords.length}</span>{' '}
              rows ({matchedCount} matched to your 4th-sem subjects)
            </span>
            {pasteText && (
              <button
                onClick={() => handleParseText('')}
                className="font-medium text-[#8A7F73] hover:text-[#2B2622] cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </section>

        {/* File Upload + Template */}
        <section className="flex flex-col justify-between rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-5 shadow-[0_1px_2px_rgba(43,38,34,0.03)] xl:col-span-5">
          <div>
            <h2 className="font-display text-xl font-medium text-[#2B2622]">
              2. Upload CSV or JSON Export
            </h2>
            <p className="mt-0.5 text-[12px] text-[#7E7368]">
              Drop in an attendance spreadsheet exported from Rishiverse or your own sheet.
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.txt,.json"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#D6CBB9] bg-[#FAF7F2] px-4 py-8 text-center transition-colors hover:border-[#C25E40] hover:bg-[#FCF5F2] cursor-pointer"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EDE6DA] text-[#5C534A]">
                <Upload className="h-5 w-5" />
              </div>
              <div className="mt-3 text-[13.5px] font-semibold text-[#2B2622]">
                Choose CSV or JSON file
              </div>
              <div className="mt-1 text-[11.5px] text-[#8A7F73]">
                Columns: Code, Subject, Attended, Total
              </div>
            </button>

            {uploadError && (
              <div className="mt-3 rounded-xl border border-[#EAC5BF] bg-[#FBE9E7] px-3 py-2 text-[12px] text-[#9B3630]">
                {uploadError}
              </div>
            )}
          </div>

          <button
            onClick={handleDownloadTemplate}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] py-2.5 text-[12.5px] font-semibold text-[#4A423A] hover:bg-[#EDE6DA] cursor-pointer"
          >
            <Download className="h-4 w-4" />
            Download CSV template
          </button>
        </section>
      </div>

      {/* Live Preview Diff Table */}
      {parsedRecords.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] shadow-[0_1px_3px_rgba(43,38,34,0.04)]">
          <div className="flex flex-col gap-3 border-b border-[#EFE8DC] bg-[#FAF7F2]/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-xl font-medium text-[#2B2622]">
                Preview Sync Changes
              </h2>
              <p className="text-[12px] text-[#7E7368]">
                Review how Rishiverse records compare against your current SemFlow attendance before applying.
              </p>
            </div>
            <button
              onClick={handleApply}
              disabled={matchedCount === 0}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#4D745C] px-5 py-2.5 text-[13px] font-semibold text-[#FFFDF9] transition-colors hover:bg-[#3F614C] cursor-pointer disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              Apply {matchedCount} subjects to Tracker
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-[#EFE8DC] bg-[#FAF7F2] text-[11px] font-semibold tracking-wider text-[#8A7F73] uppercase">
                <tr>
                  <th className="px-5 py-3">Portal Course</th>
                  <th className="px-4 py-3">Match SemFlow Subject</th>
                  <th className="px-4 py-3">Current</th>
                  <th className="px-4 py-3">From Rishiverse</th>
                  <th className="px-5 py-3">75% Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2ECE2]">
                {parsedRecords.map((rec, idx) => {
                  const matchedSub = subjects.find((s) => s.id === rec.matchedSubjectId);
                  const nextStats = getAttendanceStats({
                    attended: rec.attended,
                    total: rec.total,
                    targetPct: 75,
                  });
                  const curPct =
                    matchedSub && matchedSub.total > 0
                      ? (matchedSub.attended / matchedSub.total) * 100
                      : null;

                  return (
                    <tr key={`${rec.code}-${idx}`} className="hover:bg-[#FAF6EF]">
                      <td className="px-5 py-3.5">
                        <div className="font-mono text-[11.5px] font-semibold text-[#5C534A]">
                          {rec.code}
                        </div>
                        <div className="font-medium text-[#2B2622]">{rec.name}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          value={rec.matchedSubjectId || ''}
                          onChange={(e) => handleMappingChange(idx, e.target.value)}
                          className="rounded-lg border border-[#DFD6C7] bg-[#FAF7F2] px-2.5 py-1.5 text-[12px] font-medium text-[#2B2622] outline-none cursor-pointer"
                        >
                          <option value="">Skip row</option>
                          {subjects.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.shortName} ({s.code})
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[12px] text-[#7E7368] tabular-nums">
                        {matchedSub ? (
                          <span>
                            {matchedSub.attended}/{matchedSub.total}{' '}
                            <span className="opacity-75">
                              ({curPct !== null ? `${curPct.toFixed(1)}%` : '—'})
                            </span>
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="inline-flex items-center gap-1.5 font-mono text-[12.5px] font-semibold text-[#2B2622] tabular-nums">
                          <span>
                            {rec.attended}/{rec.total}
                          </span>
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[11px] ${
                              nextStats.status === 'danger'
                                ? 'bg-[#FBE9E7] text-[#A33B34]'
                                : nextStats.status === 'watch'
                                ? 'bg-[#FAF0DC] text-[#8F5F14]'
                                : 'bg-[#E5EFE8] text-[#325740]'
                            }`}
                          >
                            {nextStats.percentage.toFixed(1)}%
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-[12px]">
                        {nextStats.status === 'danger' ? (
                          <span className="inline-flex items-center gap-1 font-medium text-[#A33B34]">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            {nextStats.message}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-medium text-[#395B46]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {nextStats.message}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Current SemFlow Attendance Quick Summary */}
      <section className="rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-5 shadow-[0_1px_2px_rgba(43,38,34,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EFE8DC]">
          <h2 className="font-display text-lg font-medium text-[#2B2622]">
            Current Attendance in SemFlow
          </h2>
          <button
            onClick={onNavigateAttendance}
            className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#C25E40] hover:text-[#9E452B] cursor-pointer"
          >
            Open full tracker
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {subjects.map((sub) => {
            const stats = getAttendanceStats(sub);
            return (
              <div
                key={sub.id}
                className="rounded-xl border border-[#EFE8DC] bg-[#FAF7F2]/70 p-3"
              >
                <span className={`inline-block rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${TONE_STYLES[sub.tone].badge}`}>
                  {sub.shortName}
                </span>
                <div
                  className={`mt-2 font-mono text-lg font-semibold tabular-nums ${
                    stats.status === 'danger' ? 'text-[#B5463F]' : 'text-[#2B2622]'
                  }`}
                >
                  {stats.percentage.toFixed(1)}%
                </div>
                <div className="text-[11px] text-[#7E7368] tabular-nums">
                  {sub.attended}/{sub.total}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
