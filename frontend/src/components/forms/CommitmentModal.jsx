import { useEffect, useState } from 'react';
import { Calendar, DollarSign, FileText } from 'lucide-react';
import { COMMITMENT_CATEGORIES, COMMITMENT_RECURRENCES } from '../../constants/categories';
import { getTodayISO } from '../../utils/formatters';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { Select } from '../ui/Select';

export function CommitmentModal({ isOpen, onClose, onSubmit, initialData = null }) {
  const [form, setForm] = useState({
    description: '',
    category: 'veiculo',
    amount: '',
    due_date: getTodayISO(),
    recurrence: 'monthly',
    status: 'pending',
    notes: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialData) {
      setForm({
        description: initialData.description || '',
        category: initialData.category || 'outros',
        amount: String(initialData.amount ?? ''),
        due_date: initialData.due_date || getTodayISO(),
        recurrence: initialData.recurrence || 'monthly',
        status: initialData.status || 'pending',
        notes: initialData.notes || '',
      });
    } else {
      setForm({
        description: '',
        category: 'veiculo',
        amount: '',
        due_date: getTodayISO(),
        recurrence: 'monthly',
        status: 'pending',
        notes: '',
      });
    }
  }, [isOpen, initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.description.trim() || !form.amount || !form.due_date) {
      setError('Preencha a descrição, valor e data de vencimento.');
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        description: form.description.trim(),
        category: form.category,
        amount: Number(form.amount),
        due_date: form.due_date,
        recurrence: form.recurrence,
        status: form.status,
        notes: form.notes.trim(),
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Erro ao salvar compromisso financeiro.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Editar compromisso' : 'Novo compromisso financeiro'}
      subtitle="Cadastre contas mensais, faturas, parcelas do veículo e seguros."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        <Input
          label="Descrição do compromisso"
          placeholder="Ex: Aluguel semanal do carro, Seguro auto, Fatura cartão..."
          leftIcon={FileText}
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Categoria"
            value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            options={COMMITMENT_CATEGORIES.map((c) => ({ value: c.value, label: c.label }))}
          />

          <Input
            label="Valor (R$)"
            type="number"
            step="0.01"
            min="0.01"
            placeholder="Ex: 650.00"
            leftIcon={DollarSign}
            value={form.amount}
            onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Data de vencimento"
            type="date"
            leftIcon={Calendar}
            value={form.due_date}
            onChange={(e) => setForm((f) => ({ ...f, due_date: e.target.value }))}
            required
          />

          <Select
            label="Recorrência"
            value={form.recurrence}
            onChange={(e) => setForm((f) => ({ ...f, recurrence: e.target.value }))}
            options={COMMITMENT_RECURRENCES}
          />
        </div>

        <Select
          label="Situação do pagamento"
          value={form.status}
          onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
          options={[
            { value: 'pending', label: 'Pendente' },
            { value: 'paid', label: 'Pago' },
          ]}
        />

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-graphite">Observações (opcional)</label>
          <textarea
            rows={2}
            placeholder="Ex: Parcela 5 de 12, pagamento via Pix..."
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-graphite placeholder:text-graphite-400 focus:border-graphite focus:outline-none focus:ring-4 focus:ring-brand/25"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" loading={saving}>
            {initialData ? 'Salvar alterações' : 'Cadastrar compromisso'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
