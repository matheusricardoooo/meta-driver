import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Edit3,
  Plus,
  Repeat,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { CommitmentModal } from '../components/forms/CommitmentModal';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { StatCard } from '../components/ui/StatCard';
import {
  COMMITMENT_CATEGORY_MAP,
  COMMITMENT_RECURRENCE_MAP,
} from '../constants/categories';
import { useToast } from '../contexts/ToastContext';
import { commitmentService } from '../services/commitmentService';
import { formatCurrency, formatDateBR } from '../utils/formatters';

const STATUS_FILTERS = [
  { value: '', label: 'Todos' },
  { value: 'pending', label: 'Pendentes' },
  { value: 'overdue', label: 'Atrasados' },
  { value: 'paid', label: 'Pagos' },
];

export function CommitmentsPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const loadCommitments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await commitmentService.list(statusFilter ? { status: statusFilter } : {});
      setItems(res.items || []);
      setSummary(res.summary || null);
    } catch (err) {
      showToast(err.message || 'Erro ao carregar compromissos.', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, showToast]);

  useEffect(() => {
    loadCommitments();
  }, [loadCommitments]);

  const handleSave = async (payload) => {
    if (editing) {
      await commitmentService.update(editing.id, payload);
      showToast('Compromisso atualizado!');
    } else {
      await commitmentService.create(payload);
      showToast('Compromisso financeiro cadastrado!');
    }
    setEditing(null);
    loadCommitments();
  };

  const handleTogglePaid = async (item) => {
    try {
      let createNext = false;
      if (item.status !== 'paid' && item.recurrence !== 'once') {
        createNext = window.confirm(
          `Marcar "${item.description}" como pago e já agendar o próximo vencimento (${COMMITMENT_RECURRENCE_MAP[item.recurrence]})?`
        );
      }

      const res = await commitmentService.toggleStatus(item.id, createNext);
      if (res.next_occurrence) {
        showToast('Conta marcada como paga e próximo vencimento agendado!');
      } else {
        showToast(
          item.status === 'paid' ? 'Conta reaberta como pendente.' : 'Conta marcada como paga!'
        );
      }
      loadCommitments();
    } catch (err) {
      showToast(err.message || 'Erro ao atualizar pagamento.', 'error');
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Remover o compromisso "${item.description}"?`)) return;
    try {
      await commitmentService.remove(item.id);
      showToast('Compromisso removido.');
      loadCommitments();
    } catch (err) {
      showToast(err.message || 'Erro ao remover compromisso.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-graphite">
            Compromissos Financeiros
          </h1>
          <p className="mt-0.5 text-sm text-graphite-500">
            Organize contas mensais, faturas, parcelas do carro, seguros e pagamentos recorrentes.
          </p>
        </div>

        <Button
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Novo compromisso
        </Button>
      </div>

      {/* Cards de resumo */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Pendentes"
          value={formatCurrency(summary?.total_pending)}
          icon={Clock}
          sublabel={`${summary?.pending_count || 0} a vencer`}
        />
        <StatCard
          label="Atrasados"
          value={formatCurrency(summary?.total_overdue)}
          icon={AlertTriangle}
          tone={(summary?.overdue_count || 0) > 0 ? 'negative' : 'default'}
          sublabel={`${summary?.overdue_count || 0} em atraso`}
        />
        <StatCard
          label="Pagos"
          value={formatCurrency(summary?.total_paid)}
          icon={CheckCircle2}
          tone="positive"
          sublabel={`${summary?.paid_count || 0} quitados`}
        />
      </div>

      {/* Filtros de status */}
      <div className="inline-flex flex-wrap rounded-xl bg-white p-1 border border-gray-200/80 shadow-sm">
        {STATUS_FILTERS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setStatusFilter(opt.value)}
            className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all ${
              statusFilter === opt.value
                ? 'bg-graphite text-white shadow-sm'
                : 'text-graphite-600 hover:text-graphite'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-card bg-white animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={CalendarCheck2}
          title="Nenhum compromisso encontrado"
          description="Cadastre suas contas mensais, seguro, aluguel do veículo ou faturas para não perder nenhum vencimento."
          actionLabel="Cadastrar primeiro compromisso"
          onAction={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const cat =
              COMMITMENT_CATEGORY_MAP[item.category] || COMMITMENT_CATEGORY_MAP.outros;
            const Icon = cat.icon;
            const isPaid = item.computed_status === 'paid';
            const isOverdue = item.computed_status === 'overdue';
            const isDueSoon = item.is_due_soon;

            return (
              <Card
                key={item.id}
                padding="sm"
                className={`transition-all ${
                  isOverdue
                    ? 'border-l-4 border-l-red-600'
                    : isPaid
                    ? 'border-l-4 border-l-emerald-600 opacity-85'
                    : isDueSoon
                    ? 'border-l-4 border-l-orange-500'
                    : ''
                }`}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        isPaid
                          ? 'bg-emerald-50 text-emerald-700'
                          : isOverdue
                          ? 'bg-red-50 text-red-600'
                          : 'bg-canvas text-graphite'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p
                          className={`text-sm sm:text-base font-bold ${
                            isPaid ? 'line-through text-graphite-500' : 'text-graphite'
                          }`}
                        >
                          {item.description}
                        </p>

                        {isPaid && <Badge variant="success">Pago</Badge>}
                        {isOverdue && <Badge variant="danger">Atrasado</Badge>}
                        {!isPaid && !isOverdue && isDueSoon && (
                          <Badge variant="warning">Vence em breve</Badge>
                        )}
                        {!isPaid && !isOverdue && !isDueSoon && (
                          <Badge variant="neutral">Pendente</Badge>
                        )}
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-graphite-500">
                        <span>Vencimento: {formatDateBR(item.due_date)}</span>
                        <span>•</span>
                        <span>{cat.label}</span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1">
                          <Repeat className="h-3 w-3" />
                          {COMMITMENT_RECURRENCE_MAP[item.recurrence] || item.recurrence}
                        </span>
                      </div>

                      {item.notes && (
                        <p className="mt-1 text-xs text-graphite-500">{item.notes}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 shrink-0">
                    <span className="text-base sm:text-lg font-extrabold text-graphite tabular-nums-money">
                      {formatCurrency(item.amount)}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <Button
                        size="sm"
                        variant={isPaid ? 'secondary' : 'primary'}
                        onClick={() => handleTogglePaid(item)}
                      >
                        {isPaid ? (
                          <>
                            <RotateCcw className="h-3.5 w-3.5" /> Reabrir
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" /> Pagar
                          </>
                        )}
                      </Button>

                      <button
                        type="button"
                        onClick={() => {
                          setEditing(item);
                          setModalOpen(true);
                        }}
                        className="rounded-xl p-2 text-graphite-500 hover:bg-canvas hover:text-graphite transition-colors"
                        aria-label="Editar compromisso"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="rounded-xl p-2 text-graphite-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                        aria-label="Excluir compromisso"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <CommitmentModal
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
