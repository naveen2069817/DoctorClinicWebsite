export type ThemeId = 'ModernMedical' | 'PremiumDoctor' | 'HealthcareClinic' | 'CorporateHospital';

export interface TenantResolution {
  resolved: boolean;
  hospitalName: string;
  clinicName?: string;
  domain?: string;
  theme: ThemeId;
  isPublished: boolean;
  websiteName: string;
  tagline?: string;
  logoUrl?: string;
  faviconUrl?: string;
  primaryColor?: string;
  seoTitle?: string;
  seoDescription?: string;
}

export interface WebsiteConfigModel {
  id?: number;
  websiteName: string;
  tagline?: string;
  templateId: ThemeId;
  logoUrl?: string;
  faviconUrl?: string;
  heroTitle?: string;
  heroSubtitle?: string;
  heroImageUrl?: string;
  heroPrimaryCtaText?: string;
  heroSecondaryCtaText?: string;
  aboutTitle?: string;
  aboutContent?: string;
  mission?: string;
  vision?: string;
  facilitiesText?: string;
  experienceYearsText?: string;
  whyChooseUsJson?: string;
  statsJson?: string;
  showConsultationFee?: boolean;
  contactPhone?: string;
  contactEmail?: string;
  whatsAppNumber?: string;
  googleMapsEmbedUrl?: string;
  address?: string;
  workingHoursText?: string;
  seoTitle?: string;
  seoDescription?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  twitterUrl?: string;
  linkedInUrl?: string;
  youTubeUrl?: string;
  privacyPolicyHtml?: string;
  termsHtml?: string;
  copyrightText?: string;
  primaryColor?: string;
  isPublished: boolean;
}

export interface PublicDoctor {
  id: number;
  clinicId?: number;
  clinicName?: string;
  firstName?: string;
  lastName?: string;
  fullName: string;
  qualification?: string;
  specialization: string;
  experienceYears?: number;
  consultationFee?: number | null;
  showConsultationFee?: boolean;
  description?: string;
  profileImageUrl?: string;
  availabilityStatus?: string;
  availableTimings?: string;
  clinicAddress?: string;
  clinicPhone?: string;
  registrationNumber?: string;
  schedules?: any[];
}

export interface PublicClinic {
  id: number;
  clinicName: string;
  address?: string;
  city?: string;
  postalCode?: string;
  contactNumber?: string;
  email?: string;
  description?: string;
  logoUrl?: string;
  workingHoursJson?: string;
}

export interface PublicWebsitePayload {
  tenant: {
    hospitalName: string;
    clinicName?: string;
    domain?: string;
    theme: ThemeId;
  };
  theme: ThemeId;
  config: WebsiteConfigModel;
  services: { id: number; title: string; description?: string; icon?: string; imageUrl?: string }[];
  testimonials: { id: number; patientName: string; designation?: string; quote: string; rating: number; avatarUrl?: string }[];
  gallery: { id: number; title: string; caption?: string; imageUrl: string; category?: string }[];
  clinics: PublicClinic[];
  doctors: PublicDoctor[];
  departments: { name: string; doctorCount: number; doctors: any[] }[];
}

export interface UserSession {
  accessToken: string;
  refreshToken?: string;
  mustChangePassword: boolean;
  userId: number;
  name: string;
  email: string;
  phone?: string;
  roles: string[];
  permissions: string[];
  doctorId?: number | null;
  patientId?: number | null;
  tenantDomain?: string;
}
