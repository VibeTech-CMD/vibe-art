import { Logo } from './Logo';
import type { StoreSettings } from '../types/artwork';
import { formatPhoneDisplay } from '../utils/whatsapp';

interface FooterProps {
  settings: StoreSettings;
  onSecretTrigger: () => void;
}

export function Footer({ settings, onSecretTrigger }: FooterProps) {
  return (
    <footer className="border-t border-violet-200/70 bg-white/75 py-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div>
          <Logo
            brandName={settings.brandName}
            artistName={settings.artistName}
            onSecretTrigger={onSecretTrigger}
            size="sm"
          />
          <p className="mt-3 max-w-md text-xs leading-relaxed text-[#645582]">
            Galeria autoral de quadros pintados à mão. Este site não coleta dados pessoais sem seu
            consentimento e não utiliza cookies de rastreamento publicitário (LGPD).
          </p>
        </div>

        <div className="flex flex-col gap-1 text-xs text-[#5B4E75] md:text-right">
          <p className="font-semibold text-[#2E1E52]">
            Contato & Pix: {formatPhoneDisplay(settings.whatsappNumber)}
          </p>
          <p>© {new Date().getFullYear()} {settings.brandName} • {settings.artistName}</p>
        </div>
      </div>
    </footer>
  );
}
