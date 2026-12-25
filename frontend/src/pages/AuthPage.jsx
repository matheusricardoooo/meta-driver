import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Car,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Target,
  TrendingUp,
  User,
} from 'lucide-react';
import { MetaDriverLogo } from '../components/brand/MetaDriverLogo';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { authService } from '../services/authService';

export function AuthPage() {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [supabaseReady, setSupabaseReady] = useState(true);

  const [form, setForm] = useState({
    full_name: '',
    username: '',
    email: '',
    vehicle_name: '',
    password: '',
  });

  const { login, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    authService
      .checkHealth()
      .then((res) => {
        if (res && res.supabaseConfigured === false) {
          setSupabaseReady(false);
        }
      })
      .catch(() => {
        // Servidor pode estar desligado; o submit exibirá mensagem clara
      });
  }, []);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setSuccessMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      if (mode === 'login') {
        await login({
          identifier: form.email,
          password: form.password,
        });
        showToast('Bem-vindo de volta ao MetaDriver!');
        navigate('/', { replace: true });
      } else {
        const res = await register({
          full_name: form.full_name,
          username: form.username,
          email: form.email,
          vehicle_name: form.vehicle_name,
          password: form.password,
        });

        if (res.requiresEmailConfirmation) {
          setSuccessMsg(
            'Conta criada! Confirme seu e-mail para liberar o acesso e depois faça login.'
          );
          setMode('login');
        } else {
          showToast('Conta criada com sucesso! Vamos começar.');
          navigate('/', { replace: true });
        }
      }
    } catch (err) {
      setError(err.message || 'Não foi possível autenticar. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-12">
      {/* Painel institucional escuro (Fintech) */}
      <section className="bg-graphite text-white px-6 py-8 sm:px-10 lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:px-12 lg:py-12">
        <div>
          <MetaDriverLogo variant="dark" size="lg" />

          <div className="mt-8 lg:mt-14 max-w-md">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/15 px-3 py-1 text-xs font-semibold text-brand">
              Gestão financeira para motoristas
            </span>
            <h1 className="mt-4 text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight text-white">
              Você no controle dos seus ganhos, despesas e objetivos.
            </h1>
            <p className="mt-3 text-sm sm:text-base text-white/70 leading-relaxed">
              Transforme sua rotina nas ruas em um negócio organizado. Acompanhe seu lucro real,
              planeje metas diárias e mantenha suas contas sempre em dia.
            </p>
          </div>
        </div>

        <div className="mt-8 hidden lg:grid grid-cols-1 gap-4 border-t border-white/10 pt-8">
          <div className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-brand">
              <TrendingUp className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-white">Lucro líquido em destaque</h3>
              <p className="text-xs text-white/60">
                Saiba exatamente quanto sobrou depois de combustível, alimentação e manutenção.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-brand">
              <Target className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-white">Metas inteligentes</h3>
              <p className="text-xs text-white/60">
                Calcule automaticamente quanto faturar por semana e por hora para bater seus
                objetivos.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-brand">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-white">Conta privada e segura</h3>
              <p className="text-xs text-white/60">
                Cada motorista acessa exclusivamente seus próprios dados com proteção no Supabase.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Área de formulário */}
      <section className="flex items-center justify-center px-4 py-8 sm:px-8 lg:col-span-7">
        <div className="w-full max-w-md rounded-2xl bg-white p-6 sm:p-8 shadow-card border border-gray-200/80">
          {!supabaseReady && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl bg-orange-50 border border-orange-200 px-3.5 py-3 text-xs text-orange-800">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-orange-600" />
              <div>
                <strong className="font-semibold">Conexão Supabase pendente:</strong> configure{' '}
                <code className="rounded bg-orange-100 px-1 py-0.5">SUPABASE_URL</code> e{' '}
                <code className="rounded bg-orange-100 px-1 py-0.5">SUPABASE_ANON_KEY</code> no
                arquivo <code className="rounded bg-orange-100 px-1 py-0.5">backend/.env</code>.
              </div>
            </div>
          )}

          {/* Alternador Entrar / Cadastrar */}
          <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-canvas p-1 mb-6">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`rounded-lg py-2.5 text-sm font-semibold transition-all ${
                mode === 'login'
                  ? 'bg-graphite text-white shadow-sm'
                  : 'text-graphite-600 hover:text-graphite'
              }`}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`rounded-lg py-2.5 text-sm font-semibold transition-all ${
                mode === 'register'
                  ? 'bg-graphite text-white shadow-sm'
                  : 'text-graphite-600 hover:text-graphite'
              }`}
            >
              Criar conta
            </button>
          </div>

          <div className="mb-5">
            <h2 className="text-xl font-bold text-graphite">
              {mode === 'login' ? 'Acesse sua conta' : 'Comece sua gestão financeira'}
            </h2>
            <p className="mt-1 text-sm text-graphite-500">
              {mode === 'login'
                ? 'Entre com seu login e senha para acompanhar seus resultados.'
                : 'Cadastre seu acesso individual para controlar corridas, gastos e metas.'}
            </p>
          </div>

          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-3.5 py-3 text-sm text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 flex items-start gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-3 text-sm text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <Input
                  label="Nome completo"
                  placeholder="Ex: Carlos Eduardo Silva"
                  leftIcon={User}
                  value={form.full_name}
                  onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
                  required
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    label="Usuário (opcional)"
                    placeholder="Ex: carlos.driver"
                    value={form.username}
                    onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
                  />
                  <Input
                    label="Veículo (opcional)"
                    placeholder="Ex: Onix Plus 2023"
                    leftIcon={Car}
                    value={form.vehicle_name}
                    onChange={(e) => setForm((f) => ({ ...f, vehicle_name: e.target.value }))}
                  />
                </div>
              </>
            )}

            <Input
              label={mode === 'login' ? 'E-mail ou usuário' : 'E-mail de acesso'}
              type={mode === 'login' ? 'text' : 'email'}
              placeholder="motorista@exemplo.com"
              leftIcon={Mail}
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              required
            />

            <Input
              label="Senha"
              type={showPassword ? 'text' : 'password'}
              placeholder={mode === 'register' ? 'Mínimo de 6 caracteres' : 'Digite sua senha'}
              leftIcon={Lock}
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              required
              minLength={6}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="p-1.5 text-graphite-400 hover:text-graphite transition-colors"
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
            />

            <Button type="submit" fullWidth size="lg" loading={submitting} className="mt-2">
              {mode === 'login' ? 'Entrar no MetaDriver' : 'Criar minha conta'}
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-graphite-500">
            Seus dados financeiros ficam isolados na sua conta com autenticação protegida.
          </p>
        </div>
      </section>
    </div>
  );
}
