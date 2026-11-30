import React from 'react';
import { PackageOpen } from 'lucide-react';

export const EmptyState = ({
  icon,
  title,
  description,
  actionLabel,
  onAction
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center p-12 bg-white border border-dashed border-[#DDD7CC] rounded-2xl my-6 font-['Montserrat',sans-serif]">
      <div className="w-14 h-14 rounded-2xl bg-[#EDE7DD] text-[#D1A743] flex items-center justify-center mb-4">
        {icon || <PackageOpen className="w-7 h-7" />}
      </div>
      <h3 className="text-lg font-bold text-[#14120F] font-['Playfair_Display',serif] mb-1">
        {title}
      </h3>
      <p className="text-sm text-[#6B6560] max-w-sm mb-6">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#14120F] hover:bg-[#2A2620] text-[#FAF7F2] shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#D1A743] focus:ring-offset-2"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
