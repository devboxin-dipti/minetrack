/** Display dates in DD/MM/YYYY (India). */

export function formatIn(iso: string): string {
  const [y, m, d] = iso.split('-');
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

export function parseIn(ddmmyyyy: string): string | null {
  const p = ddmmyyyy.trim().split(/[/.\-]/);
  if (p.length !== 3) return null;
  const [d, m, y] = p;
  if (d.length !== 2 || m.length !== 2 || y.length !== 4) return null;
  return `${y}-${m}-${d}`;
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}
