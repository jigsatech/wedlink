export interface CouplePerson {
  nickname: string;
  fullName: string;
  fatherName: string;
  motherName: string;
  childOrder: string;
  photoUrl: string;
  instagram: string;
}

export interface CoupleData {
  groom: CouplePerson;
  bride: CouplePerson;
  openingQuote: string;
  quoteSource: string;
  weddingDateLabel: string;
  city: string;
}

export interface WeddingEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  timezone: string; // WIB / WITA / WIT
  venueName: string;
  address: string;
  mapsUrl: string;
}

export interface LoveStoryItem {
  id: string;
  year: string;
  title: string;
  description: string;
}

export interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export interface GiftsData {
  banks: BankAccount[];
  qrisUrl: string;
  physicalAddress: string;
  recipientName: string;
}

export interface SectionConfig {
  showCouple: boolean;
  showEvents: boolean;
  showCountdown: boolean;
  showLoveStory: boolean;
  showGallery: boolean;
  showGifts: boolean;
  showRsvp: boolean;
  showMusic: boolean;
}

export interface ThemeColors {
  bg: string;
  surface: string;
  text: string;
  accent: string;
}

export interface ThemeRecord {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  thumbnailUrl: string;
  componentKey: 'ivory-editorial' | 'sage-botanical' | 'obsidian-evening' | string;
  defaultColors: ThemeColors;
  defaultFont: string;
  isActive: boolean;
  previewSlug?: string;
  fileCount?: number;
  createdAt?: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  audience: string;
  price: number;
  duration: string;
  highlighted: boolean;
  features: string[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface HeroData {
  headline: string;
  subheadline: string;
  ctaPrimary: string;
  ctaSecondary: string;
}

export interface SiteSettingsRecord {
  id: number;
  siteName: string;
  logoUrl: string;
  faviconUrl: string;
  seoDescription: string;
  whatsappCs: string;
  instagram: string;
  contactEmail: string;
  heroData: HeroData;
  pricingPlans: PricingPlan[];
  faqs: FaqItem[];
  updatedAt?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: 'admin' | 'client';
  planName: string;
  isActive: boolean;
  createdAt?: string;
}

export interface GalleryImageRecord {
  id: string;
  invitationId: string;
  imageUrl: string;
  caption: string;
  sortOrder: number;
}

export interface GuestRecord {
  id: string;
  invitationId: string;
  name: string;
  phone: string;
  groupName: string;
  isSent: boolean;
  createdAt?: string;
}

export interface RsvpRecord {
  id: string;
  invitationId: string;
  guestName: string;
  attendance: 'hadir' | 'tidak_hadir' | 'ragu';
  guestCount: number;
  message: string;
  isVisible: boolean;
  createdAt: string;
}

export interface InvitationRecord {
  id: string;
  userId: string;
  themeId: string | null;
  slug: string;
  status: 'draft' | 'published' | 'expired' | 'suspended';
  expiresAt: string | null;
  coverImageUrl: string;
  coupleData: CoupleData;
  eventsData: WeddingEvent[];
  loveStory: LoveStoryItem[];
  giftsData: GiftsData;
  musicUrl: string;
  musicTitle: string;
  whatsappTemplate: string;
  sectionConfig: SectionConfig;
  createdAt?: string;
  updatedAt?: string;
  theme?: ThemeRecord | null;
  gallery?: GalleryImageRecord[];
  rsvps?: RsvpRecord[];
  owner?: {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    planName: string;
  };
}
