// Accepts a CNIC with or without dashes and returns its 13 digits, or null.
export function normalizeCnic(input: string): string | null {
  const digits = input.replace(/\D/g, '');
  return /^[1-9]\d{12}$/.test(digits) ? digits : null;
}

export function formatCnic(digits: string): string {
  return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
}
