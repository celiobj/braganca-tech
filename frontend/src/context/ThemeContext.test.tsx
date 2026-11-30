import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ThemeProvider } from './ThemeContext'
import { useTheme } from '../hooks/useTheme'

function ThemeControl() {
  const { theme, toggleTheme } = useTheme()
  return (
    <button onClick={toggleTheme} type="button">
      {theme}
    </button>
  )
}

describe('ThemeProvider', () => {
  beforeEach(() => {
    window.localStorage.clear()
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query === '(prefers-color-scheme: dark)',
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    })
  })

  it('uses the system preference when there is no saved theme', async () => {
    render(
      <ThemeProvider>
        <ThemeControl />
      </ThemeProvider>,
    )

    expect(screen.getByRole('button')).toHaveTextContent('dark')
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe('dark'))
  })

  it('persists the selected theme', async () => {
    window.localStorage.setItem('braganca-tech-theme', 'light')
    render(
      <ThemeProvider>
        <ThemeControl />
      </ThemeProvider>,
    )

    fireEvent.click(screen.getByRole('button'))

    await waitFor(() => {
      expect(screen.getByRole('button')).toHaveTextContent('dark')
      expect(window.localStorage.getItem('braganca-tech-theme')).toBe('dark')
    })
  })
})
