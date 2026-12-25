/**
 * Utilitários de data seguros contra deslocamento de fuso horário (trabalha com YYYY-MM-DD).
 */

export function formatISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayISO() {
  return formatISODate(new Date());
}

export function parseISODate(dateStr) {
  const [year, month, day] = String(dateStr).split('-').map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export function addDays(dateStr, days) {
  const date = parseISODate(dateStr);
  date.setDate(date.getDate() + days);
  return formatISODate(date);
}

export function addMonths(dateStr, months) {
  const date = parseISODate(dateStr);
  const originalDay = date.getDate();
  date.setMonth(date.getMonth() + months);
  if (date.getDate() < originalDay) {
    date.setDate(0);
  }
  return formatISODate(date);
}

export function diffInDaysInclusive(startStr, endStr) {
  const start = parseISODate(startStr);
  const end = parseISODate(endStr);
  const diffMs = end.getTime() - start.getTime();
  return Math.max(1, Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1);
}

/**
 * Retorna segunda-feira a domingo da semana contendo referenceDateISO.
 */
export function getWeekRange(referenceDateISO = getTodayISO()) {
  const date = parseISODate(referenceDateISO);
  const dayOfWeek = date.getDay(); // 0 = domingo, 1 = segunda, ...
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  const start = new Date(date);
  start.setDate(date.getDate() + diffToMonday);

  const end = new Date(start);
  end.setDate(start.getDate() + 6);

  return {
    startDate: formatISODate(start),
    endDate: formatISODate(end),
  };
}

/**
 * Retorna o primeiro e o último dia do mês contendo referenceDateISO.
 */
export function getMonthRange(referenceDateISO = getTodayISO()) {
  const date = parseISODate(referenceDateISO);
  const start = new Date(date.getFullYear(), date.getMonth(), 1, 12, 0, 0, 0);
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0, 12, 0, 0, 0);
  return {
    startDate: formatISODate(start),
    endDate: formatISODate(end),
  };
}

/**
 * Retorna o período imediatamente anterior com a mesma duração.
 */
export function getPreviousRange(startDate, endDate) {
  const span = diffInDaysInclusive(startDate, endDate);
  const prevEnd = addDays(startDate, -1);
  const prevStart = addDays(prevEnd, -(span - 1));
  return {
    startDate: prevStart,
    endDate: prevEnd,
  };
}

/**
 * Gera lista contínua de datas YYYY-MM-DD entre startDate e endDate (inclusive).
 */
export function enumerateDates(startDate, endDate) {
  const result = [];
  let cursor = startDate;
  let guard = 0;
  while (cursor <= endDate && guard < 400) {
    result.push(cursor);
    cursor = addDays(cursor, 1);
    guard += 1;
  }
  return result;
}
