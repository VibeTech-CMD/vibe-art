import {
  checkLoginRateLimit,
  createSessionCookie,
  isJsonContentType,
  isSameOrigin,
  jsonResponse,
  timingSafeEqualStrings,
  type Env,
} from '../_lib/auth';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!isSameOrigin(request)) {
    return jsonResponse({ error: 'Origem não autorizada.' }, 403);
  }

  if (!isJsonContentType(request)) {
    return jsonResponse({ error: 'Content-Type deve ser application/json.' }, 415);
  }

  // TODO(pre-launch): elevar novamente para >= 12 caracteres ao oficializar o site
  if (
    !env.ADMIN_PASSWORD ||
    env.ADMIN_PASSWORD.length < 6 ||
    !env.SESSION_SECRET ||
    env.SESSION_SECRET.length < 32
  ) {
    return jsonResponse({ error: 'Configuração de autenticação indisponível no servidor.' }, 503);
  }

  const allowed = await checkLoginRateLimit(request, env);
  if (!allowed) {
    return jsonResponse({ error: 'Muitas tentativas. Aguarde 15 minutos e tente novamente.' }, 429);
  }

  let body: { password?: unknown };
  try {
    body = (await request.json()) as { password?: unknown };
  } catch {
    return jsonResponse({ error: 'Requisição inválida.' }, 400);
  }

  if (typeof body.password !== 'string' || body.password.length === 0 || body.password.length > 128) {
    return jsonResponse({ error: 'Credenciais inválidas.' }, 401);
  }

  const valid = await timingSafeEqualStrings(body.password, env.ADMIN_PASSWORD);
  if (!valid) {
    return jsonResponse({ error: 'Credenciais inválidas.' }, 401);
  }

  const isHttps = new URL(request.url).protocol === 'https:';
  const cookie = await createSessionCookie(env.SESSION_SECRET, isHttps);

  return jsonResponse({ ok: true }, 200, {
    'Set-Cookie': cookie,
  });
};
