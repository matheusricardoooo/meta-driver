const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export function formatCurrency(value) {
  const num = Number(value || 0);
  return currencyFormatter.format(Number.isFinite(num) ? num : 0);
}

export function formatCompactCurrency(value) {
  const num = Number(value || 0);
  if (Math.abs(num) >= 1000) {
    return `R$ ${(num / 1000).toFixed(1).replace('.', ',')}k`;
  }
  return `R$ ${Math.round(num)}`;
}

export function formatHours(value) {
  const num = Number(value || 0);
  if (!Number.isFinite(num) || num <= 0) return '0h';
  const whole = Math.floor(num);
  const mins = Math.round((num - whole) * 60);
  if (mins === 0) return `${whole}h`;
  return `${whole}h ${String(mins).padStart(2, '0')}m`;
}

export function formatDateBR(isoDate) {
  if (!isoDate) return '-';
  const [year, month, day] = String(isoDate).split('T')[0].split('-');
  if (!year || !month || !day) return isoDate;
  return `${day}/${month}/${year}`;
}

export function formatShortDate(isoDate) {
  if (!isoDate) return '';
  const [, month, day] = String(isoDate).split('T')[0].split('-');
  if (!month || !day) return isoDate;
  return `${day}/${month}`;
}

export function formatWeekdayShort(isoDate) {
  if (!isoDate) return '';
  const [year, month, day] = String(isoDate).split('-').map(Number);
  const date = new Date(year, month - 1, day, 12, 0, 0);
  const label = date.toLocaleDateString('pt-BR', { weekday: 'short' });
  return label.replace('.', '');
}

export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getWeekBoundsISO() {
  const now = new Date();
  const day = now.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMonday, 12);
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6, 12);
  const toISO = (dt) =>
    `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
      dt.getDate()
    ).padStart(2, '0')}`;
  return { startDate: toISO(start), endDate: toISO(end) };
}

export function getMonthBoundsISO() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1, 12);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 12);
  const toISO = (dt) =>
    `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
      dt.getDate()
    ).padStart(2, '0')}`;
  return { startDate: toISO(start), endDate: toISO(end) };
}

export function formatPercent(value) {
  const num = Number(value || 0);
  const sign = num > 0 ? '+' : '';
  return `${sign}${num.toFixed(1).replace('.', ',')}%`;
}
