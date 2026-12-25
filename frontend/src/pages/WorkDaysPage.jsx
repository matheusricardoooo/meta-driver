import { useCallback, useEffect, useState } from 'react';
import { Car, Clock, Edit3, Plus, Trash2, TrendingUp, Wallet } from 'lucide-react';
import { WorkDayModal } from '../components/forms/WorkDayModal';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { StatCard } from '../components/ui/StatCard';
import { useToast } from '../contexts/ToastContext';
import { workDayService } from '../services/workDayService';
import {
  formatCurrency,
  formatDateBR,
  formatHours,
  getMonthBoundsISO,
} from '../utils/formatters';

export function WorkDaysPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const loadWorkDays = useCallback(async () => {
    setLoading(true);
    try {
      const month = getMonthBoundsISO();
      const res = await workDayService.list(month);
      setItems(res.items || []);
      setSummary(res.summary || null);
    } catch (err) {
      showToast(err.message || 'Erro ao carregar dias trabalhados.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadWorkDays();
  }, [loadWorkDays]);

  const handleSave = async (payload) => {
    if (editing) {
      await workDayService.update(editing.id, payload);
      showToast('Dia trabalhado atualizado!');
    } else {
      await workDayService.create(payload);
      showToast('Dia de corrida registrado com sucesso!');
    }
    setEditing(null);
    loadWorkDays();
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Deseja remover o registro do dia ${formatDateBR(item.work_date)}?`)) {
      return;
    }
    try {
      await workDayService.remove(item.id);
      showToast('Registro removido.');
      loadWorkDays();
    } catch (err) {
      showToast(err.message || 'Erro ao remover registro.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-graphite">
            Dias e Corridas
          </h1>
          <p className="mt-0.5 text-sm text-graphite-500">
            Registre rapidamente seu faturamento diário e horas trabalhadas no mês atual.
          </p>
        </div>

        <Button
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Registrar dia de corrida
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Faturado no mês"
          value={formatCurrency(summary?.gross_earnings)}
          icon={TrendingUp}
          sublabel={`${summary?.days_count || 0} dias registrados`}
        />
        <StatCard
          label="Lucro líquido no mês"
          value={formatCurrency(summary?.net_profit)}
          icon={Wallet}
          tone={(summary?.net_profit || 0) >= 0 ? 'positive' : 'negative'}
          sublabel={`Despesas: ${formatCurrency(summary?.total_expenses)}`}
        />
        <StatCard
          label="Total de horas"
          value={formatHours(summary?.hours_worked)}
          icon={Clock}
          sublabel={
            summary?.hours_worked
              ? `Média de ${formatCurrency(
                  (summary.gross_earnings || 0) / summary.hours_worked
                )}/h`
              : 'Sem horas registradas'
          }
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-card bg-white animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Car}
          title="Nenhum dia registrado neste mês"
          description="Comece registrando o total apurado de hoje para calcular seu lucro real."
          actionLabel="Registrar primeiro dia"
          onAction={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        />
      ) : (
        <div className="space-y-3">
          {items.map((day) => (
            <Card key={day.id} padding="sm" className="hover:shadow-card-hover transition-shadow">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-bold text-graphite">
                      {formatDateBR(day.work_date)}
                    </span>
                    <Badge variant="neutral">
                      <Clock className="h-3 w-3" /> {formatHours(day.hours_worked)}
                    </Badge>
                    {day.hourly_rate > 0 && (
                      <Badge variant="brand">{formatCurrency(day.hourly_rate)}/h</Badge>
                    )}
                  </div>
                  {day.notes && <p className="text-xs text-graphite-500">{day.notes}</p>}
                </div>

                <div className="flex flex-wrap items-center justify-between sm:justify-end gap-4 sm:gap-6">
                  <div className="grid grid-cols-3 gap-4 text-right tabular-nums-money">
                    <div>
                      <p className="text-[11px] text-graphite-500">Bruto</p>
                      <p className="text-sm font-bold text-graphite">
                        {formatCurrency(day.gross_earnings)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-graphite-500">Despesas</p>
                      <p className="text-sm font-semibold text-red-600">
                        -{formatCurrency(day.total_expenses)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-graphite-500">Líquido</p>
                      <p
                        className={`text-sm font-extrabold ${
                          day.net_profit >= 0 ? 'text-emerald-600' : 'text-red-600'
                        }`}
                      >
                        {formatCurrency(day.net_profit)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(day);
                        setModalOpen(true);
                      }}
                      className="rounded-xl p-2 text-graphite-500 hover:bg-canvas hover:text-graphite transition-colors"
                      aria-label="Editar dia"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(day)}
                      className="rounded-xl p-2 text-graphite-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                      aria-label="Remover dia"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <WorkDayModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onSubmit={handleSave}
        initialData={editing}
      />
    </div>
  );
}
