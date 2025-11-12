export function formatNumber(number) {
  if (!number || typeof number !== 'string') {
    return null;
  }

  const cleanedNumber = number.replace(/[^0-9+]/g, '');

  if (cleanedNumber.startsWith('+') && cleanedNumber.length > 12) {
    return cleanedNumber;
  }

  const digitsOnly = cleanedNumber.replace('+', '');

  if (digitsOnly.length <= 11) {
    return `+55${digitsOnly}`;
  }

  return digitsOnly;
}
