import { useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  Fuel,
  PauseCircle,
  PlayCircle,
  Plus,
  Target,
  Trash2,
  Trophy,
} from 'lucide-react';
import { GoalWizardModal } from '../components/forms/GoalWizardModal';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { ProgressBar } from '../components/ui/ProgressBar';
import { useToast } from '../contexts/ToastContext';
import { goalService } from '../services/goalService';
import { formatCurrency, formatDateBR } from '../utils/formatters';

export function GoalsPage() {
  const { showToast } = useToast();
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const loadGoals = useCallback(async () => {
    setLoading(true);
    try {
      const res = await goalService.list();
      setGoals(res.items || []);
    } catch (err) {
      showToast(err.message || 'Erro ao carregar metas.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadGoals();
  }, [loadGoals]);

  const handleSave = async (payload) => {
    if (editing) {
      await goalService.update(editing.id, payload);
      showToast('Meta atualizada com sucesso!');
    } else {
      await goalService.create(payload);
      showToast('Meta criada! Foco total no objetivo.');
    }
    setEditing(null);
    loadGoals();
  };

  const handleToggleActive = async (goal) => {
    try {
      await goalService.update(goal.id, { is_active: !goal.is_active });
      showToast(goal.is_active ? 'Meta pausada.' : 'Meta reativada!');
      loadGoals();
    } catch (err) {
      showToast(err.message || 'Erro ao atualizar status da meta.', 'error');
    }
  };

  const handleDelete = async (goal) => {
    if (!window.confirm(`Deseja excluir a meta "${goal.name}"?`)) return;
    try {
      await goalService.remove(goal.id);
      showToast('Meta excluída.');
      loadGoals();
    } catch (err) {
      showToast(err.message || 'Erro ao excluir meta.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-graphite">
            Metas Financeiras
          </h1>
          <p className="mt-0.5 text-sm text-graphite-500">
            Defina objetivos com nome personalizado, estimativa de combustível e rotina semanal.
          </p>
        </div>

        <Button
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Criar nova meta
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {[1, 2].map((i) => (
            <div key={i} className="h-72 rounded-card bg-white animate-pulse" />
          ))}
        </div>
      ) : goals.length === 0 ? (
        <EmptyState
          icon={Target}
          title="Defina sua primeira meta financeira"
          description="Vamos calcular quanto você precisa faturar por semana, sua estimativa de combustível e seu ritmo por hora."
          actionLabel="Planejar meta agora"
          onAction={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {goals.map((goal) => {
            const m = goal.metrics || {};
            const pct = m.progress_percent || 0;
            const completed = Boolean(m.is_completed);

            return (
              <Card
                key={goal.id}
                className={`flex flex-col justify-between gap-5 ${
                  !goal.is_active ? 'opacity-75' : ''
                }`}
              >
                <div className="space-y-4">
                  {/* Cabeçalho da meta */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-extrabold text-graphite truncate">
                          {goal.name}
                        </h2>
                        {completed ? (
                          <Badge variant="success">
                            <Trophy className="h-3 w-3" /> Meta batida!
                          </Badge>
                        ) : goal.is_active ? (
                          <Badge variant="brand">Ativa</Badge>
                        ) : (
                          <Badge variant="neutral">Pausada</Badge>
                        )}
                      </div>

                      <p className="mt-1 flex items-center gap-1.5 text-xs text-graphite-500">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDateBR(goal.start_date)} até {formatDateBR(goal.end_date)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(goal)}
                        className="rounded-xl p-2 text-graphite-500 hover:bg-canvas hover:text-graphite transition-colors"
                        title={goal.is_active ? 'Pausar meta' : 'Reativar meta'}
                      >
                        {goal.is_active ? (
                          <PauseCircle className="h-4 w-4" />
                        ) : (
                          <PlayCircle className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(goal);
                          setModalOpen(true);
                        }}
                        className="rounded-xl p-2 text-graphite-500 hover:bg-canvas hover:text-graphite transition-colors"
                        title="Editar meta"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(goal)}
                        className="rounded-xl p-2 text-graphite-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                        title="Excluir meta"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Barra de progresso principal */}
                  <div className="rounded-2xl bg-graphite p-4 text-white space-y-3">
                    <div className="flex items-end justify-between gap-2">
                      <div>
                        <span className="text-[11px] uppercase tracking-wider text-white/60">
                          Alcançado no período
                        </span>
                        <p className="text-2xl font-extrabold text-white tabular-nums-money">
                          {formatCurrency(m.achieved_total)}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-2xl font-extrabold text-brand tabular-nums-money">
                          {Math.round(pct)}%
                        </span>
                        <p className="text-[11px] text-white/60 tabular-nums-money">
                          de {formatCurrency(m.expected_total)}
                        </p>
                      </div>
                    </div>

                    <ProgressBar
                      value={pct}
                      tone={completed ? 'success' : 'brand'}
                      height="h-2.5"
                      className="bg-white/15"
                    />

                    <div className="flex items-center justify-between text-xs text-white/75">
                      <span>
                        {m.days_worked_in_period || 0} de {m.planned_work_days || 0} dias rodados
                      </span>
                      {completed ? (
                        <span className="inline-flex items-center gap-1 text-emerald-300 font-semibold">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Objetivo alcançado
                        </span>
                      ) : (
                        <span className="tabular-nums-money">
                          Faltam{' '}
                          <strong className="text-brand">
                            {formatCurrency(m.remaining_amount)}
                          </strong>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Indicadores planejados */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 tabular-nums-money">
                    <div className="rounded-xl bg-canvas p-3">
                      <span className="text-[11px] text-graphite-500">Meta diária</span>
                      <p className="mt-0.5 text-sm font-bold text-graphite">
                        {formatCurrency(goal.daily_target)}
                      </p>
                    </div>

                    <div className="rounded-xl bg-canvas p-3">
                      <span className="text-[11px] text-graphite-500">Est. semanal</span>
                      <p className="mt-0.5 text-sm font-bold text-graphite">
                        {formatCurrency(m.weekly_earnings_estimate)}
                      </p>
                    </div>

                    <div className="rounded-xl bg-canvas p-3 col-span-2 sm:col-span-1">
                      <span className="inline-flex items-center gap-1 text-[11px] text-graphite-500">
                        <Fuel className="h-3 w-3" /> Combustível / sem.
                      </span>
                      <p className="mt-0.5 text-sm font-bold text-red-600">
                        {formatCurrency(m.weekly_fuel_estimate)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Rodapé de rotina */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3 text-xs text-graphite-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-graphite" />
                    {goal.work_days_per_week} dias/sem • {goal.work_hours_per_day}h/dia
                  </span>
                  <span className="font-semibold text-graphite tabular-nums-money">
                    Ritmo: {formatCurrency(m.hourly_target)}/h
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <GoalWizardModal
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
