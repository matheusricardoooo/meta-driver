import { useEffect, useState } from 'react';
import { Calendar, Clock, DollarSign, Fuel, Sparkles, Target } from 'lucide-react';
import { GOAL_PERIOD_OPTIONS } from '../../constants/categories';
import { formatCurrency, getMonthBoundsISO, getWeekBoundsISO } from '../../utils/formatters';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';

export function GoalWizardModal({ isOpen, onClose, onSubmit, initialData = null }) {
  const defaultWeek = getWeekBoundsISO();
  const [form, setForm] = useState({
    name: '',
    daily_target: '300',
    daily_fuel_estimate: '70',
    work_days_per_week: 6,
    work_hours_per_day: '8',
    period_type: 'weekly',
    start_date: defaultWeek.startDate,
    end_date: defaultWeek.endDate,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialData) {
      setForm({
        name: initialData.name || '',
        daily_target: String(initialData.daily_target ?? '300'),
        daily_fuel_estimate: String(initialData.daily_fuel_estimate ?? '70'),
        work_days_per_week: Number(initialData.work_days_per_week ?? 6),
        work_hours_per_day: String(initialData.work_hours_per_day ?? '8'),
        period_type: initialData.period_type || 'weekly',
        start_date: initialData.start_date || defaultWeek.startDate,
        end_date: initialData.end_date || defaultWeek.endDate,
      });
    } else {
      const week = getWeekBoundsISO();
      setForm({
        name: '',
        daily_target: '300',
        daily_fuel_estimate: '70',
        work_days_per_week: 6,
        work_hours_per_day: '8',
        period_type: 'weekly',
        start_date: week.startDate,
        end_date: week.endDate,
      });
    }
  }, [isOpen, initialData]);

  const handlePeriodChange = (periodType) => {
    if (periodType === 'weekly') {
      const range = getWeekBoundsISO();
      setForm((f) => ({ ...f, period_type: periodType, ...range }));
    } else if (periodType === 'monthly') {
      const range = getMonthBoundsISO();
      setForm((f) => ({ ...f, period_type: periodType, ...range }));
    } else {
      setForm((f) => ({ ...f, period_type: periodType }));
    }
  };

  const dailyTarget = Number(form.daily_target) || 0;
  const dailyFuel = Number(form.daily_fuel_estimate) || 0;
  const daysPerWeek = Number(form.work_days_per_week) || 1;
  const hoursPerDay = Number(form.work_hours_per_day) || 1;

  const weeklyGross = dailyTarget * daysPerWeek;
  const weeklyFuel = dailyFuel * daysPerWeek;
  const weeklyNet = weeklyGross - weeklyFuel;
  const hourlyGoal = hoursPerDay > 0 ? dailyTarget / hoursPerDay : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) {
      setError('Defina um nome para identificar sua meta.');
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        name: form.name.trim(),
        daily_target: dailyTarget,
        daily_fuel_estimate: dailyFuel,
        work_days_per_week: daysPerWeek,
        work_hours_per_day: hoursPerDay,
        period_type: form.period_type,
        start_date: form.start_date,
        end_date: form.end_date,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Não foi possível salvar a meta.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Ajustar meta financeira' : 'Planejar nova meta'}
      subtitle="Responda às perguntas abaixo para montarmos seu plano semanal de faturamento."
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Pergunta 1: Nome da meta */}
        <Input
          label="1. Qual nome você quer dar para esta meta?"
          placeholder="Ex: Meta da Semana, Quitar IPVA, Reserva de Manutenção..."
          leftIcon={Target}
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          required
        />

        {/* Perguntas 2 e 3: Meta diária e combustível */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="2. Quanto irá definir como meta diária? (R$)"
            type="number"
            step="1"
            min="1"
            placeholder="Ex: 300"
            leftIcon={DollarSign}
            value={form.daily_target}
            onChange={(e) => setForm((f) => ({ ...f, daily_target: e.target.value }))}
            required
          />

          <Input
            label="3. Quanto gasta de combustível por dia? (R$)"
            type="number"
            step="1"
            min="0"
            placeholder="Ex: 70"
            leftIcon={Fuel}
            value={form.daily_fuel_estimate}
            onChange={(e) => setForm((f) => ({ ...f, daily_fuel_estimate: e.target.value }))}
            required
          />
        </div>

        {/* Pergunta 4: Dias da semana */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-graphite">
            4. Quantos dias da semana você irá trabalhar?
          </label>
          <div className="grid grid-cols-7 gap-2">
            {[1, 2, 3, 4, 5, 6, 7].map((dayCount) => {
              const active = Number(form.work_days_per_week) === dayCount;
              return (
                <button
                  key={dayCount}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, work_days_per_week: dayCount }))}
                  className={`min-h-[44px] rounded-xl text-sm font-bold transition-all ${
                    active
                      ? 'bg-brand text-graphite shadow-sm ring-2 ring-graphite'
                      : 'bg-canvas text-graphite-600 hover:bg-gray-200/80'
                  }`}
                >
                  {dayCount}d
                </button>
              );
            })}
          </div>
        </div>

        {/* Pergunta 5 e 6: Horas por dia e Período */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="5. Quantas horas irá trabalhar por dia?"
            type="number"
            step="0.5"
            min="1"
            max="24"
            placeholder="Ex: 8"
            leftIcon={Clock}
            value={form.work_hours_per_day}
            onChange={(e) => setForm((f) => ({ ...f, work_hours_per_day: e.target.value }))}
            required
          />

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-graphite">
              6. Período da meta
            </label>
            <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-canvas p-1">
              {GOAL_PERIOD_OPTIONS.map((opt) => {
                const active = form.period_type === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handlePeriodChange(opt.value)}
                    className={`rounded-lg py-2 px-2 text-xs font-semibold transition-all ${
                      active ? 'bg-graphite text-white shadow-sm' : 'text-graphite-600 hover:text-graphite'
                    }`}
                  >
                    {opt.value === 'custom' ? 'Outro' : opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Data inicial"
            type="date"
            leftIcon={Calendar}
            value={form.start_date}
            onChange={(e) => setForm((f) => ({ ...f, start_date: e.target.value }))}
            required
          />
          <Input
            label="Data final"
            type="date"
            leftIcon={Calendar}
            value={form.end_date}
            onChange={(e) => setForm((f) => ({ ...f, end_date: e.target.value }))}
            required
          />
        </div>

        {/* Painel de projeção em tempo real */}
        <div className="rounded-2xl bg-graphite p-4 text-white space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand">
            <Sparkles className="h-4 w-4" />
            Projeção automática da sua meta
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums-money">
            <div>
              <p className="text-[11px] text-white/60">Faturamento / sem.</p>
              <p className="mt-0.5 text-sm font-bold text-white">{formatCurrency(weeklyGross)}</p>
            </div>
            <div>
              <p className="text-[11px] text-white/60">Combustível / sem.</p>
              <p className="mt-0.5 text-sm font-bold text-red-300">{formatCurrency(weeklyFuel)}</p>
            </div>
            <div>
              <p className="text-[11px] text-white/60">Saldo est. / sem.</p>
              <p className="mt-0.5 text-sm font-bold text-emerald-300">
                {formatCurrency(weeklyNet)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-white/60">Ritmo necessário</p>
              <p className="mt-0.5 text-sm font-bold text-brand">
                {formatCurrency(hourlyGoal)}/h
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-1">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" loading={saving}>
            {initialData ? 'Atualizar meta' : 'Criar meta'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
