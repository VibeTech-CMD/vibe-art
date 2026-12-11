import { ArrowDown, Flame, Palette, Sparkles } from 'lucide-react';
import type { Artwork, StoreSettings } from '../types/artwork';
import { formatBRL } from '../utils/pix';

interface HeroProps {
  settings: StoreSettings;
  availableCount: number;
  featuredArtworks: Artwork[];
  onSelectArtwork: (artwork: Artwork) => void;
}

export function Hero({
  settings,
  availableCount,
  featuredArtworks,
  onSelectArtwork,
}: HeroProps) {
  const showcase = featuredArtworks.slice(0, 4);

  return (
    <section className="relative overflow-hidden pb-16 pt-10 sm:pb-24 sm:pt-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-300/70 bg-white/80 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#6D28D9] shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-[#9333EA]" />
              Ateliê Autoral • Pinturas à Mão
            </div>

            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.08] text-[#1E1633] sm:text-5xl lg:text-6xl">
              Arte delicada, viva e feita à mão para{' '}
              <span className="bg-gradient-to-r from-[#6D28D9] via-[#9333EA] to-[#C026D3] bg-clip-text text-transparent">
                sentir no seu espaço.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4E406B] sm:text-lg">
              Bem-vindo ao <strong className="font-semibold text-[#2E1E52]">{settings.brandName}</strong>.
              Aqui você conhece os quadros autorais de{' '}
              <strong className="font-semibold text-[#2E1E52]">{settings.artistName}</strong> — obras
              inspiradas na natureza e em olhares sensíveis, criadas para levar cultura e leveza ao dia
              a dia por valores acessíveis.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#galeria"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#9333EA] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/25 transition-all hover:translate-y-[-1px] hover:brightness-110"
              >
                Explorar {availableCount} quadros disponíveis
                <ArrowDown className="h-4 w-4" />
              </a>

              <a
                href="#encomendas"
                className="inline-flex items-center gap-2 rounded-full border border-violet-300/80 bg-white/85 px-6 py-3 text-sm font-semibold text-[#4C1D95] transition-colors hover:border-violet-400 hover:bg-violet-50"
              >
                <Palette className="h-4 w-4 text-[#7C3AED]" />
                Pedir obra sob encomenda
              </a>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-[#5E4E7C]">
              <span>• Reserva a partir de {settings.minDepositPercent}% via Pix</span>
              <span>• Atendimento direto com a artista no WhatsApp</span>
              <span>• Obras únicas pintadas à mão</span>
            </div>
          </div>

          {/* Dynamic 4-artwork Trending / Recent Mosaic */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              <div
                aria-hidden="true"
                className="absolute -inset-4 rounded-[2.25rem] bg-gradient-to-tr from-[#C4B5FD]/70 via-[#E9D5FF]/60 to-[#F5D0FE]/60 blur-2xl"
              />
              <div className="glass-card relative overflow-hidden rounded-[2rem] p-4 shadow-xl shadow-violet-900/10">
                <div className="mb-3 flex items-center justify-between px-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#6D28D9]">
                    <Flame className="h-3.5 w-3.5 text-[#9333EA]" />
                    Em alta & Recentes
                  </span>
                  <span className="rounded-full bg-violet-100/90 px-2.5 py-0.5 text-[11px] font-semibold text-[#5B21B6]">
                    A partir de R$ 10
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {showcase.map((art) => (
                    <button
                      key={art.id}
                      type="button"
                      onClick={() => onSelectArtwork(art)}
                      className="group relative overflow-hidden rounded-2xl bg-violet-100 text-left shadow-sm transition-all hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#7C3AED] cursor-pointer"
                    >
                      <img
                        src={art.photos[0]?.url}
                        alt={art.title}
                        className="aspect-[4/4.3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1E1633]/85 via-[#1E1633]/35 to-transparent p-2.5 pt-8 text-white">
                        <p className="truncate font-display text-base font-semibold leading-tight">
                          {art.title}
                        </p>
                        <p className="text-[11px] font-semibold text-violet-200">
                          {formatBRL(art.price)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
