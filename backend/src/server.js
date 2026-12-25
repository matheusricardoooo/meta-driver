import app from './app.js';
import { env, isSupabaseConfigured } from './config/env.js';

app.listen(env.port, () => {
  console.log(`\n[MetaDriver API] Servidor rodando em http://localhost:${env.port}`);
  if (!isSupabaseConfigured()) {
    console.warn(
      '[MetaDriver API] ATENÇÃO: SUPABASE_URL e SUPABASE_ANON_KEY ainda não estão configuradas em backend/.env.'
    );
  } else {
    console.log('[MetaDriver API] Conexão com Supabase pronta.');
  }
});
