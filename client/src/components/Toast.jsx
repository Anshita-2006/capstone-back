import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function Toast() {
  const { toasts, dismissToast } = useStore();
  if (!toasts.length) return null;

  const styles = {
    success: 'bg-emerald-950 text-white border-emerald-700',
    error: 'bg-rose-950 text-white border-rose-700',
    info: 'bg-slate-900 text-white border-slate-700',
  };

  const icons = {
    success: <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />,
    error: <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />,
    info: <Info className="w-4 h-4 text-sky-400 shrink-0" />,
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0 no-print">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-xl border shadow-xl text-sm font-medium transition-all ${
            styles[t.type] || styles.info
          }`}
        >
          <div className="flex items-center gap-2.5">
            {icons[t.type] || icons.info}
            <span>{t.message}</span>
          </div>
          <button
            onClick={() => dismissToast(t.id)}
            className="text-white/60 hover:text-white transition"
            aria-label="Close notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
