export interface Profile {
  id: number
  companyName: string
  slogan: string
  description: string | null
  about: string | null
  email: string | null
  phone: string | null
  linkedinUrl: string | null
  githubUrl: string | null
  logoUrl: string | null
}

export interface Technology {
  id: number
  name: string
  category: string
  icon: string | null
  displayOrder: number
  active: boolean
}

export interface Service {
  id: number
  name: string
  description: string
  icon: string | null
  displayOrder: number
  active: boolean
}

export interface Project {
  id: number
  title: string
  description: string
  detailedDescription: string | null
  imageUrl: string | null
  githubUrl: string | null
  demoUrl: string | null
  category: string | null
  featured: boolean
  displayOrder: number
  active: boolean
  technologies: Technology[]
}

export interface ContactInput {
  name: string
  email: string
  subject: string
  message: string
}

export interface MessageResponse {
  message: string
}

export interface AdminUser {
  email: string
  name: string
  role: string
}

export interface AuthResponse {
  user: AdminUser
  expiresAt: string
}

export interface DashboardSummary {
  projects: number
  technologies: number
  services: number
  messages: number
  unreadMessages: number
}

export interface ContactMessage extends ContactInput {
  id: number
  read: boolean
  createdAt: string
}

export interface PageResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}

export type ProfileInput = Omit<Profile, 'id'>
export type TechnologyInput = Omit<Technology, 'id'>
export type ServiceInput = Omit<Service, 'id'>
export interface Experience {
  id: number
  company: string
  position: string
  description: string | null
  startDate: string | null
  endDate: string | null
  current: boolean
  displayOrder: number
}
export type ExperienceInput = Omit<Experience, 'id'>
export type ProjectInput = Omit<Project, 'id' | 'technologies'> & {
  technologyIds: number[]
}
