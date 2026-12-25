import {
  Building2,
  Car,
  CreditCard,
  Droplets,
  FileSpreadsheet,
  Fuel,
  MoreHorizontal,
  ParkingSquare,
  Phone,
  Receipt,
  ShieldCheck,
  Utensils,
  Wrench,
} from 'lucide-react';

export const EXPENSE_CATEGORIES = [
  { value: 'combustivel', label: 'Combustível', icon: Fuel },
  { value: 'alimentacao', label: 'Alimentação', icon: Utensils },
  { value: 'manutencao', label: 'Manutenção', icon: Wrench },
  { value: 'lavagem', label: 'Lavagem', icon: Droplets },
  { value: 'pedagio', label: 'Pedágio', icon: Receipt },
  { value: 'estacionamento', label: 'Estacionamento', icon: ParkingSquare },
  { value: 'outros', label: 'Outros', icon: MoreHorizontal },
];

export const EXPENSE_CATEGORY_MAP = Object.fromEntries(
  EXPENSE_CATEGORIES.map((item) => [item.value, item])
);

export const COMMITMENT_CATEGORIES = [
  { value: 'veiculo', label: 'Veículo / Aluguel', icon: Car },
  { value: 'seguro', label: 'Seguro', icon: ShieldCheck },
  { value: 'impostos', label: 'IPVA / Impostos', icon: FileSpreadsheet },
  { value: 'cartao', label: 'Fatura de Cartão', icon: CreditCard },
  { value: 'moradia', label: 'Contas da Casa', icon: Building2 },
  { value: 'telefonia', label: 'Celular / Internet', icon: Phone },
  { value: 'manutencao', label: 'Manutenção Programada', icon: Wrench },
  { value: 'outros', label: 'Outros', icon: MoreHorizontal },
];

export const COMMITMENT_CATEGORY_MAP = Object.fromEntries(
  COMMITMENT_CATEGORIES.map((item) => [item.value, item])
);

export const COMMITMENT_RECURRENCES = [
  { value: 'once', label: 'Pagamento único' },
  { value: 'weekly', label: 'Semanal' },
  { value: 'monthly', label: 'Mensal' },
  { value: 'yearly', label: 'Anual' },
];

export const COMMITMENT_RECURRENCE_MAP = Object.fromEntries(
  COMMITMENT_RECURRENCES.map((item) => [item.value, item.label])
);

export const GOAL_PERIOD_OPTIONS = [
  { value: 'weekly', label: 'Semanal' },
  { value: 'monthly', label: 'Mensal' },
  { value: 'custom', label: 'Período personalizado' },
];
