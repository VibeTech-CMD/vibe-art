import { useState } from 'react';
import {
  CheckCircle2,
  History,
  Lock,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type { Artwork, ArtworkStatus, CatalogPayload, PixKeyType, StoreSettings } from '../types/artwork';
import { formatBRL } from '../utils/pix';

interface AdminModalProps {
  catalog: CatalogPayload;
  isAuthenticated: boolean;
  isLocalPreview: boolean;
  onLogin: (password: string) => Promise<{ ok: boolean; error?: string }>;
  onLogout: () => Promise<void>;
  onSaveCatalog: (next: CatalogPayload) => Promise<{ ok: boolean; error?: string }>;
  onResetDefault: () => Promise<void>;
  onClose: () => void;
}

export function AdminModal({
  catalog,
  isAuthenticated,
  isLocalPreview,
  onLogin,
  onLogout,
  onSaveCatalog,
  onResetDefault,
  onClose,
}: AdminModalProps) {
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<'artworks' | 'sold' | 'settings'>('artworks');
  const [draftArtworks, setDraftArtworks] = useState<Artwork[]>(catalog.artworks);
  const [draftSettings, setDraftSettings] = useState<StoreSettings>(catalog.settings);
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState('');

  const activeArtworks = draftArtworks.filter((a) => a.status !== 'sold');
  const soldArtworks = draftArtworks.filter((a) => a.status === 'sold');

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    const result = await onLogin(password);
    setAuthLoading(false);
    if (result.ok) {
      setPassword('');
    } else {
      setAuthError(result.error || 'Credenciais inválidas.');
    }
  };

  const updateArtwork = (id: string, patch: Partial<Artwork>) => {
    setDraftArtworks((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  };

  const markAsSold = (id: string) => {
    updateArtwork(id, {
      status: 'sold',
      featured: false,
      soldAt: new Date().toISOString().slice(0, 10),
    });
  };

  const restoreToAvailable = (id: string) => {
    updateArtwork(id, {
      status: 'available',
      soldAt: undefined,
    });
  };

  const addNewArtwork = () => {
    const num = draftArtworks.length + 1;
    const newId = `obra-${Date.now().toString(36)}`;
    const newItem: Artwork = {
      id: newId,
      title: `Nova Obra #${num}`,
      price: 15,
      dimensions: '15 × 20 cm',
      technique: 'Acrílica sobre tela',
      category: 'Natureza',
      status: 'available',
      featured: true,
      createdAt: new Date().toISOString().slice(0, 10),
      shortDescription: 'Descrição breve da nova pintura autoral.',
      artistConcept: 'Conte aqui o sentimento e o conceito por trás desta obra.',
      openInterpretationNote:
        'Esta é apenas a forma como a Christine enxergou esta pintura. Cada pessoa carrega sua própria história e cultura — sinta-se livre para descobrir o que esta obra desperta em você.',
      photos: [
        {
          url: '/imagens/quadros/crepusculo-em-lavanda/frontal.jpg',
          position: 'frontal',
          caption: 'Visão frontal completa da obra',
          cropPreset: 'full',
        },
        {
          url: '/imagens/quadros/crepusculo-em-lavanda/frontal.jpg',
          position: 'detalhe',
          caption: 'Detalhe das pinceladas',
          cropPreset: 'detail-center',
        },
        {
          url: '/imagens/quadros/crepusculo-em-lavanda/frontal.jpg',
          position: 'lateral',
          caption: 'Simulação emoldurada',
          cropPreset: 'ambient',
        },
      ],
    };
    setDraftArtworks((prev) => [newItem, ...prev]);
  };

  const removeArtwork = (id: string) => {
    setDraftArtworks((prev) => prev.filter((a) => a.id !== id));
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveFeedback('');
    const result = await onSaveCatalog({
      settings: draftSettings,
      artworks: draftArtworks,
      updatedAt: new Date().toISOString(),
    });
    setSaving(false);
    if (result.ok) {
      setSaveFeedback('Alterações salvas com sucesso!');
      window.setTimeout(() => setSaveFeedback(''), 3000);
    } else {
      setSaveFeedback(result.error || 'Não foi possível salvar.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#140B24]/75 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Painel da Artista"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-[2rem] border border-violet-300/60 bg-[#FDFBFF] p-5 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar painel"
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-violet-200 bg-white text-[#2E1E52] hover:bg-violet-50"
        >
          <X className="h-4 w-4" />
        </button>

        {!isAuthenticated ? (
          <div className="mx-auto max-w-md py-6">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-[#6D28D9]">
              <Lock className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-center font-display text-3xl font-semibold text-[#1E1633]">
              Acesso da Artista
            </h2>
            <p className="mt-2 text-center text-xs leading-relaxed text-[#645582]">
              Área reservada para {catalog.settings.artistName} gerenciar valores, obras vendidas,
              destaques da capa e dados de Pix/WhatsApp.
            </p>

            {isLocalPreview && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                <strong>Modo prévia local:</strong> sem backend Cloudflare ativo nesta máquina, o
                login local libera a edição no navegador para testes. Em produção no Cloudflare, a
                senha é validada no servidor com cookie <code>HttpOnly</code>.
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-pass" className="block text-xs font-semibold text-[#3E3159]">
                  Senha de acesso
                </label>
                <input
                  id="admin-pass"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Digite sua senha de artista"
                  className="mt-1.5 w-full rounded-xl border border-violet-200 bg-white px-4 py-2.5 text-sm text-[#1E1633] focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20"
                />
              </div>

              {authError && (
                <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#9333EA] px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
              >
                <ShieldCheck className="h-4 w-4" />
                {authLoading ? 'Verificando...' : 'Entrar no painel'}
              </button>
            </form>
          </div>
        ) : (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-violet-200/70 pb-4 pr-10">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#7C3AED]">
                  Usuário Mestre • {catalog.settings.artistName}
                </span>
                <h2 className="font-display text-3xl font-semibold text-[#1E1633]">
                  Gerenciar Galeria, Vendas & Preços
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#9333EA] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-110 disabled:opacity-60 cursor-pointer"
                >
                  <Save className="h-4 w-4" />
                  {saving ? 'Salvando...' : 'Salvar alterações'}
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-white px-3 py-2 text-xs font-semibold text-[#4A3B69] hover:bg-violet-50 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  Sair
                </button>
              </div>
            </div>

            {saveFeedback && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
                {saveFeedback}
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setTab('artworks')}
                  className={`rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
                    tab === 'artworks'
                      ? 'bg-[#251742] text-white'
                      : 'bg-violet-100/70 text-[#4A3B69] hover:bg-violet-100'
                  }`}
                >
                  Quadros Ativos ({activeArtworks.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab('sold')}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
                    tab === 'sold'
                      ? 'bg-[#251742] text-white'
                      : 'bg-violet-100/70 text-[#4A3B69] hover:bg-violet-100'
                  }`}
                >
                  <History className="h-3.5 w-3.5" />
                  Histórico de Vendidos ({soldArtworks.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab('settings')}
                  className={`rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
                    tab === 'settings'
                      ? 'bg-[#251742] text-white'
                      : 'bg-violet-100/70 text-[#4A3B69] hover:bg-violet-100'
                  }`}
                >
                  Pix, WhatsApp & Bio
                </button>
              </div>

              {tab === 'artworks' && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={addNewArtwork}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-violet-300 bg-violet-50 px-3 py-2 text-xs font-semibold text-[#6D28D9] hover:bg-violet-100 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Novo quadro
                  </button>
                  <button
                    type="button"
                    onClick={onResetDefault}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Restaurar padrão
                  </button>
                </div>
              )}
            </div>

            {tab === 'artworks' && (
              <div className="mt-5 space-y-4">
                {activeArtworks.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-violet-200/80 bg-white p-4 shadow-xs"
                  >
                    <div className="grid gap-4 sm:grid-cols-12">
                      <div className="flex flex-col gap-2 sm:col-span-2">
                        <img
                          src={item.photos[0]?.url || '/imagens/quadros/crepusculo-em-lavanda/frontal.jpg'}
                          alt={item.title}
                          className="aspect-square w-full rounded-xl object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => updateArtwork(item.id, { featured: !item.featured })}
                          className={`inline-flex items-center justify-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition cursor-pointer ${
                            item.featured
                              ? 'border-amber-300 bg-amber-50 text-amber-800'
                              : 'border-violet-200 bg-violet-50/50 text-[#645582] hover:bg-violet-100'
                          }`}
                        >
                          <Star className={`h-3 w-3 ${item.featured ? 'fill-amber-400 text-amber-500' : ''}`} />
                          {item.featured ? 'Na capa' : 'Destacar'}
                        </button>
                      </div>

                      <div className="grid gap-3 sm:col-span-10 sm:grid-cols-3">
                        <div className="sm:col-span-2">
                          <label className="text-[11px] font-semibold text-[#5B4E75]">
                            Nome do quadro
                          </label>
                          <input
                            type="text"
                            value={item.title}
                            onChange={(e) => updateArtwork(item.id, { title: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-violet-200 px-3 py-1.5 text-sm"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-semibold text-[#5B4E75]">
                            Valor (R$) — atual {formatBRL(item.price)}
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={10000}
                            step={0.5}
                            value={item.price}
                            onChange={(e) =>
                              updateArtwork(item.id, {
                                price: Math.max(1, Number(e.target.value) || 1),
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-violet-200 px-3 py-1.5 text-sm font-semibold text-[#6D28D9]"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-semibold text-[#5B4E75]">
                            Status
                          </label>
                          <select
                            value={item.status}
                            onChange={(e) => {
                              const nextStatus = e.target.value as ArtworkStatus;
                              updateArtwork(item.id, {
                                status: nextStatus,
                                soldAt:
                                  nextStatus === 'sold'
                                    ? new Date().toISOString().slice(0, 10)
                                    : undefined,
                              });
                            }}
                            className="mt-1 w-full rounded-lg border border-violet-200 bg-white px-3 py-1.5 text-sm"
                          >
                            <option value="available">Disponível</option>
                            <option value="reserved">Reservado</option>
                            <option value="sold">Vendido (vai para Histórico)</option>
                          </select>
                        </div>

                        <div>
                          <label className="text-[11px] font-semibold text-[#5B4E75]">
                            Dimensões
                          </label>
                          <input
                            type="text"
                            value={item.dimensions}
                            onChange={(e) =>
                              updateArtwork(item.id, { dimensions: e.target.value })
                            }
                            className="mt-1 w-full rounded-lg border border-violet-200 px-3 py-1.5 text-sm"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-semibold text-[#5B4E75]">
                            Técnica / Tinta
                          </label>
                          <input
                            type="text"
                            value={item.technique}
                            onChange={(e) =>
                              updateArtwork(item.id, { technique: e.target.value })
                            }
                            className="mt-1 w-full rounded-lg border border-violet-200 px-3 py-1.5 text-sm"
                          />
                        </div>

                        <div className="sm:col-span-3">
                          <label className="text-[11px] font-semibold text-[#5B4E75]">
                            Conceito da obra (ponto de vista da artista)
                          </label>
                          <textarea
                            rows={2}
                            value={item.artistConcept}
                            onChange={(e) =>
                              updateArtwork(item.id, { artistConcept: e.target.value })
                            }
                            className="mt-1 w-full rounded-lg border border-violet-200 px-3 py-1.5 text-xs"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="text-[11px] font-semibold text-[#5B4E75]">
                            Caminho da foto principal (/imagens/quadros/... ou https://...)
                          </label>
                          <input
                            type="text"
                            value={item.photos[0]?.url || ''}
                            onChange={(e) => {
                              const nextUrl = e.target.value;
                              const updatedPhotos = item.photos.map((p) => ({
                                ...p,
                                url: nextUrl,
                              }));
                              updateArtwork(item.id, { photos: updatedPhotos });
                            }}
                            className="mt-1 w-full rounded-lg border border-violet-200 px-3 py-1.5 text-xs"
                          />
                        </div>

                        <div className="flex flex-wrap items-end justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => markAsSold(item.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Marcar vendido
                          </button>
                          <button
                            type="button"
                            onClick={() => removeArtwork(item.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                            aria-label={`Remover ${item.title}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'sold' && (
              <div className="mt-5 space-y-3">
                {soldArtworks.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-violet-300 bg-violet-50/50 p-8 text-center">
                    <History className="mx-auto h-8 w-8 text-[#8B5CF6]" />
                    <p className="mt-3 text-sm font-semibold text-[#2E1E52]">
                      Nenhuma obra marcada como vendida ainda
                    </p>
                    <p className="mt-1 text-xs text-[#645582]">
                      Quando você clicar em <strong>“Marcar vendido”</strong> em um quadro e salvar,
                      ele passa a aparecer aqui e na vitrine de <strong>Histórico do Portfólio</strong> do site.
                    </p>
                  </div>
                ) : (
                  soldArtworks.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-violet-200/80 bg-white p-4 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-center gap-3.5">
                        <img
                          src={item.photos[0]?.url || '/imagens/quadros/crepusculo-em-lavanda/frontal.jpg'}
                          alt={item.title}
                          className="h-16 w-16 rounded-xl object-cover"
                        />
                        <div>
                          <h3 className="font-display text-xl font-semibold text-[#1E1633]">
                            {item.title}
                          </h3>
                          <p className="text-xs text-[#645582]">
                            {formatBRL(item.price)} • {item.dimensions} • {item.technique}
                          </p>
                          {item.soldAt && (
                            <p className="mt-0.5 text-[11px] font-medium text-[#7C3AED]">
                              Registrado como vendido em {item.soldAt}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => restoreToAvailable(item.id)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-[#5B21B6] hover:bg-violet-100 cursor-pointer"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Voltar para Disponível
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'settings' && (
              <div className="mt-5 grid gap-4 rounded-2xl border border-violet-200/80 bg-white p-5 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-[#3E3159]">Nome do site</label>
                  <input
                    type="text"
                    value={draftSettings.brandName}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, brandName: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-violet-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#3E3159]">Nome da artista</label>
                  <input
                    type="text"
                    value={draftSettings.artistName}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, artistName: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-violet-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#3E3159]">WhatsApp (com DDD)</label>
                  <input
                    type="text"
                    value={draftSettings.whatsappNumber}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, whatsappNumber: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-violet-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#3E3159]">Tipo de Chave Pix</label>
                  <select
                    value={draftSettings.pixKeyType || 'phone'}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        pixKeyType: e.target.value as PixKeyType,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-violet-200 bg-white px-3 py-2 text-sm"
                  >
                    <option value="phone">Telefone (Celular)</option>
                    <option value="cpf">CPF</option>
                    <option value="cnpj">CNPJ</option>
                    <option value="email">E-mail</option>
                    <option value="evp">Chave Aleatória (EVP)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#3E3159]">Chave Pix</label>
                  <input
                    type="text"
                    value={draftSettings.pixKey}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, pixKey: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-violet-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#3E3159]">Titular do Pix</label>
                  <input
                    type="text"
                    value={draftSettings.pixHolderName}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, pixHolderName: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-violet-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#3E3159]">
                    Sinal mínimo Pix (%)
                  </label>
                  <input
                    type="number"
                    min={20}
                    max={100}
                    value={draftSettings.minDepositPercent}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        minDepositPercent: Math.max(20, Math.min(100, Number(e.target.value) || 20)),
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-violet-200 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-[#3E3159]">
                    Biografia da artista
                  </label>
                  <textarea
                    rows={3}
                    value={draftSettings.artistBio}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, artistBio: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-violet-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
