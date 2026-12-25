import { getAuthenticatedSupabaseClient, getPublicSupabaseClient } from '../config/supabase.js';

export async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const [scheme, token] = authHeader.split(' ');

    if (scheme !== 'Bearer' || !token) {
      return res.status(401).json({
        error: 'Autenticação necessária. Faça login para continuar.',
      });
    }

    const publicClient = getPublicSupabaseClient();
    const { data, error } = await publicClient.auth.getUser(token);

    if (error || !data?.user) {
      return res.status(401).json({
        error: 'Sessão inválida ou expirada. Faça login novamente.',
      });
    }

    req.user = data.user;
    req.accessToken = token;
    req.supabase = getAuthenticatedSupabaseClient(token);

    return next();
  } catch (err) {
    return next(err);
  }
}
