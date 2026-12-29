import React from 'react';
import { useOR } from '../context/ORContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const NotificationToast: React.FC = () => {
  const { notification, showNotification } = useOR();

  if (!notification) return null;

  const isSuccess = notification.type === 'success';
  const isError = notification.type === 'error';

  return (
    <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 transition-all duration-200 animate-in fade-in slide-in-from-bottom-2">
      <div className={`p-1.5 rounded-lg ${isSuccess ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400' : isError ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400' : 'bg-sky-100 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400'}`}>
        {isSuccess ? <CheckCircle2 className="w-5 h-5" /> : isError ? <AlertCircle className="w-5 h-5" /> : <Info className="w-5 h-5" />}
      </div>
      <div className="text-sm font-medium pr-2">
        {notification.message}
      </div>
      <button 
        onClick={() => showNotification('', 'info')}
        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-md"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
