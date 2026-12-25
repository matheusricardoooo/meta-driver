import { useCallback, useEffect, useState } from 'react';
import { Edit3, Filter, Plus, Receipt, Trash2 } from 'lucide-react';
import { ExpenseModal } from '../components/forms/ExpenseModal';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { EXPENSE_CATEGORIES, EXPENSE_CATEGORY_MAP } from '../constants/categories';
import { useToast } from '../contexts/ToastContext';
import { expenseService } from '../services/expenseService';
import { workDayService } from '../services/workDayService';
import {
  formatCurrency,
  formatDateBR,
  getMonthBoundsISO,
  getWeekBoundsISO,
} from '../utils/formatters';

export function ExpensesPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(null);
  const [workDays, setWorkDays] = useState([]);
  const [loading, setLoading] = useState(true);

  const [period, setPeriod] = useState('month'); // 'week' | 'month' | 'all'
  const [selectedCategory, setSelectedCategory] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (period === 'week') {
        Object.assign(params, getWeekBoundsISO());
      } else if (period === 'month') {
        Object.assign(params, getMonthBoundsISO());
      }
      if (selectedCategory) {
        params.category = selectedCategory;
      }

      const [expRes, wdRes] = await Promise.all([
        expenseService.list(params),
        workDayService.list(getMonthBoundsISO()),
      ]);

      setItems(expRes.items || []);
      setSummary(expRes.summary || null);
      setWorkDays(wdRes.items || []);
    } catch (err) {
      showToast(err.message || 'Erro ao carregar despesas.', 'error');
    } finally {
      setLoading(false);
    }
  }, [period, selectedCategory, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = async (payload) => {
    if (editing) {
      await expenseService.update(editing.id, payload);
      showToast('Despesa atualizada!');
    } else {
      await expenseService.create(payload);
      showToast('Despesa registrada!');
    }
    setEditing(null);
    loadData();
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Remover a despesa "${item.description}"?`)) return;
    try {
      await expenseService.remove(item.id);
      showToast('Despesa removida.');
      loadData();
    } catch (err) {
      showToast(err.message || 'Erro ao remover despesa.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-graphite">
            Despesas
          </h1>
          <p className="mt-0.5 text-sm text-graphite-500">
            Registre com o que você gastou no dia e acompanhe onde reduzir custos.
          </p>
        </div>

        <Button
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Nova despesa
        </Button>
      </div>

      {/* Card totalizador + filtros */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card variant="dark" className="lg:col-span-4 flex flex-col justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-white/60">
            Total gasto no filtro
          </span>
          <div className="mt-2">
            <p className="text-3xl font-extrabold text-white tabular-nums-money">
              {formatCurrency(summary?.total_amount)}
            </p>
            <p className="mt-1 text-xs text-white/60">
              {summary?.count || 0}{' '}
              {summary?.count === 1 ? 'despesa registrada' : 'despesas registradas'}
            </p>
          </div>
        </Card>

        <Card className="lg:col-span-8 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-graphite-500">
              <Filter className="h-3.5 w-3.5" /> Filtros
            </span>
            <div className="inline-flex rounded-xl bg-canvas p-1">
              {[
                { value: 'week', label: 'Esta semana' },
                { value: 'month', label: 'Este mês' },
                { value: 'all', label: 'Todas' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setPeriod(opt.value)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    period === opt.value
                      ? 'bg-graphite text-white shadow-sm'
                      : 'text-graphite-600 hover:text-graphite'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('')}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                selectedCategory === ''
                  ? 'bg-brand text-graphite'
                  : 'bg-canvas text-graphite-600 hover:bg-gray-200/80'
              }`}
            >
              Todas categorias
            </button>
            {EXPENSE_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const active = selectedCategory === cat.value;
              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setSelectedCategory(active ? '' : cat.value)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-graphite text-white'
                      : 'bg-canvas text-graphite-600 hover:bg-gray-200/80'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {cat.label}
                </button>
              );
            })}
          </div>
        </Card>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-card bg-white animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="Nenhuma despesa encontrada"
          description="Anote combustível, alimentação, lavagem ou manutenção para saber seu lucro real."
          actionLabel="Registrar primeira despesa"
          onAction={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        />
      ) : (
        <Card padding="none" className="overflow-hidden divide-y divide-gray-100">
          {items.map((item) => {
            const cat = EXPENSE_CATEGORY_MAP[item.category] || EXPENSE_CATEGORY_MAP.outros;
            const Icon = cat.icon;
            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6 hover:bg-canvas/40 transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-canvas text-graphite">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-graphite">
                      {item.description}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-graphite-500">
                      <Badge variant="neutral">{cat.label}</Badge>
                      <span>{formatDateBR(item.expense_date)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-sm sm:text-base font-bold text-red-600 tabular-nums-money">
                    - {formatCurrency(item.amount)}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(item);
                        setModalOpen(true);
                      }}
                      className="rounded-xl p-2 text-graphite-500 hover:bg-canvas hover:text-graphite transition-colors"
                      aria-label="Editar despesa"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      className="rounded-xl p-2 text-graphite-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                      aria-label="Excluir despesa"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </Card>
      )}

      <ExpenseModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onSubmit={handleSave}
        initialData={editing}
        workDays={workDays}
      />
    </div>
  );
}
