import React from 'react';
import { motion } from 'framer-motion';

export const StatCard = React.memo(({
  label,
  value,
  subtext,
  icon,
  accent = 'gold',
  isActive = false,
  onClick
}) => {
  const accentClasses = {
    gold: {
      iconBg: 'bg-[#D1A743]/15 text-[#D1A743]',
      activeBorder: 'ring-2 ring-[#D1A743] border-[#D1A743]'
    },
    indigo: {
      iconBg: 'bg-[#EDE7DD] text-[#14120F]',
      activeBorder: 'ring-2 ring-[#14120F] border-[#14120F]'
    },
    amber: {
      iconBg: 'bg-amber-50 text-amber-600',
      activeBorder: 'ring-2 ring-amber-500 border-amber-400'
    },
    emerald: {
      iconBg: 'bg-emerald-50 text-emerald-600',
      activeBorder: 'ring-2 ring-emerald-500 border-emerald-400'
    },
    blue: {
      iconBg: 'bg-blue-50 text-blue-600',
      activeBorder: 'ring-2 ring-blue-500 border-blue-400'
    },
    rose: {
      iconBg: 'bg-rose-50 text-rose-600',
      activeBorder: 'ring-2 ring-rose-500 border-rose-400'
    }
  };

  const currentAccent = accentClasses[accent] || accentClasses.gold;

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.15 }}
      onClick={onClick}
      className={`relative bg-white border rounded-2xl p-5 shadow-sm hover:shadow-md transition-all font-['Montserrat',sans-serif] ${
        onClick ? 'cursor-pointer' : ''
      } ${
        isActive
          ? currentAccent.activeBorder
          : 'border-[#EDE7DD]'
      }`}
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#6B6560] uppercase tracking-wider">
            {label}
          </p>
          <h3 className="text-2xl font-bold text-[#14120F] font-['Playfair_Display',serif] mt-1">
            {value}
          </h3>
          {subtext && (
            <p className="text-xs text-[#6B6560] mt-1 flex items-center gap-1">
              {subtext}
            </p>
          )}
        </div>
        <div
          className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${currentAccent.iconBg}`}
        >
          {icon}
        </div>
      </div>
    </motion.div>
  );
});
