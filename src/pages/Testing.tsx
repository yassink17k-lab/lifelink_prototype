import { useState } from 'react';
import { CheckCircle2, CircleDashed, XCircle } from 'lucide-react';
import { Card, PageHeader, inputClass } from '../components/ui';

type Outcome = 'pending' | 'pass' | 'fail';

interface TestCase {
  id: string;
  title: string;
  steps: string;
  expected: string;
}

const testCases: TestCase[] = [
  {
    id: 'TC-01',
    title: 'Registered patient search (National ID)',
    steps: 'Staff login → National ID Search → enter 900112345 → Search.',
    expected: 'The record of Amina Al-Rashid opens with medical information and emergency contacts.',
  },
  {
    id: 'TC-02',
    title: 'Unregistered patient search',
    steps: 'Staff login → National ID Search → enter 999999999 → Search.',
    expected: 'A clear “No record found” message appears and the attempt is recorded as no match.',
  },
  {
    id: 'TC-03',
    title: 'Invalid National ID format',
    steps: 'Staff login → National ID Search → enter fewer than 9 digits → Search.',
    expected: 'A validation error is shown and no search is performed.',
  },
  {
    id: 'TC-04',
    title: 'Face recognition demonstration (match)',
    steps: 'Staff login → Face Recognition → choose “Demo: enrolled profile” → Start face scan.',
    expected: 'Scanning animation runs, then a match to an enrolled fictional profile is shown.',
  },
  {
    id: 'TC-05',
    title: 'Face recognition demonstration (no match)',
    steps: 'Staff login → Face Recognition → choose “Demo: unknown person” → Start face scan.',
    expected: 'A clear no-match message appears and the attempt is recorded.',
  },
  {
    id: 'TC-06',
    title: 'Fingerprint demonstration (match)',
    steps: 'Staff login → Fingerprint Recognition → choose “Demo: enrolled profile” → Start scan.',
    expected: 'Scanner animation runs, then a match to an enrolled fictional profile is shown.',
  },
  {
    id: 'TC-07',
    title: 'Fingerprint demonstration (no match)',
    steps: 'Staff login → Fingerprint Recognition → choose “Demo: unknown person” → Start scan.',
    expected: 'A clear no-match message appears and the attempt is recorded.',
  },
  {
    id: 'TC-08',
    title: 'Unauthorized staff access',
    steps: 'Staff login → enter LL-REC-0007 (unauthorized receptionist).',
    expected: 'Access-denied message is shown and the denied attempt appears in the activity log.',
  },
  {
    id: 'TC-09',
    title: 'Staff page without login',
    steps: 'While signed out, open /hospital or /hospital/identify directly.',
    expected: 'Access-denied message with a link to staff login.',
  },
  {
    id: 'TC-10',
    title: 'Missing medical information (Unknown)',
    steps: 'Identify Layla Mansour (900334567) and view the record.',
    expected: 'Blood type and allergies display the “Unknown” status visually.',
  },
  {
    id: 'TC-11',
    title: 'Emergency notification simulation',
    steps: 'Identify any patient → select an emergency contact → Simulate Emergency Notification.',
    expected: 'A success message states the notification was simulated; the event appears in notification history and activity log.',
  },
  {
    id: 'TC-12',
    title: 'Patient registration and verification',
    steps: 'Register a new test patient (900-series ID) → run the verification demonstration → add a contact.',
    expected: 'Record is created as Unverified, then becomes Verified; the contact is saved.',
  },
];

const outcomeStyles: Record<Outcome, string> = {
  pending: 'bg-slate-100 text-slate-500',
  pass: 'bg-emerald-50 text-emerald-600',
  fail: 'bg-red-50 text-red-500',
};

export default function Testing() {
  const [outcomes, setOutcomes] = useState<Record<string, Outcome>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});

  function cycle(id: string) {
    setOutcomes((o) => {
      const order: Outcome[] = ['pending', 'pass', 'fail'];
      const current = o[id] ?? 'pending';
      const next = order[(order.indexOf(current) + 1) % order.length];
      return { ...o, [id]: next };
    });
  }

  const passed = Object.values(outcomes).filter((o) => o === 'pass').length;
  const failed = Object.values(outcomes).filter((o) => o === 'fail').length;

  function exportCsv() {
    const rows = [
      ['Test ID', 'Title', 'Result', 'Notes'],
      ...testCases.map((t) => [
        t.id,
        t.title,
        outcomes[t.id] ?? 'pending',
        (notes[t.id] ?? '').replace(/[\r\n]+/g, ' '),
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lifelink-test-results.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="Testing & Results"
        subtitle="Manual test cases for the LifeLink prototype. Record your actual results during the demonstration — no results are pre-filled. Click a status cell to cycle Pending → Pass → Fail, add notes, and export as CSV."
      />

      <div className="mb-4 flex flex-wrap items-center gap-4">
        <span className="flex items-center gap-1.5 text-sm text-slate-500">
          <CheckCircle2 size={16} className="text-emerald-500" /> {passed} passed
        </span>
        <span className="flex items-center gap-1.5 text-sm text-slate-500">
          <XCircle size={16} className="text-red-400" /> {failed} failed
        </span>
        <span className="flex items-center gap-1.5 text-sm text-slate-500">
          <CircleDashed size={16} className="text-slate-400" />{' '}
          {testCases.length - passed - failed} pending
        </span>
        <button
          onClick={exportCsv}
          className="ml-auto rounded-xl bg-navy px-4 py-2 text-xs font-bold text-white transition hover:bg-navy/90"
        >
          Export results (CSV)
        </button>
      </div>

      <Card className="overflow-x-auto p-2">
        <table className="w-full min-w-[46rem] text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wide text-slate-400">
              <th className="px-3 py-3">ID</th>
              <th className="px-3 py-3">Test case</th>
              <th className="px-3 py-3">Steps</th>
              <th className="px-3 py-3">Expected</th>
              <th className="px-3 py-3">Actual result</th>
              <th className="px-3 py-3">Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {testCases.map((t) => {
              const outcome = outcomes[t.id] ?? 'pending';
              return (
                <tr key={t.id} className="align-top">
                  <td className="px-3 py-3 font-mono font-bold text-navy">{t.id}</td>
                  <td className="px-3 py-3 font-semibold text-navy">{t.title}</td>
                  <td className="max-w-52 px-3 py-3 text-slate-500">{t.steps}</td>
                  <td className="max-w-52 px-3 py-3 text-slate-500">{t.expected}</td>
                  <td className="px-3 py-3">
                    <button
                      onClick={() => cycle(t.id)}
                      className={`rounded-full px-3 py-1 text-[11px] font-bold capitalize transition ${outcomeStyles[outcome]}`}
                    >
                      {outcome}
                    </button>
                  </td>
                  <td className="px-3 py-2">
                    <input
                      className={`${inputClass} !py-1.5 !text-xs`}
                      placeholder="Record observation…"
                      value={notes[t.id] ?? ''}
                      onChange={(e) => setNotes((n) => ({ ...n, [t.id]: e.target.value }))}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>

      <p className="mt-4 text-xs leading-relaxed text-slate-400">
        Note: results are recorded in this browser session only and are not submitted anywhere.
        Export the CSV to keep a copy for your science fair documentation.
      </p>
    </div>
  );
}
