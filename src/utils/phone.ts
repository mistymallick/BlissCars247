export const PK_COUNTRY_CODE = '+92';

// Accepts 03XXXXXXXXX, 3XXXXXXXXX, 923XXXXXXXXX or +923XXXXXXXXX and returns
// the 10-digit national number (3XXXXXXXXX), or null if it is not a PK mobile.
export function normalizePkMobile(input: string): string | null {
  let digits = input.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('92')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return /^3\d{9}$/.test(digits) ? digits : null;
}

export function formatPkMobile(national: string): string {
  return `${PK_COUNTRY_CODE} ${national.slice(0, 3)} ${national.slice(3)}`;
}
