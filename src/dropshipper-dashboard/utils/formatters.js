export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount || 0);
};

export const formatDate = (dateString) => {
  try {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(date);
  } catch {
    return dateString;
  }
};

export const formatDateTime = (dateString) => {
  try {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  } catch {
    return dateString;
  }
};

export const calculateMargin = (dropshipPrice, retailPrice) => {
  const dPrice = Number(dropshipPrice) || 0;
  const rPrice = Number(retailPrice) || 0;
  const profit = Math.max(0, rPrice - dPrice);
  const percentage = rPrice > 0 ? Math.round((profit / rPrice) * 100) : 0;
  return { profit, percentage };
};

export const calculateDeliveryDate = (estimatedDaysStr) => {
  const match = String(estimatedDaysStr || '').match(/\d+/);
  const daysToAdd = match ? Math.max(1, parseInt(match[0], 10)) : 3;
  const d = new Date();
  d.setDate(d.getDate() + daysToAdd);
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short'
  }).format(d);
};
