import { useEffect, useState } from 'react';
import { Calendar, Clock, DollarSign, FileText } from 'lucide-react';
import { formatCurrency, getTodayISO } from '../../utils/formatters';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';

export function WorkDayModal({ isOpen, onClose, onSubmit, initialData = null }) {
  const [form, setForm] = useState({
    work_date: getTodayISO(),
    gross_earnings: '',
    hours_worked: '',
    notes: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialData) {
      setForm({
        work_date: initialData.work_date || getTodayISO(),
        gross_earnings: String(initialData.gross_earnings ?? ''),
        hours_worked: String(initialData.hours_worked ?? ''),
        notes: initialData.notes || '',
      });
    } else {
      setForm({
        work_date: getTodayISO(),
        gross_earnings: '',
        hours_worked: '',
        notes: '',
      });
    }
  }, [isOpen, initialData]);

  const gross = Number(form.gross_earnings) || 0;
  const hours = Number(form.hours_worked) || 0;
  const hourlyPreview = hours > 0 ? gross / hours : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.work_date || form.gross_earnings === '') {
      setError('Preencha a data e o total apurado no dia.');
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        work_date: form.work_date,
        gross_earnings: Number(form.gross_earnings),
        hours_worked: Number(form.hours_worked || 0),
        notes: form.notes.trim(),
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Erro ao salvar dia trabalhado.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Editar dia trabalhado' : 'Registrar dia de corrida'}
      subtitle="Preenchimento rápido do faturamento bruto e horas rodadas."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Data do trabalho"
            type="date"
            leftIcon={Calendar}
            value={form.work_date}
            onChange={(e) => setForm((f) => ({ ...f, work_date: e.target.value }))}
            required
          />

          <Input
            label="Total apurado (R$)"
            type="number"
            step="0.01"
            min="0"
            placeholder="Ex: 320.00"
            leftIcon={DollarSign}
            value={form.gross_earnings}
            onChange={(e) => setForm((f) => ({ ...f, gross_earnings: e.target.value }))}
            required
          />
        </div>

        <Input
          label="Horas trabalhadas"
          type="number"
          step="0.5"
          min="0"
          max="24"
          placeholder="Ex: 8.5"
          leftIcon={Clock}
          hint="Use decimais para minutos (ex: 8.5 = 8h 30m)"
          value={form.hours_worked}
          onChange={(e) => setForm((f) => ({ ...f, hours_worked: e.target.value }))}
        />

        {gross > 0 && hours > 0 && (
          <div className="flex items-center justify-between rounded-xl bg-canvas px-4 py-3 text-sm">
            <span className="text-graphite-600">Média estimada por hora</span>
            <strong className="text-graphite font-bold tabular-nums-money">
              {formatCurrency(hourlyPreview)}/h
            </strong>
          </div>
        )}

        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 text-sm font-medium text-graphite">
            <FileText className="h-4 w-4 text-graphite-400" />
            Observações (opcional)
          </label>
          <textarea
            rows={2}
            placeholder="Ex: Movimento forte no aeroporto pela manhã, chuva à noite..."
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
            {initialData ? 'Salvar alterações' : 'Salvar dia'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
