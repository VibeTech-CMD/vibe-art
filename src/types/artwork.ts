export type ArtworkStatus = 'available' | 'reserved' | 'sold';
export type PhotoPosition = 'frontal' | 'lateral' | 'superior' | 'traseira' | 'detalhe';

export interface ArtworkPhoto {
  url: string;
  caption: string;
  position?: PhotoPosition;
  /** Optional CSS framing focus to showcase different angles/details on the same canvas when only 1 photo is uploaded */
  cropPreset?: 'full' | 'detail-top' | 'detail-center' | 'ambient';
}

export interface Artwork {
  id: string;
  title: string;
  price: number;
  dimensions: string;
  technique: string;
  category: 'Natureza' | 'Botânica' | 'Céus & Águas' | 'Poético';
  status: ArtworkStatus;
  shortDescription: string;
  artistConcept: string;
  openInterpretationNote: string;
  photos: ArtworkPhoto[];
  featured?: boolean;
  createdAt?: string;
  soldAt?: string;
}

export type PixKeyType = 'phone' | 'cpf' | 'cnpj' | 'email' | 'evp';

export interface StoreSettings {
  brandName: string;
  artistName: string;
  artistAge: number;
  artistBio: string;
  whatsappNumber: string;
  pixKey: string;
  pixKeyType: PixKeyType;
  pixHolderName: string;
  pixCity: string;
  minDepositPercent: number;
}

export interface CatalogPayload {
  settings: StoreSettings;
  artworks: Artwork[];
  updatedAt: string;
}
