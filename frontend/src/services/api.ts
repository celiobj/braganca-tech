import axios from 'axios'
import type {
  ContactInput,
  MessageResponse,
  Profile,
  Project,
  Service,
  Technology,
} from '../types/api'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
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
