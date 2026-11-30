import React from 'react';

export const ProductCardSkeleton = () => {
  return (
    <div className="bg-white border border-[#EDE7DD] rounded-2xl overflow-hidden p-4 shadow-sm animate-pulse">
      <div className="aspect-[4/3] rounded-xl bg-[#EDE7DD] mb-4" />
      <div className="h-4 bg-[#EDE7DD] rounded-md w-2/3 mb-2" />
      <div className="h-3 bg-[#EDE7DD] rounded-md w-1/3 mb-4" />
      <div className="flex items-center justify-between pt-2 border-t border-[#EDE7DD]">
        <div className="h-5 bg-[#EDE7DD] rounded-md w-20" />
        <div className="h-8 bg-[#EDE7DD] rounded-xl w-24" />
      </div>
    </div>
  );
};

export const OrderRowSkeleton = () => {
  return (
    <div className="flex items-center justify-between p-4 border-b border-[#EDE7DD] animate-pulse">
      <div className="flex items-center gap-3 w-1/4">
        <div className="w-12 h-12 rounded-xl bg-[#EDE7DD] shrink-0" />
        <div className="space-y-1.5 flex-1">
          <div className="h-3.5 bg-[#EDE7DD] rounded w-3/4" />
          <div className="h-2.5 bg-[#EDE7DD] rounded w-1/2" />
        </div>
      </div>
      <div className="h-3.5 bg-[#EDE7DD] rounded w-24" />
      <div className="h-3.5 bg-[#EDE7DD] rounded w-20" />
      <div className="h-6 bg-[#EDE7DD] rounded-full w-28" />
      <div className="h-8 bg-[#EDE7DD] rounded-xl w-16" />
    </div>
  );
};
