import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../../store/useStore';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

export const ToastContainer = () => {
  const { toasts, removeToast } = useStore();

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-[#3B7A57] shrink-0" />,
    error: <AlertCircle className="w-5 h-5 text-[#C1443D] shrink-0" />,
    warning: <AlertTriangle className="w-5 h-5 text-[#D97706] shrink-0" />,
    info: <Info className="w-5 h-5 text-[#D1A743] shrink-0" />
  };

  const borders = {
    success: 'border-[#3B7A57]/30 bg-white',
    error: 'border-[#C1443D]/30 bg-white',
    warning: 'border-[#D97706]/30 bg-white',
    info: 'border-[#D1A743]/40 bg-white'
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none font-['Montserrat',sans-serif]">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
            layout
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-2xl border shadow-lg text-[#14120F] ${
              borders[toast.type] || borders.info
            }`}
          >
            {icons[toast.type]}
            <div className="flex-1 min-w-0 pr-1">
              <h4 className="text-sm font-bold leading-tight">{toast.title}</h4>
              {toast.message && (
                <p className="text-xs text-[#6B6560] mt-1 leading-relaxed">
                  {toast.message}
                </p>
              )}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-[#6B6560] hover:text-[#14120F] p-1 rounded-lg hover:bg-[#FAF7F2] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
