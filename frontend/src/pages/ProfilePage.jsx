import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck2,
  Car,
  ChevronRight,
  LogOut,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

export function ProfilePage() {
  const { user, updateProfile, logout } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    username: user?.username || '',
    vehicle_name: user?.vehicle_name || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(form);
      showToast('Dados do perfil atualizados com sucesso!');
    } catch (err) {
      showToast(err.message || 'Erro ao atualizar perfil.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-graphite">
          Perfil e Conta
        </h1>
        <p className="mt-0.5 text-sm text-graphite-500">
          Gerencie suas informações cadastrais e atalhos da sua conta MetaDriver.
        </p>
      </div>

      {/* Cartão de identidade do motorista */}
      <Card variant="dark" className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-brand text-2xl font-extrabold text-graphite">
          {(user?.full_name || 'M').slice(0, 1).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-bold text-white truncate">{user?.full_name}</h2>
          <p className="text-sm text-white/70 truncate">{user?.email}</p>
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs text-brand font-medium">
            <ShieldCheck className="h-3.5 w-3.5" /> Conta protegida via Supabase Auth
          </div>
        </div>
      </Card>

      {/* Atalhos úteis (especialmente no mobile) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:hidden">
        <Link
          to="/corridas"
          className="flex items-center justify-between rounded-card bg-white p-4 shadow-card border border-gray-200/70 hover:border-graphite/30 transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-graphite">
              <Car className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-graphite">Dias e Corridas</p>
              <p className="text-xs text-graphite-500">Registrar faturamento diário</p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-graphite-400" />
        </Link>

        <Link
          to="/compromissos"
          className="flex items-center justify-between rounded-card bg-white p-4 shadow-card border border-gray-200/70 hover:border-graphite/30 transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-canvas text-graphite">
              <CalendarCheck2 className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-graphite">Compromissos</p>
              <p className="text-xs text-graphite-500">Contas mensais e faturas</p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-graphite-400" />
        </Link>
      </div>

      {/* Formulário de dados pessoais */}
      <Card>
        <h3 className="text-base font-bold text-graphite mb-4">Informações pessoais</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nome completo"
            leftIcon={User}
            value={form.full_name}
            onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Nome de usuário"
              placeholder="Ex: joao.driver"
              value={form.username}
              onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
            />
            <Input
              label="Veículo principal"
              placeholder="Ex: HB20S 2022"
              leftIcon={Car}
              value={form.vehicle_name}
              onChange={(e) => setForm((f) => ({ ...f, vehicle_name: e.target.value }))}
            />
          </div>

          <Input label="E-mail de acesso" leftIcon={Mail} value={user?.email || ''} disabled />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Button type="button" variant="danger" onClick={logout}>
              <LogOut className="h-4 w-4" />
              Sair da conta
            </Button>

            <Button type="submit" loading={saving}>
              Salvar alterações
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
