import React from 'react';
import { Sparkles, AlertCircle, CheckCircle2, Building2 } from 'lucide-react';
import PriorityBadge from '../common/PriorityBadge';
import { CATEGORY_MAP } from '../../utils/constants';

export default function AIAnalysisPanel({ analysis, routing, loading }) {
  if (loading) {
    return (
      <div className="rounded-xl border border-civic-200 bg-civic-50/70 p-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-civic-700">
          <Sparkles className="h-4 w-4 animate-spin" />
          Analyzing photo and complaint description...
        </div>
        <div className="mt-3 space-y-2">
          <div className="h-4 w-3/4 animate-pulse rounded bg-civic-100" />
          <div className="h-4 w-1/2 animate-pulse rounded bg-civic-100" />
        </div>
      </div>
    );
  }

  if (!analysis) return null;

  const cat = CATEGORY_MAP[analysis.category] || CATEGORY_MAP.other;
  const confidencePct = Math.round((analysis.confidence || 0.8) * 100);

  return (
    <div className="rounded-xl border border-civic-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-civic-600" />
          <h4 className="font-display text-sm font-bold text-navy-900">
            AI Triage &amp; Routing Recommendation
          </h4>
        </div>
        <div className="flex items-center gap-2">
          {analysis.isDemo && (
            <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-900">
              Demo AI
            </span>
          )}
          <span className="rounded bg-civic-50 px-2 py-0.5 text-xs font-semibold text-civic-700">
            {confidencePct}% confidence
          </span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-[11px] font-medium uppercase text-slate-500">
            Predicted Category
          </p>
          <p className="mt-1 text-sm font-semibold text-navy-900">{cat.label}</p>
        </div>

        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-[11px] font-medium uppercase text-slate-500">
            Suggested Severity
          </p>
          <div className="mt-1">
            <PriorityBadge severity={analysis.severity} />
          </div>
        </div>

        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-[11px] font-medium uppercase text-slate-500">
            Suggested Department
          </p>
          <p className="mt-1 flex items-center gap-1 text-sm font-semibold text-navy-900">
            <Building2 className="h-3.5 w-3.5 text-civic-600" />
            {routing?.departmentName || analysis.suggested_department}
          </p>
        </div>
      </div>

      <div className="mt-3 space-y-2 text-xs text-slate-700">
        <p>
          <span className="font-semibold text-navy-900">Reasoning: </span>
          {analysis.reasoning}
        </p>
        <p className="flex items-start gap-1.5">
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
          <span>
            <strong className="text-navy-900">Recommended Action: </strong>
            {analysis.recommended_action}
          </span>
        </p>
      </div>

      <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-[11px] text-amber-900">
        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>
          AI suggestions are editable below before submission. Final priority is always
          controlled by an authorized municipal officer.
        </span>
      </div>
    </div>
  );
}
