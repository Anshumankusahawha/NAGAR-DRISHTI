import React from 'react';
import { Sparkles, RotateCcw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { publicApi } from '../../services/api';
import { useToast } from './ToastProvider';

export default function DemoBanner({ onResetComplete }) {
  const { systemStatus } = useAuth();
  const toast = useToast();

  if (!systemStatus?.demoMode) return null;

  const handleQuickReset = async () => {
    try {
      await publicApi.resetDemo();
      toast.success('Demo dataset reset to clean Varanasi baseline.');
      if (onResetComplete) onResetComplete();
      else window.location.reload();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-200/80 px-2 py-0.5 font-semibold text-amber-950">
            <Sparkles className="h-3 w-3" /> DEMO MODE
          </span>
          <span>
            Showing synthetic Varanasi civic data (not connected to any official government portal).
            {systemStatus?.ai?.isDemoAi
              ? ' Deterministic Demo AI active.'
              : ` Live AI: ${systemStatus?.ai?.provider}.`}
          </span>
        </div>
        <button
          type="button"
          onClick={handleQuickReset}
          className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-white px-2.5 py-1 font-medium text-amber-900 transition hover:bg-amber-100"
        >
          <RotateCcw className="h-3 w-3" />
          Reset Demo Data
        </button>
      </div>
    </div>
  );
}
