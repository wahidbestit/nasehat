export type UserRole = 'ADMIN' | 'STUDENT';

export interface UserSession {
  userId: string;
  role: UserRole;
  email: string;
  nim?: string;
  fullName: string;
}

export interface AchievementItem {
  id?: string;
  name: string;
  event?: string;
  level: string;
  organizer: string;
  year: number;
  description?: string;
  fileUrl?: string;
}

export interface OrganizationItem {
  id?: string;
  name: string;
  position: string;
  period: string;
  description?: string;
  fileUrl?: string;
}

export interface CertificateItem {
  id?: string;
  name: string;
  issuer: string;
  certificateNumber?: string;
  issueDate?: string;
  validUntil?: string;
  fileUrl?: string;
}

export interface InternshipItem {
  id?: string;
  companyName: string;
  location?: string;
  period: string;
  description?: string;
  fileUrl?: string;
}

export interface FinalProjectItem {
  id?: string;
  title: string;
  summary?: string;
  year?: number;
  fileUrl?: string;
}
