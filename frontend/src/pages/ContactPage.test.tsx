import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ContactPage } from './ContactPage'
import type { Profile } from '../types/api'
import { getProfile, submitContact } from '../services/api'

vi.mock('../services/api', () => ({
  getProfile: vi.fn(),
  submitContact: vi.fn(),
  getApiErrorMessage: vi.fn(() => 'Falha ao enviar'),
}))

const profile: Profile = {
  id: 1,
  companyName: 'BRAGANÇA TECH',
  slogan: 'Software Engineering & Digital Solutions',
  description: 'Descrição',
  about: 'Sobre',
  email: 'contato@example.com',
  phone: null,
  linkedinUrl: null,
  githubUrl: null,
  logoUrl: null,
}

describe('ContactPage', () => {
  beforeEach(() => {
    vi.mocked(getProfile).mockResolvedValue(profile)
    vi.mocked(submitContact).mockResolvedValue({ message: 'Mensagem enviada com sucesso' })
  })

  it('submits the contact form and shows the API confirmation', async () => {
    render(<ContactPage />)

    fireEvent.change(await screen.findByLabelText('Nome'), { target: { value: 'Ana Silva' } })
    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'ana@example.com' } })
    fireEvent.change(screen.getByLabelText('Assunto'), { target: { value: 'Novo projeto' } })
    fireEvent.change(screen.getByLabelText('Mensagem'), {
      target: { value: 'Gostaria de conversar sobre uma aplicação.' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Enviar mensagem/ }))

    await waitFor(() => {
      expect(submitContact).toHaveBeenCalledWith({
        name: 'Ana Silva',
        email: 'ana@example.com',
        subject: 'Novo projeto',
        message: 'Gostaria de conversar sobre uma aplicação.',
      })
    })
    expect(await screen.findByRole('status')).toHaveTextContent('Mensagem enviada com sucesso')
  })
})
