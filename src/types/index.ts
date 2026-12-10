export interface Technology {
  id: number;
  name: string;
  category: string;
}

export interface Project {
  id: number;
  title: string;
  slug: string;
  summary: string;
  description: string;
  highlights: string[];
  role: string;
  category: string;
  imageUrl: string | null;
  imageAlt?: string;
  githubUrl: string | null;
  liveUrl: string | null;
  featured: boolean;
  published: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  technologies: Technology[];
}

export interface ExperienceItem {
  id: number;
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
  highlights: string[];
  technologies: string[];
  sortOrder: number;
}

export interface SkillItem {
  id: number;
  name: string;
  category: string;
  sortOrder: number;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  isRead: boolean;
}

export interface AdminUser {
  id: number;
  email: string;
}

export interface AdminStats {
  totalProjects: number;
  publishedProjects: number;
  totalSkills: number;
  totalExperience: number;
  unreadMessages: number;
  totalMessages: number;
}

export interface EducationEntry {
  degree: string;
  institution: string;
  period: string;
}

export interface CertificationEntry {
  title: string;
  issuer: string;
  period: string;
  items?: string[];
}
