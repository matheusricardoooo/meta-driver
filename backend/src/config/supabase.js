import { createClient } from '@supabase/supabase-js';
import { env, isSupabaseConfigured } from './env.js';

function assertSupabaseConfig() {
  if (!isSupabaseConfigured()) {
    const error = new Error(
      'Supabase não configurado. Defina SUPABASE_URL e SUPABASE_ANON_KEY no arquivo backend/.env.'
    );
    error.statusCode = 503;
    error.code = 'SUPABASE_NOT_CONFIGURED';
    throw error;
  }
}

/**
 * Cliente Supabase público (usado para login, cadastro e validação de sessão).
 */
export function getPublicSupabaseClient() {
  assertSupabaseConfig();
  return createClient(env.supabaseUrl, env.supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

/**
 * Cliente Supabase autenticado com o JWT do usuário logado.
 * Garante que todas as consultas respeitem as políticas RLS do PostgreSQL.
 */
export function getAuthenticatedSupabaseClient(accessToken) {
  assertSupabaseConfig();
  return createClient(env.supabaseUrl, env.supabaseAnonKey, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

/**
 * Cliente administrativo opcional (usado somente quando SERVICE_ROLE_KEY está presente,
 * ex: resolver login por username para e-mail).
 */
export function getAdminSupabaseClient() {
  if (!isSupabaseConfigured() || !env.supabaseServiceRoleKey) {
    return null;
  }
  return createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
