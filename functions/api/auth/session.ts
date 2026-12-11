import { jsonResponse, verifySessionRequest, type Env } from '../_lib/auth';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const authenticated = await verifySessionRequest(request, env);
  return jsonResponse({ authenticated }, 200);
};
