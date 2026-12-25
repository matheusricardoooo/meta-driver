import {
  getAdminSupabaseClient,
  getAuthenticatedSupabaseClient,
  getPublicSupabaseClient,
} from '../config/supabase.js';
import { AppError } from '../middlewares/errorHandler.js';
import { assertRequiredString } from '../utils/validators.js';

function mapAuthUser(user, profile = null) {
  return {
    id: user.id,
    email: user.email,
    full_name:
      profile?.full_name ||
      user.user_metadata?.full_name ||
      user.email?.split('@')[0] ||
      'Motorista',
    username: profile?.username || user.user_metadata?.username || null,
    vehicle_name: profile?.vehicle_name || user.user_metadata?.vehicle_name || null,
    created_at: profile?.created_at || user.created_at,
  };
}

export async function registerUser({ full_name, username, email, password, vehicle_name }) {
  const cleanName = assertRequiredString(full_name, 'Nome completo');
  const cleanEmail = assertRequiredString(email, 'E-mail').toLowerCase();
  const cleanPassword = assertRequiredString(password, 'Senha');

  if (!cleanEmail.includes('@')) {
    throw new AppError('Informe um endereço de e-mail válido.', 400);
  }

  if (cleanPassword.length < 6) {
    throw new AppError('A senha deve ter pelo menos 6 caracteres.', 400);
  }

  const cleanUsername = username ? String(username).trim().toLowerCase() : null;
  const cleanVehicle = vehicle_name ? String(vehicle_name).trim() : null;

  const supabase = getPublicSupabaseClient();
  const { data, error } = await supabase.auth.signUp({
    email: cleanEmail,
    password: cleanPassword,
    options: {
      data: {
        full_name: cleanName,
        username: cleanUsername,
        vehicle_name: cleanVehicle,
      },
    },
  });

  if (error) {
    throw new AppError(error.message || 'Não foi possível criar sua conta.', 400);
  }

  if (!data?.user) {
    throw new AppError('Erro inesperado ao registrar o usuário.', 500);
  }

  return {
    user: mapAuthUser(data.user),
    session: data.session
      ? {
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
          expires_at: data.session.expires_at,
        }
      : null,
    requiresEmailConfirmation: !data.session,
  };
}

export async function loginUser({ identifier, email, password }) {
  const loginInput = assertRequiredString(identifier || email, 'Login ou e-mail').toLowerCase();
  const cleanPassword = assertRequiredString(password, 'Senha');

  let resolvedEmail = loginInput;

  // Permite login usando username caso a SUPABASE_SERVICE_ROLE_KEY esteja configurada
  if (!loginInput.includes('@')) {
    const adminClient = getAdminSupabaseClient();
    if (!adminClient) {
      throw new AppError(
        'Informe seu e-mail para entrar (ou configure SUPABASE_SERVICE_ROLE_KEY para login por nome de usuário).',
        400
      );
    }

    const { data: profile, error: lookupError } = await adminClient
      .from('profiles')
      .select('email')
      .ilike('username', loginInput)
      .maybeSingle();

    if (lookupError || !profile?.email) {
      throw new AppError('Usuário ou senha inválidos.', 401);
    }

    resolvedEmail = profile.email;
  }

  const supabase = getPublicSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: resolvedEmail,
    password: cleanPassword,
  });

  if (error || !data?.session || !data?.user) {
    const rawMsg = (error?.message || '').toLowerCase();
    if (rawMsg.includes('email not confirmed')) {
      throw new AppError(
        'Seu e-mail ainda não foi confirmado. Confirme no link enviado por e-mail ou desative "Confirm email" em Authentication → Providers → Email no Supabase.',
        403,
        'EMAIL_NOT_CONFIRMED'
      );
    }
    throw new AppError('Credenciais inválidas. Verifique seu e-mail e senha.', 401);
  }

  const authClient = getAuthenticatedSupabaseClient(data.session.access_token);
  const { data: profile } = await authClient
    .from('profiles')
    .select('*')
    .eq('id', data.user.id)
    .maybeSingle();

  return {
    user: mapAuthUser(data.user, profile),
    session: {
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      expires_at: data.session.expires_at,
    },
  };
}

export async function refreshSession(refreshToken) {
  const token = assertRequiredString(refreshToken, 'refresh_token');
  const supabase = getPublicSupabaseClient();

  const { data, error } = await supabase.auth.refreshSession({
    refresh_token: token,
  });

  if (error || !data?.session || !data?.user) {
    throw new AppError('Não foi possível renovar a sessão. Faça login novamente.', 401);
  }

  return {
    user: mapAuthUser(data.user),
    session: {
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      expires_at: data.session.expires_at,
    },
  };
}

export async function getUserProfile(supabase, user) {
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (error) {
    throw new AppError(`Erro ao carregar perfil: ${error.message}`, 500);
  }

  return mapAuthUser(user, profile);
}

export async function updateUserProfile(supabase, user, payload) {
  const fullName = assertRequiredString(payload.full_name, 'Nome completo');
  const username = payload.username ? String(payload.username).trim().toLowerCase() : null;
  const vehicleName = payload.vehicle_name ? String(payload.vehicle_name).trim() : null;

  const { data, error } = await supabase
    .from('profiles')
    .upsert(
      {
        id: user.id,
        email: user.email,
        full_name: fullName,
        username,
        vehicle_name: vehicleName,
      },
      { onConflict: 'id' }
    )
    .select('*')
    .single();

  if (error) {
    throw new AppError(`Não foi possível atualizar o perfil: ${error.message}`, 400);
  }

  return mapAuthUser(user, data);
}
