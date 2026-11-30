import React from 'react';
import { Clock, CheckCircle2, Truck, PackageCheck, XCircle } from 'lucide-react';

const STATUS_CONFIGS = {
  pending: {
    label: 'Pending Approval',
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
    dot: 'bg-amber-500 animate-pulse',
    icon: Clock
  },
  approved: {
    label: 'Approved',
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    border: 'border-emerald-200',
    dot: 'bg-emerald-500',
    icon: CheckCircle2
  },
  shipped: {
    label: 'Shipped',
    bg: 'bg-blue-50',
    text: 'text-blue-800',
    border: 'border-blue-200',
    dot: 'bg-blue-500',
    icon: Truck
  },
  delivered: {
    label: 'Delivered',
    bg: 'bg-teal-50',
    text: 'text-teal-800',
    border: 'border-teal-200',
    dot: 'bg-teal-500',
    icon: PackageCheck
  },
  rejected: {
    label: 'Rejected',
    bg: 'bg-rose-50',
    text: 'text-rose-800',
    border: 'border-rose-200',
    dot: 'bg-rose-500',
    icon: XCircle
  }
};

export const StatusBadge = React.memo(({ status, size = 'md' }) => {
  const config = STATUS_CONFIGS[status] || STATUS_CONFIGS.pending;
  const IconComponent = config.icon;
  const iconClass = size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full border transition-colors ${
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'
      } ${config.bg} ${config.text} ${config.border}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      <IconComponent className={iconClass} />
      <span>{config.label}</span>
    </span>
  );
});

export const StockBadge = React.memo(({ status, count }) => {
  const stockConfig = {
    in_stock: {
      label: count != null ? `In Stock (${count})` : 'In Stock',
      bg: 'bg-emerald-50',
      text: 'text-emerald-800',
      border: 'border-emerald-200'
    },
    low_stock: {
      label: count != null ? `Low Stock (${count})` : 'Low Stock',
      bg: 'bg-amber-50',
      text: 'text-amber-800',
      border: 'border-amber-200'
    },
    out_of_stock: {
      label: 'Out of Stock',
      bg: 'bg-rose-50',
      text: 'text-rose-800',
      border: 'border-rose-200'
    }
  };

  const current = stockConfig[status] || stockConfig.in_stock;

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${current.bg} ${current.text} ${current.border}`}
    >
      {current.label}
    </span>
  );
});
