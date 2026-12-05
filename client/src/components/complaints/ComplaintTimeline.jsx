import React from 'react';
import { CheckCircle2, Clock } from 'lucide-react';
import { formatDateTime } from '../../utils/formatters';

const CANONICAL_STEPS = [
  { key: 'reported', label: 'Reported' },
  { key: 'ai_analyzed', label: 'AI Analyzed' },
  { key: 'assigned', label: 'Assigned' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'resolved', label: 'Resolved' },
  { key: 'verified', label: 'Verified' },
];

export default function ComplaintTimeline({ currentStatus, timeline = [] }) {
  const currentIdx = CANONICAL_STEPS.findIndex((s) => s.key === currentStatus);

  return (
    <div className="space-y-6">
      {/* Horizontal progress stepper */}
      <div className="overflow-x-auto pb-2">
        <div className="flex min-w-[540px] items-center justify-between">
          {CANONICAL_STEPS.map((step, idx) => {
            const reached =
              currentStatus === 'reopened'
                ? idx <= 3
                : currentIdx >= idx;
            return (
              <div key={step.key} className="flex flex-1 items-center">
                <div className="flex flex-col items-center text-center">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs font-bold ${
                      reached
                        ? 'border-civic-600 bg-civic-600 text-white'
                        : 'border-slate-300 bg-white text-slate-400'
                    }`}
                  >
                    {reached ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                  </div>
                  <span
                    className={`mt-1.5 text-[11px] font-medium ${
                      reached ? 'text-navy-900' : 'text-slate-400'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
                {idx < CANONICAL_STEPS.length - 1 && (
                  <div
                    className={`mx-2 h-0.5 flex-1 ${
                      currentIdx > idx ? 'bg-civic-600' : 'bg-slate-200'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Detailed chronological log */}
      <div className="space-y-3 border-l-2 border-slate-200 pl-4">
        {timeline.map((entry, idx) => (
          <div key={idx} className="relative">
            <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-civic-600" />
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-navy-900">
                  {entry.label}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                  <Clock className="h-3 w-3" />
                  {formatDateTime(entry.timestamp)}
                </span>
              </div>
              {entry.note && (
                <p className="mt-1 text-xs text-slate-600">{entry.note}</p>
              )}
              <p className="mt-1 text-[11px] text-slate-400">
                By {entry.actorName || 'System'} ({entry.actorRole || 'system'})
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
