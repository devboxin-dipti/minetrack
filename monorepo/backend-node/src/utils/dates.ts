/** ISO date YYYY-MM-DD helpers (UTC calendar day). */

export function addDaysIso(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return dt.toISOString().slice(0, 10);
}

export function previousDayIso(isoDate: string): string {
  return addDaysIso(isoDate, -1);
}
