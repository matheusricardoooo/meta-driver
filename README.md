# MetaDriver

> **Você no controle dos seus ganhos, despesas e objetivos.**

Aplicação completa de gestão financeira para motoristas de aplicativo construída com **React**, **Node.js (Express)** e **Supabase (PostgreSQL + Auth + Row Level Security)**.

---

## Funcionalidades implementadas

- **Autenticação segura por usuário**: cadastro e login individual via Supabase Auth, com isolamento total de dados por Row Level Security (RLS) em todas as tabelas.
- **Dashboard financeiro detalhado**: prioridade visual para o **Lucro Líquido**, faturamento semanal e mensal com comparativos de período anterior, despesas totais, dias trabalhados, gráfico diário (Faturamento × Despesas), despesas por categoria, metas ativas e próximos compromissos.
- **Registro de dias trabalhados (corridas)**: data, total apurado, horas trabalhadas, cálculo automático de ganho/hora (`R$/h`) e observações.
- **Registro de despesas**: descrição do gasto, categorias com ícones Lucide (*Combustível, Alimentação, Manutenção, Lavagem, Pedágio, Estacionamento, Outros*), valor, data e vínculo automático ao dia trabalhado.
- **Metas financeiras guiadas**: nome personalizado da meta, meta diária, estimativa de combustível, dias trabalhados por semana, horas por dia e período, com cálculo automático de faturamento semanal, combustível estimado, lucro estimado e barra de progresso em tempo real.
- **Histórico de trabalho**: filtros por semana, mês e período personalizado com visualização expansível das despesas de cada dia e resultado líquido diário.
- **Compromissos financeiros**: controle de contas mensais, faturas, parcelas e recorrências com diferenciação visual para contas **Pagas**, **Pendentes**, **Vencendo em breve** e **Atrasadas**.
- **Layout responsivo (Mobile + Desktop)**: navegação inferior estilo fintech em smartphones e sidebar lateral em computadores.

---

## Estrutura do projeto

```text
metadriver/
├── supabase/
│   └── schema.sql            # Tabelas, índices, triggers, view e políticas RLS
├── backend/                  # API REST modular em Node.js + Express
│   └── src/
│       ├── config/           # Variáveis de ambiente e clientes Supabase
│       ├── middlewares/      # Autenticação JWT e tratamento global de erros
│       ├── utils/            # Utilitários de data e validadores
│       ├── services/         # Regras de negócio separadas por domínio
│       ├── controllers/      # Controladores HTTP
│       └── routes/           # Rotas REST
└── frontend/                 # Aplicação React + Vite + Tailwind CSS + Recharts
    └── src/
        ├── components/       # UI kit reutilizável, layout, logo SVG, gráficos e modais
        ├── contexts/         # Autenticação e notificações (toasts)
        ├── services/         # Comunicação HTTP com a API
        ├── pages/            # Telas da aplicação
        ├── constants/        # Categorias, recorrências e ícones
        └── utils/            # Formatadores BRL, datas e horas
```

---

## Como conectar ao Supabase e rodar localmente

### 1. Criar o banco de dados no Supabase
1. Crie (ou abra) seu projeto em [https://supabase.com/dashboard](https://supabase.com/dashboard).
2. Abra **SQL Editor** → **New query**.
3. Cole todo o conteúdo de `supabase/schema.sql` e clique em **Run**.
4. *(Opcional para testes rápidos)* Em **Authentication → Providers → Email**, você pode desativar **Confirm email** se quiser entrar imediatamente após o cadastro sem precisar confirmar o e-mail.

### 2. Configurar as variáveis de ambiente do Backend
1. Copie `backend/.env.example` para `backend/.env`.
2. Em **Project Settings → API** no Supabase, copie e preencha:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - *(Opcional)* `SUPABASE_SERVICE_ROLE_KEY` — necessária apenas se quiser permitir login digitando o `username` em vez do e-mail.

### 3. Iniciar Backend e Frontend

Você pode subir **tudo com um único comando** a partir da raiz do projeto (`c:\metadriver`):

```bash
npm run dev
```

Ou, se preferir rodar em terminais separados:

```bash
# Terminal 1 — Backend (porta 3001)
cd backend
npm run dev

# Terminal 2 — Frontend (porta 5173)
cd frontend
npm run dev
```

Acesse **http://localhost:5173** no navegador.

---

## Deploy na Vercel (Frontend + API)

O projeto já está configurado com [vercel.json](vercel.json) e [api/index.js](api/index.js) para rodar o frontend React e a API Express juntos no mesmo domínio na Vercel:

1. Acesse [vercel.com/new](https://vercel.com/new) e importe o repositório `matheusricardoooo/meta-driver`.
2. Em **Environment Variables**, adicione:
   - `SUPABASE_URL`: URL do seu projeto no Supabase
   - `SUPABASE_ANON_KEY`: chave pública (`sb_publishable_...`) do Supabase
3. Clique em **Deploy**.
