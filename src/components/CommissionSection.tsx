import { MessageCircle, Palette, Sparkles } from 'lucide-react';
import type { StoreSettings } from '../types/artwork';
import { buildWhatsAppUrl } from '../utils/whatsapp';

interface CommissionSectionProps {
  settings: StoreSettings;
}

export function CommissionSection({ settings }: CommissionSectionProps) {
  const commissionUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Olá, ${settings.artistName}! Gostaria de encomendar um quadro personalizado pelo ${settings.brandName}. Pode me contar os tamanhos e tipos de tinta disponíveis?`
  );

  return (
    <section id="encomendas" className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2.25rem] bg-gradient-to-br from-[#3B0764] via-[#5B21B6] to-[#7C3AED] p-8 text-white shadow-2xl shadow-violet-900/20 sm:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-fuchsia-400/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-10 h-64 w-64 rounded-full bg-violet-300/20 blur-3xl"
          />

          <div className="relative grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-violet-100 backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5" />
                Encomendas Personalizadas
              </span>
              <h2 className="mt-4 font-display text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl">
                Quer um quadro pintado especialmente para a sua história?
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-violet-100/90 sm:text-base">
                Além das obras disponíveis na galeria, a {settings.artistName} pinta sob solicitação:
                você escolhe o tema (paisagem, flores, céus, memória especial), o tamanho da tela e o
                tipo de tinta. Com um sinal a partir de {settings.minDepositPercent}% no Pix, sua obra
                já entra em produção.
              </p>
            </div>

            <div className="flex flex-col gap-3 lg:col-span-4 lg:items-end">
              <a
                href={commissionUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-bold text-[#4C1D95] shadow-lg transition hover:bg-violet-50 lg:w-auto"
              >
                <MessageCircle className="h-4 w-4" />
                Solicitar quadro no WhatsApp
              </a>
              <span className="inline-flex items-center justify-center gap-1.5 text-xs text-violet-200 lg:justify-end">
                <Palette className="h-3.5 w-3.5" />
                Valores médios de R$ 10 a R$ 25 conforme tamanho e tinta
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
