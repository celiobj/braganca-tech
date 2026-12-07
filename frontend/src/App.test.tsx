import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'

const api = vi.hoisted(() => ({
  getCurrentAdmin: vi.fn(),
  getAdminTechnologies: vi.fn(),
  getAdminServices: vi.fn(),
  getAdminExperiences: vi.fn(),
}))

vi.mock('./services/api', async (importOriginal) => ({
  ...await importOriginal<typeof import('./services/api')>(),
  ...api,
}))

const catalogs = [
  {
    path: '/admin/technologies',
    title: 'Tecnologias',
    item: 'React',
    response: {
      content: [{ id: 1, name: 'React', category: 'Frontend', icon: null, displayOrder: 1, active: true }],
      totalElements: 1,
    },
  },
  {
    path: '/admin/services',
    title: 'Serviços',
    item: 'Consultoria',
    response: {
      content: [{ id: 2, name: 'Consultoria', description: 'Arquitetura', icon: null, displayOrder: 1, active: true }],
      totalElements: 1,
    },
  },
  {
    path: '/admin/experiences',
    title: 'Experiências',
    item: 'Bragança Tech',
    response: [{
      id: 3,
      company: 'Bragança Tech',
      position: 'Engenheiro',
      description: 'Desenvolvimento',
      startDate: null,
      endDate: null,
      current: true,
      displayOrder: 1,
    }],
  },
]

describe('admin catalog routes', () => {
  beforeEach(() => {
    api.getCurrentAdmin.mockResolvedValue({
      email: 'admin@example.test',
      name: 'Admin',
      role: 'ADMIN',
    })
    api.getAdminTechnologies.mockResolvedValue(catalogs[0].response)
    api.getAdminServices.mockResolvedValue(catalogs[1].response)
    api.getAdminExperiences.mockResolvedValue(catalogs[2].response)
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  it.each(catalogs)('loads $title from its direct URL', async ({ path, title, item }) => {
    window.history.pushState({}, '', path)
    render(<App />)

    expect(await screen.findByRole('heading', { name: title })).toBeInTheDocument()
    expect(await screen.findByText(item, { exact: true })).toBeInTheDocument()
  })

  it('navigates between all catalog sections', async () => {
    window.history.pushState({}, '', '/admin/technologies')
    render(<App />)

    expect(await screen.findByRole('heading', { name: 'Tecnologias' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('link', { name: 'Serviços' }))
    expect(await screen.findByRole('heading', { name: 'Serviços' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('link', { name: 'Experiências' }))
    expect(await screen.findByRole('heading', { name: 'Experiências' })).toBeInTheDocument()
  })
})
