import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Building2, Calendar, ThumbsUp, ArrowRight } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import PriorityBadge from '../common/PriorityBadge';
import { CATEGORY_MAP } from '../../utils/constants';
import { formatShortDate, isOverdueComplaint } from '../../utils/formatters';

export default function ComplaintCard({ complaint, linkPrefix = '/complaints' }) {
  const cat = CATEGORY_MAP[complaint.category] || CATEGORY_MAP.other;
  const overdue = isOverdueComplaint(complaint);

  return (
    <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-civic-300 hover:shadow-md">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs font-semibold text-civic-700">
            {complaint.complaintId}
          </span>
          <div className="flex items-center gap-1.5">
            {overdue && (
              <span className="rounded bg-rose-100 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-700">
                Overdue
              </span>
            )}
            <PriorityBadge severity={complaint.severity} />
            <StatusBadge status={complaint.status} />
          </div>
        </div>

        <h3 className="mt-2.5 font-display text-base font-bold text-navy-900 line-clamp-2">
          {complaint.title}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 line-clamp-2">
          {complaint.description}
        </p>

        <div className="mt-4 space-y-1.5 text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: cat.color }}
            />
            <span className="font-medium text-slate-700">{cat.label}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-slate-400" />
            <span>
              {complaint.location?.area || 'Varanasi'}
              {complaint.location?.landmark ? ` · ${complaint.location.landmark}` : ''}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Building2 className="h-3.5 w-3.5 text-slate-400" />
            <span>{complaint.department?.name || cat.dept}</span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
        <div className="flex items-center gap-3 text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {formatShortDate(complaint.createdAt)}
          </span>
          <span className="inline-flex items-center gap-1">
            <ThumbsUp className="h-3.5 w-3.5" />
            {complaint.supporterCount || 1}
          </span>
        </div>
        <Link
          to={`${linkPrefix}/${complaint.complaintId}`}
          className="inline-flex items-center gap-1 font-semibold text-civic-600 hover:text-civic-700"
        >
          Details <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
