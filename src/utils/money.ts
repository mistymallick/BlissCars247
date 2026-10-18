// 1450 -> "PKR 1,450"; -650 -> "-PKR 650". Rupees are whole numbers here.
export function formatPkr(amount: number): string {
  const digits = String(Math.round(Math.abs(amount))).replace(
    /\B(?=(\d{3})+(?!\d))/g,
    ',',
  );
  return `${amount < 0 ? '-' : ''}PKR ${digits}`;
}
