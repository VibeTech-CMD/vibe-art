import { clearSessionCookie, isSameOrigin, jsonResponse, type Env } from '../_lib/auth';

export const onRequestPost: PagesFunction<Env> = async ({ request }) => {
  if (!isSameOrigin(request)) {
    return jsonResponse({ error: 'Origem não autorizada.' }, 403);
  }
  const isHttps = new URL(request.url).protocol === 'https:';
  return jsonResponse({ ok: true }, 200, {
    'Set-Cookie': clearSessionCookie(isHttps),
  });
};
