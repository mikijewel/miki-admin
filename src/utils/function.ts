import type { Address } from 'src/types/order';

export const isNil = (value: any) => value == null; // value === undefined || value === null
export const isBlankOrNil = (value: any) => isNil(value) || value === '';

export const snakeCaseToWords = (value?: string) => {
  if (isBlankOrNil(value)) {
    return '';
  }

  if (typeof value !== 'string') return value;

  return value
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

export function isUrl(url: string) {
  try {
    // eslint-disable-next-line no-new
    new URL(url);
    return true;
  } catch (e) {
    return false;
  }
}

export const colorCode = (color: string) => {
  if (color === 'diamond') {
    return '#333333;';
  }
  return color;
};

export const formatAmount = (currency: string, amount: number = 0) => {
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount);
};
export const formatAddress = ({
  address1,
  address2,
  country,
  city,
  state,
  pincode,
}: Address): string => {
  const parts = [address1, address2, city, state, country, pincode].filter(Boolean);
  return parts.join(', ');
};

// Add this utility function to your code
export const formatCurrencyAmount = (currency: string, amount: number) => {
  if (currency === 'INR') {
    return `₹${amount.toLocaleString('en-IN')}`;
  }
  return `$${amount.toLocaleString()}`;
};

export const truncateText = (text: string, maxLength: number = 70): string => {
  if (typeof text !== 'string') return text;
  if (text.length <= maxLength) return text;
  return `${text.substring(0, maxLength)}...`;
};


export const convertAmountToDisplay = (amount: number) => {
  if (typeof amount !== 'number' || Number.isNaN(amount)) {
    return 0;
  }
  return amount / 100;
};