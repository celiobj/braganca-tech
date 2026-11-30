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
