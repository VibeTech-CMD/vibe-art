import { useState } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';
import { Logo } from './Logo';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import type { StoreSettings } from '../types/artwork';

interface NavbarProps {
  settings: StoreSettings;
  onSecretTrigger: () => void;
}

export function Navbar({ settings, onSecretTrigger }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const whatsappCommissionUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Olá, ${settings.artistName}! Vim pelo site ${settings.brandName} e gostaria de conversar sobre um quadro ou encomenda personalizada.`
  );

  return (
    <header className="sticky top-0 z-40 border-b border-violet-200/60 bg-[#FAF8FF]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Logo
          brandName={settings.brandName}
          artistName={settings.artistName}
          onSecretTrigger={onSecretTrigger}
        />

        <nav className="hidden items-center gap-6 text-sm font-medium text-[#4A3B69] md:flex">
          <a href="#galeria" className="transition-colors hover:text-[#7C3AED]">
            Galeria
          </a>
          <a href="#historico" className="transition-colors hover:text-[#7C3AED]">
            Histórico
          </a>
          <a href="#sobre" className="transition-colors hover:text-[#7C3AED]">
            Sobre a Artista
          </a>
          <a href="#encomendas" className="transition-colors hover:text-[#7C3AED]">
            Sob Encomenda
          </a>
          <a
            href={whatsappCommissionUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#9333EA] px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-violet-500/25 transition-all hover:brightness-110"
          >
            <MessageCircle className="h-4 w-4" />
            Falar no WhatsApp
          </a>
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Abrir menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-violet-200 bg-white/80 text-[#3B2667] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-violet-200/60 bg-[#FAF8FF] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium text-[#4A3B69]">
            <a
              href="#galeria"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-violet-100/70"
            >
              Galeria de Quadros
            </a>
            <a
              href="#historico"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-violet-100/70"
            >
              Histórico de Obras Vendidas
            </a>
            <a
              href="#sobre"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-violet-100/70"
            >
              Sobre a {settings.artistName.split(' ')[0]}
            </a>
            <a
              href="#encomendas"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-violet-100/70"
            >
              Encomendas Personalizadas
            </a>
            <a
              href={whatsappCommissionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#9333EA] px-4 py-2.5 text-sm font-semibold text-white shadow-sm"
            >
              <MessageCircle className="h-4 w-4" />
              Falar no WhatsApp
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
