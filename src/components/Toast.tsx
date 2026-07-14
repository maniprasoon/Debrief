import React from 'react';
import { useApp } from '../context/AppContext';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

export const Toast: React.FC = () => {
  const { toastMessage, clearToast } = useApp();

  if (!toastMessage) return null;

  const getStyles = () => {
    switch (toastMessage.type) {
      case 'success':
        return {
          bg: 'bg-emerald-950/90 border-emerald-500/30',
          icon: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
          text: 'text-emerald-200',
        };
      case 'error':
        return {
          bg: 'bg-red-950/90 border-red-500/30',
          icon: <AlertTriangle className="w-4 h-4 text-red-400" />,
          text: 'text-red-200',
        };
      default:
        return {
          bg: 'bg-slate-900/90 border-blue-500/30',
          icon: <Info className="w-4 h-4 text-blue-400" />,
          text: 'text-blue-200',
        };
    }
  };

  const styles = getStyles();

  return (
    <div className="fixed top-6 right-6 z-50 animate-in fade-in slide-in-from-top-4 duration-300">
      <div className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl border backdrop-blur-md shadow-2xl max-w-sm ${styles.bg}`}>
        <div className="shrink-0">{styles.icon}</div>
        <p className={`text-xs font-medium tracking-wide ${styles.text}`}>
          {toastMessage.text}
        </p>
        <button
          onClick={clearToast}
          className="ml-2 p-0.5 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-all focus:outline-none"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
