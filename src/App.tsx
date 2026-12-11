import { useEffect, useMemo, useState } from 'react';
import { Filter, History } from 'lucide-react';
import { DEFAULT_CATALOG } from './data/defaultCatalog';
import type { Artwork, CatalogPayload } from './types/artwork';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { AboutArtist } from './components/AboutArtist';
import { ArtworkCard } from './components/ArtworkCard';
import { ArtworkModal } from './components/ArtworkModal';
import { CommissionSection } from './components/CommissionSection';
import { Footer } from './components/Footer';
import { AdminModal } from './components/AdminModal';

const LOCAL_PREVIEW_CATALOG_KEY = 'vibe_art_preview_catalog_v2';
const CATEGORIES = ['Todas', 'Natureza', 'Botânica', 'Céus & Águas', 'Poético'] as const;

export function App() {
  const [catalog, setCatalog] = useState<CatalogPayload>(DEFAULT_CATALOG);
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>('Todas');
  const [selectedArtwork, setSelectedArtwork] = useState<Artwork | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLocalPreview, setIsLocalPreview] = useState(false);

  // Load catalog from Cloudflare Pages Function API (with clean fallback only in DEV)
  useEffect(() => {
    let mounted = true;

    async function loadInitial() {
      let apiReachable = false;
      try {
        const res = await fetch('/api/catalog', { credentials: 'same-origin' });
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          apiReachable = true;
          if (res.ok) {
            const data = (await res.json()) as CatalogPayload;
            if (mounted && data?.artworks?.length) {
              setCatalog(data);
            }
          }
          const sessionRes = await fetch('/api/auth/session', { credentials: 'same-origin' });
          if (mounted && sessionRes.ok) {
            const session = (await sessionRes.json()) as { authenticated?: boolean };
            setIsAuthenticated(Boolean(session.authenticated));
          }
          return;
        }
      } catch {
        // Network error when running Vite dev without Cloudflare Functions
      }

      if (!mounted) return;
      if (import.meta.env.DEV && !apiReachable) {
        setIsLocalPreview(true);
        try {
          const saved = window.localStorage.getItem(LOCAL_PREVIEW_CATALOG_KEY);
          if (saved) {
            const parsed = JSON.parse(saved) as CatalogPayload;
            if (parsed?.artworks?.length && parsed?.settings) {
              setCatalog(parsed);
            }
          }
        } catch {
          // Ignore corrupted preview cache
        }
      }
    }

    loadInitial();
    return () => {
      mounted = false;
    };
  }, []);

  const activeArtworks = useMemo(
    () => catalog.artworks.filter((a) => a.status !== 'sold'),
    [catalog.artworks]
  );

  const soldArtworks = useMemo(
    () => catalog.artworks.filter((a) => a.status === 'sold'),
    [catalog.artworks]
  );

  const filteredArtworks = useMemo(() => {
    if (selectedCategory === 'Todas') return activeArtworks;
    return activeArtworks.filter((a) => a.category === selectedCategory);
  }, [activeArtworks, selectedCategory]);

  // Pick up to 4 featured/most recent active artworks for the Hero showcase
  const heroFeaturedArtworks = useMemo(() => {
    const featured = activeArtworks.filter((a) => a.featured);
    const remaining = activeArtworks.filter((a) => !a.featured);
    const pool = [...featured, ...remaining];
    return pool.length >= 4 ? pool.slice(0, 4) : [...pool, ...soldArtworks].slice(0, 4);
  }, [activeArtworks, soldArtworks]);

  const availableCount = useMemo(
    () => catalog.artworks.filter((a) => a.status === 'available').length,
    [catalog.artworks]
  );

  const handleLogin = async (password: string): Promise<{ ok: boolean; error?: string }> => {
    if (isLocalPreview) {
      if (password.trim().length < 4) {
        return { ok: false, error: 'Digite ao menos 4 caracteres para testar no modo local.' };
      }
      setIsAuthenticated(true);
      return { ok: true };
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ password }),
      });

      if (res.ok) {
        setIsAuthenticated(true);
        return { ok: true };
      }

      const payload = (await res.json().catch(() => ({}))) as { error?: string };
      return { ok: false, error: payload.error || 'Senha incorreta.' };
    } catch {
      return { ok: false, error: 'Erro ao conectar com o servidor.' };
    }
  };

  const handleLogout = async () => {
    if (!isLocalPreview) {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {});
    }
    setIsAuthenticated(false);
    setAdminOpen(false);
  };

  const handleSaveCatalog = async (
    next: CatalogPayload
  ): Promise<{ ok: boolean; error?: string }> => {
    if (isLocalPreview) {
      setCatalog(next);
      try {
        window.localStorage.setItem(LOCAL_PREVIEW_CATALOG_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota issues in preview
      }
      return { ok: true };
    }

    try {
      const res = await fetch('/api/catalog', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(next),
      });

      if (res.ok) {
        const updated = (await res.json()) as CatalogPayload;
        setCatalog(updated);
        return { ok: true };
      }

      const payload = (await res.json().catch(() => ({}))) as { error?: string };
      return { ok: false, error: payload.error || 'Falha ao salvar alterações.' };
    } catch {
      return { ok: false, error: 'Erro de conexão ao salvar.' };
    }
  };

  const handleResetDefault = async () => {
    await handleSaveCatalog(DEFAULT_CATALOG);
  };

  return (
    <div className="bg-atelier-gradient min-h-screen text-[#1E1633]">
      <Navbar settings={catalog.settings} onSecretTrigger={() => setAdminOpen(true)} />

      <main>
        <Hero
          settings={catalog.settings}
          availableCount={availableCount}
          featuredArtworks={heroFeaturedArtworks}
          onSelectArtwork={(item) => setSelectedArtwork(item)}
        />

        {/* Active Gallery Section */}
        <section id="galeria" className="py-12 sm:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7C3AED]">
                  Galeria Autoral
                </span>
                <h2 className="mt-1 font-display text-3xl font-semibold text-[#1E1633] sm:text-4xl">
                  Quadros disponíveis e em exposição
                </h2>
                <p className="mt-2 max-w-xl text-sm text-[#5B4E75]">
                  Clique em qualquer pintura para explorar os ângulos no carrossel, ler o conceito
                  da obra, tirar dúvidas no WhatsApp ou reservar via Pix.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#7B6C98]">
                  <Filter className="h-3.5 w-3.5" />
                </span>
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      selectedCategory === category
                        ? 'bg-[#6D28D9] text-white shadow-sm'
                        : 'border border-violet-200 bg-white/80 text-[#4A3B69] hover:bg-violet-50'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredArtworks.map((artwork) => (
                <ArtworkCard
                  key={artwork.id}
                  artwork={artwork}
                  onSelect={(item) => setSelectedArtwork(item)}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Sold Portfolio History Section */}
        <section id="historico" className="py-12 sm:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="glass-card rounded-[2rem] p-6 sm:p-10">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#7C3AED]">
                    <History className="h-3.5 w-3.5" />
                    Histórico & Portfólio Realizado
                  </span>
                  <h2 className="mt-1 font-display text-3xl font-semibold text-[#1E1633] sm:text-4xl">
                    Obras que já encontraram um lar
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm text-[#5B4E75]">
                    Aqui ficam registradas as pinturas já vendidas por {catalog.settings.artistName}{' '}
                    — um histórico aberto para você conhecer o estilo, a evolução e, se quiser,
                    encomendar uma obra inspirada em alguma delas.
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-violet-100 px-3.5 py-1.5 text-xs font-semibold text-[#5B21B6]">
                  {soldArtworks.length}{' '}
                  {soldArtworks.length === 1 ? 'obra no histórico' : 'obras no histórico'}
                </span>
              </div>

              {soldArtworks.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-dashed border-violet-300/80 bg-white/60 p-8 text-center">
                  <p className="font-display text-2xl font-semibold text-[#2E1E52]">
                    As primeiras obras vendidas aparecerão aqui
                  </p>
                  <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#645582]">
                    Sempre que uma pintura for marcada como vendida no painel da artista, ela passa
                    automaticamente para esta galeria histórica de portfólio.
                  </p>
                </div>
              ) : (
                <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {soldArtworks.map((artwork) => (
                    <ArtworkCard
                      key={artwork.id}
                      artwork={artwork}
                      onSelect={(item) => setSelectedArtwork(item)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        <AboutArtist settings={catalog.settings} />
        <CommissionSection settings={catalog.settings} />
      </main>

      <Footer settings={catalog.settings} onSecretTrigger={() => setAdminOpen(true)} />

      {selectedArtwork && (
        <ArtworkModal
          artwork={selectedArtwork}
          settings={catalog.settings}
          onClose={() => setSelectedArtwork(null)}
        />
      )}

      {adminOpen && (
        <AdminModal
          catalog={catalog}
          isAuthenticated={isAuthenticated}
          isLocalPreview={isLocalPreview}
          onLogin={handleLogin}
          onLogout={handleLogout}
          onSaveCatalog={handleSaveCatalog}
          onResetDefault={handleResetDefault}
          onClose={() => setAdminOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
