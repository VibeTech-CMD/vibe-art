import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  MessageCircle,
  QrCode,
  Sparkles,
  X,
} from 'lucide-react';
import type { Artwork, StoreSettings } from '../types/artwork';
import { formatBRL, generatePixBrCode, normalizePixKey } from '../utils/pix';
import { buildWhatsAppUrl } from '../utils/whatsapp';

interface ArtworkModalProps {
  artwork: Artwork;
  settings: StoreSettings;
  onClose: () => void;
}

export function ArtworkModal({ artwork, settings, onClose }: ArtworkModalProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [showPixPanel, setShowPixPanel] = useState(false);
  const [percent, setPercent] = useState<number>(settings.minDepositPercent || 20);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const photos = artwork.photos.length > 0
    ? artwork.photos
    : [{ url: '/imagens/quadros/crepusculo-em-lavanda/frontal.jpg', caption: 'Visão frontal da obra', cropPreset: 'full' as const }];

  const currentPhoto = photos[slideIndex] || photos[0];
  const minPercent = Math.max(20, Math.min(100, settings.minDepositPercent || 20));
  const clampedPercent = Math.max(minPercent, Math.min(100, percent));
  const paymentAmount = useMemo(() => {
    const raw = (artwork.price * clampedPercent) / 100;
    return Math.round(raw * 100) / 100;
  }, [artwork.price, clampedPercent]);

  const pixCode = useMemo(() => {
    return generatePixBrCode({
      pixKey: settings.pixKey,
      pixKeyType: settings.pixKeyType || 'phone',
      merchantName: settings.pixHolderName,
      merchantCity: settings.pixCity,
      amount: paymentAmount,
      txid: `VIBE${artwork.id.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()}`,
      description: artwork.title,
    });
  }, [settings, paymentAmount, artwork.id, artwork.title]);

  useEffect(() => {
    let active = true;
    if (!showPixPanel) return;

    QRCode.toDataURL(pixCode, {
      width: 240,
      margin: 1,
      color: {
        dark: '#251742',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [pixCode, showPixPanel]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setSlideIndex((i) => (i + 1) % photos.length);
      if (e.key === 'ArrowLeft') setSlideIndex((i) => (i - 1 + photos.length) % photos.length);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose, photos.length]);

  const handleCopyPix = async () => {
    try {
      await navigator.clipboard.writeText(pixCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const whatsappDoubtUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Olá, ${settings.artistName}! Vi o quadro "${artwork.title}" (${artwork.dimensions}, ${formatBRL(artwork.price)}) no ${settings.brandName} e gostaria de tirar uma dúvida.`
  );

  const whatsappReceiptUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Olá, ${settings.artistName}! Acabei de fazer o Pix de ${clampedPercent}% (${formatBRL(paymentAmount)}) para ${clampedPercent === 100 ? 'adquirir' : 'reservar'} o quadro "${artwork.title}" (${formatBRL(artwork.price)}). Segue o comprovante!`
  );

  const renderPhotoFrame = () => {
    const preset = currentPhoto.cropPreset || 'full';

    if (preset === 'ambient') {
      return (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#F3EEFF] via-[#FAF8FF] to-[#EFE8FF] p-8 sm:p-10">
          <div className="relative w-3/4 max-w-[280px] rounded-md border-[10px] border-white bg-white shadow-[0_20px_50px_rgba(46,23,96,0.22)]">
            <img
              src={currentPhoto.url}
              alt={`${artwork.title} — ${currentPhoto.caption}`}
              className="aspect-[4/5] w-full object-cover"
            />
          </div>
        </div>
      );
    }

    const scaleClass =
      preset === 'detail-center'
        ? 'scale-150 object-center'
        : preset === 'detail-top'
          ? 'scale-150 object-top'
          : 'scale-100 object-center';

    return (
      <img
        src={currentPhoto.url}
        alt={`${artwork.title} — ${currentPhoto.caption}`}
        className={`h-full w-full object-cover transition-transform duration-500 ${scaleClass}`}
      />
    );
  };

  const isUnavailable = artwork.status === 'sold';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#180E2B]/70 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="artwork-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-[2rem] border border-violet-200/80 bg-[#FDFBFF] shadow-2xl shadow-violet-950/30">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar detalhes da obra"
          className="absolute right-4 top-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-violet-200 bg-white/90 text-[#2E1E52] shadow-sm transition-colors hover:bg-violet-100"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid lg:grid-cols-12">
          {/* Left column: Multi-angle Carousel */}
          <div className="flex flex-col bg-[#F5F0FF]/60 p-4 sm:p-6 lg:col-span-6">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-violet-200/70 bg-white shadow-inner">
              {renderPhotoFrame()}

              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setSlideIndex((i) => (i - 1 + photos.length) % photos.length)}
                    aria-label="Foto anterior"
                    className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#2E1E52] shadow-md transition hover:bg-white"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSlideIndex((i) => (i + 1) % photos.length)}
                    aria-label="Próxima foto"
                    className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#2E1E52] shadow-md transition hover:bg-white"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}

              <div className="absolute bottom-3 left-3 right-3 rounded-xl bg-[#1E1633]/75 px-3 py-1.5 text-center text-xs font-medium text-white backdrop-blur-sm">
                {currentPhoto.caption} ({slideIndex + 1}/{photos.length})
              </div>
            </div>

            {photos.length > 1 && (
              <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
                {photos.map((photo, idx) => (
                  <button
                    key={`${photo.url}-${idx}`}
                    type="button"
                    onClick={() => setSlideIndex(idx)}
                    className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                      idx === slideIndex
                        ? 'border-[#7C3AED] ring-2 ring-[#7C3AED]/25'
                        : 'border-violet-200/80 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={photo.url}
                      alt={photo.caption}
                      className={`h-full w-full object-cover ${
                        photo.cropPreset === 'detail-center'
                          ? 'scale-150'
                          : photo.cropPreset === 'detail-top'
                            ? 'scale-150 object-top'
                            : ''
                      }`}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right column: Details, Concept & Conversion */}
          <div className="flex flex-col p-5 sm:p-7 lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2 pr-10">
              <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-[#6D28D9]">
                {artwork.category}
              </span>
              <span className="rounded-full border border-violet-200 bg-white px-3 py-1 text-xs font-medium text-[#5B4E75]">
                {artwork.dimensions}
              </span>
              <span className="rounded-full border border-violet-200 bg-white px-3 py-1 text-xs font-medium text-[#5B4E75]">
                {artwork.technique}
              </span>
            </div>

            <h2
              id="artwork-modal-title"
              className="mt-3 font-display text-3xl font-semibold text-[#1E1633] sm:text-4xl"
            >
              {artwork.title}
            </h2>

            <div className="mt-2 flex items-baseline gap-3">
              <span className="text-3xl font-bold text-[#6D28D9]">
                {formatBRL(artwork.price)}
              </span>
              <span className="text-xs font-medium text-[#6B5D87]">
                ou reserve a partir de {formatBRL((artwork.price * minPercent) / 100)} ({minPercent}% no Pix)
              </span>
            </div>

            {/* Artist Concept */}
            <div className="mt-5 space-y-3 rounded-2xl border border-violet-200/70 bg-violet-50/50 p-4">
              <div>
                <h3 className="flex items-center gap-1.5 font-sans text-xs font-bold uppercase tracking-wider text-[#6D28D9]">
                  <Sparkles className="h-3.5 w-3.5" />
                  O olhar da artista ({settings.artistName})
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#3E3159]">
                  {artwork.artistConcept}
                </p>
              </div>
              <div className="border-t border-violet-200/70 pt-3">
                <p className="text-xs italic leading-relaxed text-[#645582]">
                  {artwork.openInterpretationNote}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-5 flex flex-col gap-3">
              {!isUnavailable ? (
                <>
                  <button
                    type="button"
                    onClick={() => setShowPixPanel((prev) => !prev)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#9333EA] px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/25 transition hover:brightness-110 cursor-pointer"
                  >
                    <QrCode className="h-4 w-4" />
                    {showPixPanel ? 'Ocultar pagamento Pix' : 'Quero esta obra — Pagar ou Reservar via Pix'}
                  </button>

                  <a
                    href={whatsappDoubtUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/80 px-5 py-3 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Ficou com alguma dúvida? Chamar no WhatsApp
                  </a>
                </>
              ) : (
                <div className="rounded-2xl border border-violet-200 bg-violet-50 p-4 text-center">
                  <p className="text-sm font-semibold text-[#3B2667]">
                    Esta obra já encontrou um novo lar.
                  </p>
                  <a
                    href={buildWhatsAppUrl(
                      settings.whatsappNumber,
                      `Olá, ${settings.artistName}! Vi que a obra "${artwork.title}" já foi vendida, mas adorei o estilo. Você aceita encomenda parecida?`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#7C3AED] px-5 py-2.5 text-xs font-semibold text-white"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Encomendar uma obra parecida no WhatsApp
                  </a>
                </div>
              )}
            </div>

            {/* Interactive Pix Panel (20% to 100%) */}
            {showPixPanel && !isUnavailable && (
              <div className="mt-5 rounded-2xl border border-violet-300/80 bg-white p-4 shadow-md shadow-violet-500/10 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-sans text-sm font-bold text-[#1E1633]">
                    Escolha o valor do Pix
                  </h3>
                  <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-bold text-[#6D28D9]">
                    {clampedPercent}% • {formatBRL(paymentAmount)}
                  </span>
                </div>

                <p className="mt-1 text-xs text-[#645582]">
                  Envie a partir de <strong>{minPercent}%</strong> para garantir sua reserva ou{' '}
                  <strong>100%</strong> para já concluir a compra da obra.
                </p>

                <div className="mt-3 grid grid-cols-3 gap-2">
                  {[minPercent, 50, 100].map((presetPct) => (
                    <button
                      key={presetPct}
                      type="button"
                      onClick={() => setPercent(presetPct)}
                      className={`rounded-xl border px-2.5 py-2 text-xs font-semibold transition cursor-pointer ${
                        clampedPercent === presetPct
                          ? 'border-[#7C3AED] bg-[#7C3AED] text-white'
                          : 'border-violet-200 bg-violet-50/60 text-[#4C1D95] hover:bg-violet-100'
                      }`}
                    >
                      {presetPct === minPercent
                        ? `${presetPct}% Sinal`
                        : presetPct === 100
                          ? '100% Integral'
                          : `${presetPct}% Metade`}
                    </button>
                  ))}
                </div>

                <div className="mt-3">
                  <label htmlFor="pix-percent-range" className="sr-only">
                    Porcentagem do Pix
                  </label>
                  <input
                    id="pix-percent-range"
                    type="range"
                    min={minPercent}
                    max={100}
                    step={5}
                    value={clampedPercent}
                    onChange={(e) => setPercent(Number(e.target.value))}
                    className="w-full accent-[#7C3AED]"
                  />
                </div>

                <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row">
                  {qrDataUrl && (
                    <div className="shrink-0 rounded-2xl border border-violet-200 bg-white p-2 shadow-xs">
                      <img
                        src={qrDataUrl}
                        alt={`QR Code Pix de ${formatBRL(paymentAmount)}`}
                        className="h-36 w-36"
                      />
                    </div>
                  )}

                  <div className="flex w-full flex-col gap-2 text-xs">
                    <div className="rounded-xl bg-violet-50/70 p-2.5 text-[#3E3159]">
                      <p>
                        <strong>Chave Pix:</strong> {normalizePixKey(settings.pixKey, settings.pixKeyType || 'phone')}
                      </p>
                      <p>
                        <strong>Titular:</strong> {settings.pixHolderName}
                      </p>
                      <p>
                        <strong>Valor exato:</strong> {formatBRL(paymentAmount)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyPix}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#251742] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#3B2667] cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4 text-emerald-300" />
                          Código Pix Copia e Cola copiado!
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          Copiar Pix Copia e Cola
                        </>
                      )}
                    </button>

                    <a
                      href={whatsappReceiptUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Já fiz o Pix — Enviar comprovante
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
