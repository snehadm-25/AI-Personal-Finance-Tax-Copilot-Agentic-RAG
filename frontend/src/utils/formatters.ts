/**
 * Centralized formatting utilities for currency, dates, percentages, and budget utilization.
 */

export const getCurrencySymbol = (code: string = 'USD'): string => {
  switch (code.toUpperCase()) {
    case 'INR':
      return '₹';
    case 'EUR':
      return '€';
    case 'GBP':
      return '£';
    case 'USD':
    default:
      return '$';
  }
};

/**
 * Consistently formats currency across all components.
 * e.g., formatCurrency(84000, '$') => "$84,000"
 * e.g., formatCurrency(-2960, '$') => "-$2,960"
 */
export const formatCurrency = (
  amount: number | null | undefined,
  currencySymbol: string = '$',
  decimals: number = 0
): string => {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return `${currencySymbol}0`;
  }

  const isNegative = amount < 0;
  const absAmount = Math.abs(amount);

  const formattedNum = absAmount.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return isNegative ? `-${currencySymbol}${formattedNum}` : `${currencySymbol}${formattedNum}`;
};

/**
 * Formats ISO date string (YYYY-MM-DD) or Date object into human readable string.
 * e.g., formatDate("2026-08-18") => "18 Aug 2026"
 */
export const formatDate = (dateInput: string | Date | null | undefined): string => {
  if (!dateInput) return 'N/A';

  try {
    const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    if (isNaN(d.getTime())) {
      // Fallback for string dates if Date parsing has timezone shift issues
      const parts = String(dateInput).split('T')[0].split('-');
      if (parts.length === 3) {
        const year = parts[0];
        const monthIdx = parseInt(parts[1], 10) - 1;
        const day = parseInt(parts[2], 10);
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return `${day} ${months[monthIdx] || ''} ${year}`;
      }
      return String(dateInput);
    }

    return d.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return String(dateInput);
  }
};

/**
 * Formats percentage value.
 * e.g., formatPercentage(61.84) => "61.8%"
 */
export const formatPercentage = (val: number | null | undefined, decimals: number = 1): string => {
  if (val === null || val === undefined || isNaN(val)) return '0%';
  return `${val.toFixed(decimals)}%`;
};

/**
 * Standardizes budget utilization labels per Requirement 7 & 22.
 * Returns clear labels such as "80% utilized", "110% utilized • Over budget by $200", or "56% utilized • $880 remaining".
 */
export const formatBudgetStatus = (
  spent: number,
  limit: number,
  currencySymbol: string = '$'
) => {
  if (limit <= 0) {
    return {
      percentage: 0,
      isOver: false,
      utilizedLabel: '0% utilized',
      remainingText: `${currencySymbol}0 remaining`,
      badgeText: '0% utilized',
    };
  }

  const percentage = Math.round((spent / limit) * 100);
  const remaining = limit - spent;
  const isOver = remaining < 0;
  const overAmount = Math.abs(remaining);

  if (isOver) {
    return {
      percentage,
      isOver: true,
      utilizedLabel: `${percentage}% utilized`,
      remainingText: `Over budget by ${formatCurrency(overAmount, currencySymbol)}`,
      badgeText: `${percentage}% utilized • Over by ${formatCurrency(overAmount, currencySymbol)}`,
    };
  }

  return {
    percentage,
    isOver: false,
    utilizedLabel: `${percentage}% utilized`,
    remainingText: `${formatCurrency(remaining, currencySymbol)} remaining`,
    badgeText: `${percentage}% utilized • ${formatCurrency(remaining, currencySymbol)} remaining`,
  };
};
