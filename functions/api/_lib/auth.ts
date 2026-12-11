export interface Env {
  VIBE_ART_KV?: KVNamespace;
  ADMIN_PASSWORD?: string;
  SESSION_SECRET?: string;
}

const COOKIE_NAME = 'vibe_art_session';
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

const memoryRateLimits = new Map<string, { count: number; resetAt: number }>();

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(input: string): Uint8Array | null {
  try {
    const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((input.length + 3) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

async function sha256Bytes(value: string): Promise<Uint8Array> {
  const data = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return new Uint8Array(hash);
}

export async function timingSafeEqualStrings(a: string, b: string): Promise<boolean> {
  const [ha, hb] = await Promise.all([sha256Bytes(a), sha256Bytes(b)]);
  let diff = 0;
  for (let i = 0; i < ha.length; i++) {
    diff |= ha[i] ^ hb[i];
  }
  return diff === 0;
}

async function signPayload(payload: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return toBase64Url(new Uint8Array(sig));
}

export async function createSessionCookie(secret: string, isHttps: boolean): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const nonceBytes = new Uint8Array(12);
  crypto.getRandomValues(nonceBytes);
  const payload = `${exp}.${toBase64Url(nonceBytes)}`;
  const sig = await signPayload(payload, secret);
  const token = `${payload}.${sig}`;
  const secureFlag = isHttps ? '; Secure' : '';
  return `${COOKIE_NAME}=${token}; HttpOnly${secureFlag}; SameSite=Strict; Path=/; Max-Age=${SESSION_TTL_SECONDS}`;
}

export function clearSessionCookie(isHttps: boolean): string {
  const secureFlag = isHttps ? '; Secure' : '';
  return `${COOKIE_NAME}=; HttpOnly${secureFlag}; SameSite=Strict; Path=/; Max-Age=0`;
}

export async function verifySessionRequest(request: Request, env: Env): Promise<boolean> {
  if (!env.SESSION_SECRET || env.SESSION_SECRET.length < 32) {
    return false;
  }

  const cookieHeader = request.headers.get('Cookie') || '';
  const match = cookieHeader
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE_NAME}=`));

  if (!match) return false;
  const token = match.slice(COOKIE_NAME.length + 1);
  const parts = token.split('.');
  if (parts.length !== 3) return false;

  const [expStr, nonce, providedSig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return false;
  }

  const expectedSig = await signPayload(`${expStr}.${nonce}`, env.SESSION_SECRET);
  const sigA = fromBase64Url(providedSig);
  const sigB = fromBase64Url(expectedSig);
  if (!sigA || !sigB || sigA.length !== sigB.length) return false;

  let diff = 0;
  for (let i = 0; i < sigA.length; i++) {
    diff |= sigA[i] ^ sigB[i];
  }
  return diff === 0;
}

export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get('Origin');
  if (!origin) return true;
  try {
    const reqUrl = new URL(request.url);
    return origin === reqUrl.origin;
  } catch {
    return false;
  }
}

export async function checkLoginRateLimit(request: Request, env: Env): Promise<boolean> {
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const key = `ratelimit:login:${ip}`;
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const maxAttempts = 5;

  if (env.VIBE_ART_KV) {
    const raw = await env.VIBE_ART_KV.get(key);
    const count = raw ? Number(raw) : 0;
    if (count >= maxAttempts) return false;
    await env.VIBE_ART_KV.put(key, String(count + 1), { expirationTtl: 900 });
    return true;
  }

  const entry = memoryRateLimits.get(key);
  if (entry && entry.resetAt > now) {
    if (entry.count >= maxAttempts) return false;
    entry.count += 1;
    return true;
  }
  memoryRateLimits.set(key, { count: 1, resetAt: now + windowMs });
  return true;
}

export function isJsonContentType(request: Request): boolean {
  const ct = request.headers.get('Content-Type') || '';
  return ct.toLowerCase().includes('application/json');
}

export function jsonResponse(body: unknown, status = 200, extraHeaders?: HeadersInit): Response {
  const headers = new Headers(extraHeaders);
  headers.set('Content-Type', 'application/json; charset=utf-8');
  headers.set('Cache-Control', 'no-store');
  headers.set('X-Content-Type-Options', 'nosniff');
  return new Response(JSON.stringify(body), { status, headers });
}
