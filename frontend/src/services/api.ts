import axios from 'axios'
import type {
  AdminUser,
  AuthResponse,
  ContactMessage,
  ContactInput,
  DashboardSummary,
  Experience,
  ExperienceInput,
  MessageResponse,
  PageResponse,
  Profile,
  ProfileInput,
  Project,
  ProjectInput,
  Service,
  ServiceInput,
  Technology,
  TechnologyInput,
} from '../types/api'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
  withCredentials: true,
})

let csrfTokenRequest: Promise<string> | undefined

async function getCsrfToken(): Promise<string> {
  csrfTokenRequest ??= api.get<{ token: string }>('/api/auth/csrf')
    .then(({ data }) => data.token)
    .catch((error: unknown) => {
      csrfTokenRequest = undefined
      throw error
    })
  return csrfTokenRequest
}

api.interceptors.request.use(async (config) => {
  if (['post', 'put', 'patch', 'delete'].includes(config.method?.toLowerCase() ?? '')) {
    const token = await getCsrfToken()
    config.headers.set('X-XSRF-TOKEN', token)
  }
  return config
})

export function getProfile(signal?: AbortSignal): Promise<Profile> {
  return api.get<Profile>('/api/public/profile', { signal }).then(({ data }) => data)
}

export function getProjects(signal?: AbortSignal): Promise<Project[]> {
  return api.get<Project[]>('/api/public/projects', { signal }).then(({ data }) => data)
}

export function getFeaturedProjects(signal?: AbortSignal): Promise<Project[]> {
  return api.get<Project[]>('/api/public/projects/featured', { signal }).then(({ data }) => data)
}

export function getProject(id: number, signal?: AbortSignal): Promise<Project> {
  return api.get<Project>(`/api/public/projects/${id}`, { signal }).then(({ data }) => data)
}

export function getTechnologies(signal?: AbortSignal): Promise<Technology[]> {
  return api.get<Technology[]>('/api/public/technologies', { signal }).then(({ data }) => data)
}

export function getServices(signal?: AbortSignal): Promise<Service[]> {
  return api.get<Service[]>('/api/public/services', { signal }).then(({ data }) => data)
}

export function submitContact(input: ContactInput): Promise<MessageResponse> {
  return api.post<MessageResponse>('/api/public/contacts', input).then(({ data }) => data)
}

export function login(input: { email: string; password: string }): Promise<AuthResponse> {
  return api.post<AuthResponse>('/api/auth/login', input).then(({ data }) => data)
}

export function getCurrentAdmin(): Promise<AdminUser> {
  return api.get<AdminUser>('/api/auth/me').then(({ data }) => data)
}

export async function logout(): Promise<void> {
  await api.post('/api/auth/logout')
}

export function getDashboardSummary(): Promise<DashboardSummary> {
  return api.get<DashboardSummary>('/api/admin/dashboard').then(({ data }) => data)
}

export function getAdminProjects(): Promise<PageResponse<Project>> {
  return api.get<PageResponse<Project>>('/api/admin/projects', { params: { page: 0, size: 100 } })
    .then(({ data }) => data)
}

export function saveProject(input: ProjectInput, id?: number): Promise<Project> {
  const request = id
    ? api.put<Project>(`/api/admin/projects/${id}`, input)
    : api.post<Project>('/api/admin/projects', input)
  return request.then(({ data }) => data)
}

export function deleteProject(id: number): Promise<void> {
  return api.delete(`/api/admin/projects/${id}`)
}

export function getAdminTechnologies(): Promise<PageResponse<Technology>> {
  return api.get<PageResponse<Technology>>('/api/admin/technologies', { params: { page: 0, size: 100 } })
    .then(({ data }) => data)
}

export function saveTechnology(input: TechnologyInput, id?: number): Promise<Technology> {
  const request = id
    ? api.put<Technology>(`/api/admin/technologies/${id}`, input)
    : api.post<Technology>('/api/admin/technologies', input)
  return request.then(({ data }) => data)
}

export function deleteTechnology(id: number): Promise<void> {
  return api.delete(`/api/admin/technologies/${id}`)
}

export function getAdminServices(): Promise<PageResponse<Service>> {
  return api.get<PageResponse<Service>>('/api/admin/services', { params: { page: 0, size: 100 } })
    .then(({ data }) => data)
}

export function saveService(input: ServiceInput, id?: number): Promise<Service> {
  const request = id
    ? api.put<Service>(`/api/admin/services/${id}`, input)
    : api.post<Service>('/api/admin/services', input)
  return request.then(({ data }) => data)
}

export function deleteService(id: number): Promise<void> {
  return api.delete(`/api/admin/services/${id}`)
}

export function getAdminExperiences(): Promise<Experience[]> {
  return api.get<Experience[]>('/api/admin/experiences').then(({ data }) => data)
}

export function saveExperience(input: ExperienceInput, id?: number): Promise<Experience> {
  const request = id
    ? api.put<Experience>(`/api/admin/experiences/${id}`, input)
    : api.post<Experience>('/api/admin/experiences', input)
  return request.then(({ data }) => data)
}

export function deleteExperience(id: number): Promise<void> {
  return api.delete(`/api/admin/experiences/${id}`)
}

export function updateProfile(input: ProfileInput): Promise<Profile> {
  return api.put<Profile>('/api/admin/profile', input).then(({ data }) => data)
}

export function getContactMessages(): Promise<PageResponse<ContactMessage>> {
  return api.get<PageResponse<ContactMessage>>('/api/admin/contacts', { params: { page: 0, size: 100 } })
    .then(({ data }) => data)
}

export function markContactRead(id: number): Promise<ContactMessage> {
  return api.put<ContactMessage>(`/api/admin/contacts/${id}/read`).then(({ data }) => data)
}

export function deleteContact(id: number): Promise<void> {
  return api.delete(`/api/admin/contacts/${id}`)
}

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: string; fields?: Record<string, string> }>(error)) {
    const apiMessage = error.response?.data?.message
    if (apiMessage) return apiMessage
    if (error.code === 'ECONNABORTED') {
      return 'A solicitação demorou demais. Tente novamente.'
    }
    if (!error.response) {
      return 'Não foi possível conectar à API. Verifique sua conexão e tente novamente.'
    }
  }

  return 'Ocorreu um erro inesperado. Tente novamente.'
}
