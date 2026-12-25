import { AppError } from '../middlewares/errorHandler.js';

export const EXPENSE_CATEGORIES = [
  'combustivel',
  'alimentacao',
  'manutencao',
  'lavagem',
  'pedagio',
  'estacionamento',
  'outros',
];

export const COMMITMENT_CATEGORIES = [
  'veiculo',
  'seguro',
  'impostos',
  'cartao',
  'moradia',
  'telefonia',
  'manutencao',
  'outros',
];

export const COMMITMENT_RECURRENCES = ['once', 'weekly', 'monthly', 'yearly'];
export const GOAL_PERIOD_TYPES = ['weekly', 'monthly', 'custom'];

export function isValidISODate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export function assertRequiredString(value, fieldLabel) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new AppError(`O campo "${fieldLabel}" é obrigatório.`, 400);
  }
  return value.trim();
}

export function assertNumber(value, fieldLabel, { min = null, max = null } = {}) {
  const parsed = Number(value);
  if (Number.isNaN(parsed) || !Number.isFinite(parsed)) {
    throw new AppError(`O campo "${fieldLabel}" deve ser um número válido.`, 400);
  }
  if (min !== null && parsed < min) {
    throw new AppError(`O campo "${fieldLabel}" deve ser no mínimo ${min}.`, 400);
  }
  if (max !== null && parsed > max) {
    throw new AppError(`O campo "${fieldLabel}" deve ser no máximo ${max}.`, 400);
  }
  return parsed;
}

export function assertDate(value, fieldLabel) {
  if (!isValidISODate(value)) {
    throw new AppError(`O campo "${fieldLabel}" deve estar no formato AAAA-MM-DD.`, 400);
  }
  return value;
}

export function assertEnum(value, allowed, fieldLabel) {
  if (!allowed.includes(value)) {
    throw new AppError(
      `Valor inválido para "${fieldLabel}". Permitidos: ${allowed.join(', ')}.`,
      400
    );
  }
  return value;
}
