import { Eye } from 'lucide-react';
import type { Artwork } from '../types/artwork';
import { formatBRL } from '../utils/pix';

interface ArtworkCardProps {
  artwork: Artwork;
  onSelect: (artwork: Artwork) => void;
}

const STATUS_BADGE: Record<Artwork['status'], { label: string; className: string }> = {
  available: {
    label: 'Disponível',
    className: 'bg-emerald-50/95 text-emerald-700 border-emerald-200',
  },
  reserved: {
    label: 'Reservado',
    className: 'bg-amber-50/95 text-amber-700 border-amber-200',
  },
  sold: {
    label: 'Vendido • Portfólio',
    className: 'bg-violet-950/85 text-violet-100 border-violet-700',
  },
};

export function ArtworkCard({ artwork, onSelect }: ArtworkCardProps) {
  const cover = artwork.photos[0]?.url || '/imagens/quadros/crepusculo-em-lavanda/frontal.jpg';
  const badge = STATUS_BADGE[artwork.status];

  return (
    <article
      onClick={() => onSelect(artwork)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(artwork);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`Ver detalhes do quadro ${artwork.title}, ${formatBRL(artwork.price)}`}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-3xl border border-violet-200/70 bg-white/90 shadow-sm shadow-violet-900/5 transition-all duration-300 hover:-translate-y-1 hover:border-violet-300 hover:shadow-xl hover:shadow-violet-500/10 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-violet-50">
        <img
          src={cover}
          alt={artwork.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        <span
          className={`absolute left-3 top-3 rounded-full border px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm ${badge.className}`}
        >
          {badge.label}
        </span>

        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-[#1E1633]/75 via-[#1E1633]/25 to-transparent px-4 pb-3 pt-10 opacity-95 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-[#3B0764]">
            <Eye className="h-3.5 w-3.5" />
            Ver ângulos e comprar
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8B5CF6]">
              {artwork.category}
            </span>
            <h3 className="mt-0.5 font-display text-2xl font-semibold leading-tight text-[#1E1633]">
              {artwork.title}
            </h3>
          </div>
          <span className="shrink-0 rounded-xl bg-violet-50 px-2.5 py-1 text-base font-bold text-[#6D28D9]">
            {formatBRL(artwork.price)}
          </span>
        </div>

        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#5E4F7A]">
          {artwork.shortDescription}
        </p>

        <div className="mt-auto flex items-center justify-between border-t border-violet-100 pt-3 text-[11px] font-medium text-[#7B6C98]">
          <span>{artwork.technique}</span>
          <span>{artwork.dimensions}</span>
        </div>
      </div>
    </article>
  );
}
