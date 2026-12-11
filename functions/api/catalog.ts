import { isJsonContentType, isSameOrigin, jsonResponse, verifySessionRequest, type Env } from './_lib/auth';

const CATALOG_KV_KEY = 'vibe_art:catalog:v1';
const MAX_PAYLOAD_BYTES = 256 * 1024;
const ALLOWED_STATUSES = new Set(['available', 'reserved', 'sold']);
const ALLOWED_CATEGORIES = new Set(['Natureza', 'Botânica', 'Céus & Águas', 'Poético']);
const ALLOWED_CROPS = new Set(['full', 'detail-top', 'detail-center', 'ambient']);
const ALLOWED_PIX_TYPES = new Set(['phone', 'cpf', 'cnpj', 'email', 'evp']);

const ALLOWED_POSITIONS = new Set(['frontal', 'lateral', 'superior', 'traseira', 'detalhe']);

function isSafeImageUrl(url: string): boolean {
  if ((url.startsWith('/imagens/') || url.startsWith('/artworks/')) && !url.includes('..')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function cleanString(value: unknown, maxLen: number): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > maxLen) return null;
  return trimmed;
}

function validateCatalogPayload(raw: unknown): { ok: true; data: Record<string, unknown> } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Payload inválido.' };
  }

  const obj = raw as Record<string, unknown>;
  const settings = obj.settings as Record<string, unknown> | undefined;
  const artworks = obj.artworks;

  if (!settings || typeof settings !== 'object' || !Array.isArray(artworks)) {
    return { ok: false, error: 'Estrutura de catálogo inválida.' };
  }

  if (artworks.length === 0 || artworks.length > 60) {
    return { ok: false, error: 'Quantidade de quadros fora do limite permitido (1 a 60).' };
  }

  const brandName = cleanString(settings.brandName, 60);
  const artistName = cleanString(settings.artistName, 80);
  const artistBio = cleanString(settings.artistBio, 1000);
  const rawWhatsapp = cleanString(settings.whatsappNumber, 30);
  const whatsappDigits = rawWhatsapp ? rawWhatsapp.replace(/\D/g, '') : '';
  const whatsappNumber = /^\d{10,13}$/.test(whatsappDigits) ? whatsappDigits : null;
  const pixKeyType =
    typeof settings.pixKeyType === 'string' && ALLOWED_PIX_TYPES.has(settings.pixKeyType)
      ? settings.pixKeyType
      : 'phone';
  const pixKey = cleanString(settings.pixKey, 77);
  const pixHolderName = cleanString(settings.pixHolderName, 60);
  const pixCity = cleanString(settings.pixCity, 40);
  const artistAge = Number(settings.artistAge);
  const minDepositPercent = Number(settings.minDepositPercent);

  if (
    !brandName ||
    !artistName ||
    !artistBio ||
    !whatsappNumber ||
    !pixKey ||
    !pixHolderName ||
    !pixCity ||
    !Number.isFinite(artistAge) ||
    artistAge < 10 ||
    artistAge > 120 ||
    !Number.isFinite(minDepositPercent) ||
    minDepositPercent < 20 ||
    minDepositPercent > 100
  ) {
    return { ok: false, error: 'Configurações da loja inválidas.' };
  }

  const sanitizedArtworks = [];
  const seenIds = new Set<string>();
  for (const item of artworks) {
    if (!item || typeof item !== 'object') {
      return { ok: false, error: 'Item de obra inválido.' };
    }
    const a = item as Record<string, unknown>;
    const id = cleanString(a.id, 40);
    if (!id || seenIds.has(id)) {
      return { ok: false, error: 'ID de obra inválido ou duplicado.' };
    }
    seenIds.add(id);
    const title = cleanString(a.title, 100);
    const dimensions = cleanString(a.dimensions, 40);
    const technique = cleanString(a.technique, 80);
    const shortDescription = cleanString(a.shortDescription, 300);
    const artistConcept = cleanString(a.artistConcept, 1000);
    const openInterpretationNote = cleanString(a.openInterpretationNote, 600);
    const price = Number(a.price);
    const status = typeof a.status === 'string' && ALLOWED_STATUSES.has(a.status) ? a.status : null;
    const category =
      typeof a.category === 'string' && ALLOWED_CATEGORIES.has(a.category) ? a.category : null;

    if (
      !id ||
      !title ||
      !dimensions ||
      !technique ||
      !shortDescription ||
      !artistConcept ||
      !openInterpretationNote ||
      !status ||
      !category ||
      !Number.isFinite(price) ||
      price < 1 ||
      price > 50000
    ) {
      return { ok: false, error: `Dados inválidos na obra "${String(a.title || 'sem título')}".` };
    }

    if (!Array.isArray(a.photos) || a.photos.length === 0 || a.photos.length > 8) {
      return { ok: false, error: `Fotos inválidas na obra "${title}".` };
    }

    const sanitizedPhotos = [];
    for (const p of a.photos) {
      if (!p || typeof p !== 'object') {
        return { ok: false, error: `Foto inválida na obra "${title}".` };
      }
      const photo = p as Record<string, unknown>;
      const url = cleanString(photo.url, 500);
      const caption = cleanString(photo.caption, 160);
      const cropPreset =
        typeof photo.cropPreset === 'string' && ALLOWED_CROPS.has(photo.cropPreset)
          ? photo.cropPreset
          : 'full';
      const position =
        typeof photo.position === 'string' && ALLOWED_POSITIONS.has(photo.position)
          ? photo.position
          : 'frontal';

      if (!url || !caption || !isSafeImageUrl(url)) {
        return { ok: false, error: `URL de imagem não permitida na obra "${title}".` };
      }
      sanitizedPhotos.push({ url, caption, position, cropPreset });
    }

    sanitizedArtworks.push({
      id,
      title,
      price: Math.round(price * 100) / 100,
      dimensions,
      technique,
      category,
      status,
      shortDescription,
      artistConcept,
      openInterpretationNote,
      photos: sanitizedPhotos,
      featured: Boolean(a.featured),
      createdAt: typeof a.createdAt === 'string' ? a.createdAt.slice(0, 30) : undefined,
      soldAt: typeof a.soldAt === 'string' ? a.soldAt.slice(0, 30) : undefined,
    });
  }

  return {
    ok: true,
    data: {
      updatedAt: new Date().toISOString(),
      settings: {
        brandName,
        artistName,
        artistAge: Math.round(artistAge),
        artistBio,
        whatsappNumber,
        pixKey,
        pixKeyType,
        pixHolderName,
        pixCity,
        minDepositPercent: Math.round(minDepositPercent),
      },
      artworks: sanitizedArtworks,
    },
  };
}

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  if (!env.VIBE_ART_KV) {
    return jsonResponse({ error: 'KV não configurado.' }, 404);
  }
  const saved = await env.VIBE_ART_KV.get(CATALOG_KV_KEY);
  if (!saved) {
    return jsonResponse({ error: 'Catálogo ainda não personalizado.' }, 404);
  }
  return new Response(saved, {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=30',
      'X-Content-Type-Options': 'nosniff',
    },
  });
};

export const onRequestPut: PagesFunction<Env> = async ({ request, env }) => {
  if (!isSameOrigin(request)) {
    return jsonResponse({ error: 'Origem não autorizada.' }, 403);
  }

  if (!isJsonContentType(request)) {
    return jsonResponse({ error: 'Content-Type deve ser application/json.' }, 415);
  }

  const contentLength = Number(request.headers.get('Content-Length') || '0');
  if (Number.isFinite(contentLength) && contentLength > MAX_PAYLOAD_BYTES) {
    return jsonResponse({ error: 'Payload excede o limite permitido.' }, 413);
  }

  const authenticated = await verifySessionRequest(request, env);
  if (!authenticated) {
    return jsonResponse({ error: 'Acesso não autorizado.' }, 401);
  }

  if (!env.VIBE_ART_KV) {
    return jsonResponse({ error: 'Armazenamento KV não vinculado no Cloudflare Pages.' }, 503);
  }

  let body: unknown;
  try {
    const rawText = await request.text();
    if (rawText.length > MAX_PAYLOAD_BYTES) {
      return jsonResponse({ error: 'Payload excede o limite permitido.' }, 413);
    }
    body = JSON.parse(rawText);
  } catch {
    return jsonResponse({ error: 'JSON inválido.' }, 400);
  }

  const validated = validateCatalogPayload(body);
  if (!validated.ok) {
    return jsonResponse({ error: validated.error }, 400);
  }

  await env.VIBE_ART_KV.put(CATALOG_KV_KEY, JSON.stringify(validated.data));
  return jsonResponse(validated.data, 200);
};
