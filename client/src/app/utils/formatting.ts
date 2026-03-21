import { format, formatDistanceToNow, isToday, isTomorrow, isYesterday } from 'date-fns';
import { ro } from 'date-fns/locale';

/**
 * Formatting utilities for consistent data display
 */

export const formatCurrency = (amount: number, currency: string = 'RON'): string => {
  return `${amount.toFixed(2)} ${currency}`;
};

export const formatCurrencyCompact = (amount: number, currency: string = 'RON'): string => {
  return `${Math.round(amount)} ${currency}`;
};

export const formatDate = (date: Date | string, formatStr: string = 'dd MMM yyyy'): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return format(dateObj, formatStr, { locale: ro });
};

export const formatTime = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return format(dateObj, 'HH:mm', { locale: ro });
};

export const formatDateTime = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return format(dateObj, 'dd MMM yyyy, HH:mm', { locale: ro });
};

export const formatRelativeTime = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  if (isToday(dateObj)) {
    return `Astăzi la ${formatTime(dateObj)}`;
  }
  
  if (isTomorrow(dateObj)) {
    return `Mâine la ${formatTime(dateObj)}`;
  }
  
  if (isYesterday(dateObj)) {
    return `Ieri la ${formatTime(dateObj)}`;
  }
  
  return formatDateTime(dateObj);
};

export const formatTimeAgo = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return formatDistanceToNow(dateObj, { addSuffix: true, locale: ro });
};

export const formatDuration = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  
  if (hours === 0) return `${mins} min`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}min`;
};

export const formatPhoneNumber = (phone: string): string => {
  const cleaned = phone.replace(/\D/g, '');
  
  if (cleaned.startsWith('40')) {
    return `+${cleaned.slice(0, 2)} ${cleaned.slice(2, 5)} ${cleaned.slice(5, 8)} ${cleaned.slice(8)}`;
  }
  
  if (cleaned.startsWith('0')) {
    return `+40 ${cleaned.slice(1, 4)} ${cleaned.slice(4, 7)} ${cleaned.slice(7)}`;
  }
  
  return phone;
};

export const formatPercentage = (value: number, decimals: number = 1): string => {
  return `${value.toFixed(decimals)}%`;
};

export const formatNumber = (value: number, decimals: number = 0): string => {
  return value.toLocaleString('ro-RO', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
};

export const formatRating = (rating: number): string => {
  return rating.toFixed(1);
};

export const truncateText = (text: string, maxLength: number = 100): string => {
  if (text.length <= maxLength) return text;
  return `${text.substring(0, maxLength)}...`;
};

export const capitalizeFirst = (text: string): string => {
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
};

export const formatBookingStatus = (status: string): string => {
  const statusMap: Record<string, string> = {
    pending: 'În așteptare',
    confirmed: 'Confirmat',
    completed: 'Completat',
    cancelled: 'Anulat',
    'in-progress': 'În desfășurare'
  };
  
  return statusMap[status] || capitalizeFirst(status);
};

export const formatPaymentStatus = (status: string): string => {
  const statusMap: Record<string, string> = {
    pending: 'În așteptare',
    paid: 'Plătit',
    refunded: 'Rambursat',
    failed: 'Eșuat'
  };
  
  return statusMap[status] || capitalizeFirst(status);
};
