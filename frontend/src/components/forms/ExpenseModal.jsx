import { useEffect, useState } from 'react';
import { Calendar, DollarSign, Tag } from 'lucide-react';
import { EXPENSE_CATEGORIES } from '../../constants/categories';
import { formatDateBR, getTodayISO } from '../../utils/formatters';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';

export function ExpenseModal({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  workDays = [],
}) {
  const [form, setForm] = useState({
    description: '',
    category: 'combustivel',
    amount: '',
    expense_date: getTodayISO(),
    work_day_id: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialData) {
      setForm({
        description: initialData.description || '',
        category: initialData.category || 'combustivel',
        amount: String(initialData.amount ?? ''),
        expense_date: initialData.expense_date || getTodayISO(),
        work_day_id: initialData.work_day_id || '',
      });
    } else {
      setForm({
        description: '',
        category: 'combustivel',
        amount: '',
        expense_date: getTodayISO(),
        work_day_id: '',
      });
    }
  }, [isOpen, initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.description.trim() || !form.amount) {
      setError('Informe com o que você gastou e o valor da despesa.');
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        description: form.description.trim(),
        category: form.category,
        amount: Number(form.amount),
        expense_date: form.expense_date,
        work_day_id: form.work_day_id || null,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Erro ao salvar despesa.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Editar despesa' : 'Registrar despesa do dia'}
      subtitle="Anote exatamente com o que gastou para manter seu lucro real atualizado."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        <Input
          label="Com o que você gastou?"
          placeholder="Ex: Abastecimento etanol posto Shell, Almoço, Troca de óleo..."
          leftIcon={Tag}
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          required
        />

        <div className="space-y-2">
          <label className="block text-sm font-medium text-graphite">Categoria</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {EXPENSE_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const selected = form.category === cat.value;
              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, category: cat.value }))}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all text-left ${
                    selected
                      ? 'border-graphite bg-graphite text-white shadow-sm'
                      : 'border-gray-200 bg-white text-graphite hover:bg-canvas'
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${selected ? 'text-brand' : 'text-graphite-500'}`} />
                  <span className="truncate">{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Valor (R$)"
            type="number"
            step="0.01"
            min="0.01"
            placeholder="Ex: 85.50"
            leftIcon={DollarSign}
            value={form.amount}
            onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
            required
          />

          <Input
            label="Data da despesa"
            type="date"
            leftIcon={Calendar}
            value={form.expense_date}
            onChange={(e) => setForm((f) => ({ ...f, expense_date: e.target.value }))}
            required
          />
        </div>

        {workDays.length > 0 && (
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-graphite">
              Vincular a um dia trabalhado (opcional)
            </label>
            <select
              value={form.work_day_id}
              onChange={(e) => setForm((f) => ({ ...f, work_day_id: e.target.value }))}
              className="w-full min-h-[44px] rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-graphite focus:border-graphite focus:outline-none focus:ring-4 focus:ring-brand/25"
            >
              <option value="">Automático pela data da despesa</option>
              {workDays.slice(0, 20).map((day) => (
                <option key={day.id} value={day.id}>
                  {formatDateBR(day.work_date)} — Faturado R$ {Number(day.gross_earnings).toFixed(2)}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" loading={saving}>
            {initialData ? 'Salvar alterações' : 'Registrar despesa'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
