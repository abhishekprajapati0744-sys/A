export type Language = 'hi' | 'en';

export type PageRoute =
  | 'home'
  | 'about'
  | 'services'
  | 'cases'
  | 'gallery'
  | 'news'
  | 'contact'
  | 'admin';

export interface ProfileData {
  photoUrl: string;
  officeHoursHi: string;
  officeHoursEn: string;
  phonePrimary: string;
  phoneSecondary: string;
  email: string;
  whatsappNumber: string;
  chamberAddressHi: string;
  chamberAddressEn: string;
  bioHi: string;
  bioEn: string;
  updatedAt: string;
}

export type CaseStatusType = 'hearing' | 'argument' | 'filed' | 'disposed' | 'order';

export interface CaseUpdate {
  id: string;
  titleHi: string;
  titleEn: string;
  caseNumber: string;
  courtNameHi: string;
  courtNameEn: string;
  category: string;
  summaryHi: string;
  summaryEn: string;
  statusHi: string;
  statusEn: string;
  statusType: CaseStatusType;
  updatedDate: string;
  createdAt: string;
}

export interface LegalArticle {
  id: string;
  titleHi: string;
  titleEn: string;
  category: string;
  excerptHi: string;
  excerptEn: string;
  bodyHi: string;
  bodyEn: string;
  author: string;
  publishedDate: string;
  readTimeMin: number;
  imageUrl?: string;
  createdAt: string;
}

export type GalleryCategory = 'chamber' | 'court' | 'advocate' | 'events' | 'documents';

export interface GalleryItem {
  id: string;
  titleHi: string;
  titleEn: string;
  captionHi: string;
  captionEn: string;
  category: GalleryCategory;
  imageUrl: string;
  date: string;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface BootstrapPayload {
  profile: ProfileData;
  cases: CaseUpdate[];
  articles: LegalArticle[];
  gallery: GalleryItem[];
  backendAvailable?: boolean;
}

export interface AuthStatus {
  setupRequired: boolean;
  envOverride: boolean;
  adminEmail: string;
  authenticated: boolean;
  backendAvailable?: boolean;
}
