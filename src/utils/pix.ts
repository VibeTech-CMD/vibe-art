import type { PixKeyType } from '../types/artwork';

/**
 * Generates an official Brazilian Central Bank EMV/BR Code Pix payload (static/dynamic amount)
 * with CRC16-CCITT (0x1021) checksum. Runs 100% client-side with zero external API calls.
 */

function stripAccents(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9 .\-/+]/g, '')
    .trim();
}

function tlv(id: string, value: string): string {
  const len = value.length.toString().padStart(2, '0');
  return `${id}${len}${value}`;
}

function crc16ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export function normalizePixKey(rawKey: string, keyType: PixKeyType = 'phone'): string {
  const trimmed = rawKey.trim();
  const digits = trimmed.replace(/\D/g, '');

  switch (keyType) {
    case 'phone': {
      if (digits.startsWith('55') && (digits.length === 12 || digits.length === 13)) {
        return `+${digits}`;
      }
      return `+55${digits}`;
    }
    case 'cpf':
    case 'cnpj':
      return digits;
    case 'email':
      return trimmed.toLowerCase();
    case 'evp':
      return trimmed;
    default:
      return trimmed;
  }
}

export interface PixPayloadParams {
  pixKey: string;
  pixKeyType?: PixKeyType;
  merchantName: string;
  merchantCity: string;
  amount: number;
  txid: string;
  description?: string;
}

export function generatePixBrCode({
  pixKey,
  pixKeyType = 'phone',
  merchantName,
  merchantCity,
  amount,
  txid,
  description,
}: PixPayloadParams): string {
  const key = normalizePixKey(pixKey, pixKeyType).slice(0, 77);
  const name = stripAccents(merchantName).toUpperCase().slice(0, 25) || 'CHRISTINE DIOGO';
  const city = stripAccents(merchantCity).toUpperCase().slice(0, 15) || 'RIO DE JANEIRO';
  const cleanTxid =
    txid
      .replace(/[^a-zA-Z0-9]/g, '')
      .toUpperCase()
      .slice(0, 25) || 'VIBEART';

  const safeAmount = Math.max(0.01, Number.isFinite(amount) ? amount : 0.01).toFixed(2);

  let merchantAccountInfo = tlv('00', 'br.gov.bcb.pix') + tlv('01', key);
  if (description) {
    // Keep EMV field 26 total length <= 99 bytes
    const maxDescLen = Math.max(0, 99 - merchantAccountInfo.length - 4);
    const cleanDesc = stripAccents(description).slice(0, Math.min(30, maxDescLen));
    if (cleanDesc) {
      merchantAccountInfo += tlv('02', cleanDesc);
    }
  }

  const additionalData = tlv('05', cleanTxid);

  const payloadWithoutCrc =
    tlv('00', '01') +
    tlv('26', merchantAccountInfo) +
    tlv('52', '0000') +
    tlv('53', '986') +
    tlv('54', safeAmount) +
    tlv('58', 'BR') +
    tlv('59', name) +
    tlv('60', city) +
    tlv('62', additionalData) +
    '6304';

  const crc = crc16ccitt(payloadWithoutCrc);
  return `${payloadWithoutCrc}${crc}`;
}

export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}
