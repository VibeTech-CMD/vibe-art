import { Brush, Heart, Leaf } from 'lucide-react';
import type { StoreSettings } from '../types/artwork';

interface AboutArtistProps {
  settings: StoreSettings;
}

export function AboutArtist({ settings }: AboutArtistProps) {
  return (
    <section id="sobre" className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="glass-card overflow-hidden rounded-[2rem] p-6 shadow-lg shadow-violet-900/5 sm:p-10 lg:p-12">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7C3AED]">
                Sobre a Artista
              </span>
              <h2 className="mt-2 font-display text-3xl font-semibold text-[#1E1633] sm:text-4xl">
                {settings.artistName}, {settings.artistAge} anos — pinceladas que carregam sensibilidade
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#52456E]">
                {settings.artistBio}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#645582]">
                Para a Christine, pintar é uma conversa aberta: cada quadro nasce de uma observação
                pessoal — uma flor, um céu lilás, o movimento da água — mas só se completa de verdade
                no olhar de quem o recebe, pois cada pessoa interpreta a arte a partir das próprias
                vivências e cultura.
              </p>

              <div className="mt-7 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-violet-200/70 bg-white/80 p-4">
                  <Leaf className="h-5 w-5 text-[#7C3AED]" />
                  <h3 className="mt-2.5 font-sans text-sm font-semibold text-[#251742]">
                    Inspiração Natural
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#645582]">
                    Paisagens, botânica e cenas poéticas com olhar contemporâneo.
                  </p>
                </div>

                <div className="rounded-2xl border border-violet-200/70 bg-white/80 p-4">
                  <Brush className="h-5 w-5 text-[#9333EA]" />
                  <h3 className="mt-2.5 font-sans text-sm font-semibold text-[#251742]">
                    100% Pintado à Mão
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#645582]">
                    Acrílica, aquarela e guache com cuidado em cada detalhe.
                  </p>
                </div>

                <div className="rounded-2xl border border-violet-200/70 bg-white/80 p-4">
                  <Heart className="h-5 w-5 text-[#C026D3]" />
                  <h3 className="mt-2.5 font-sans text-sm font-semibold text-[#251742]">
                    Cultura Acessível
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#645582]">
                    Valores pensados para aproximar a arte autoral de todos.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-3xl bg-gradient-to-br from-[#F3E8FF] via-[#EDE9FE] to-[#FCE7F3] p-6 sm:p-8">
                <div className="overflow-hidden rounded-2xl border-4 border-white shadow-md">
                  <img
                    src="/imagens/quadros/beija-flor-e-lavanda/frontal.jpg"
                    alt="Obra botânica em aquarela por Christine Diogo"
                    className="aspect-[4/5] w-full object-cover"
                  />
                </div>
                <blockquote className="mt-5 border-l-2 border-[#7C3AED] pl-4 font-display text-lg italic text-[#3B2667]">
                  “A pintura começa nas minhas mãos, mas ganha um novo significado em cada olhar que a
                  escolhe.”
                </blockquote>
                <p className="mt-2 pl-4 text-xs font-semibold uppercase tracking-widest text-[#7C3AED]">
                  — {settings.artistName}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
