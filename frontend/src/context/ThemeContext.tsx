import { useEffect, useState, type ReactNode } from 'react'
import { ThemeContext, type Theme } from './theme-context'

const storageKey = 'braganca-tech-theme'

function getInitialTheme(): Theme {
  try {
    const storedTheme = window.localStorage.getItem(storageKey)
    if (storedTheme === 'light' || storedTheme === 'dark') return storedTheme
  } catch (error) {
    console.warn('Não foi possível ler a preferência de tema salva.', error)
  }

  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme

    try {
      window.localStorage.setItem(storageKey, theme)
    } catch (error) {
      console.warn('Não foi possível persistir a preferência de tema.', error)
    }
  }, [theme])

  const value = {
    theme,
    toggleTheme: () => setTheme((current) => current === 'dark' ? 'light' : 'dark'),
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
