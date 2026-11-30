import { useState } from 'react'
import {
  ArrowUpRight,
  Menu,
  Moon,
  Sun,
  X,
} from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useTheme } from '../hooks/useTheme'

const navigation = [
  { to: '/', label: 'Início', end: true },
  { to: '/sobre', label: 'Sobre' },
  { to: '/servicos', label: 'Serviços' },
  { to: '/tecnologias', label: 'Tecnologias' },
  { to: '/projetos', label: 'Projetos' },
]
const currentYear = new Date().getFullYear()

export function SiteLayout() {
  const { theme, toggleTheme } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <>
      <a className="skip-link" href="#main-content">Pular para o conteúdo</a>
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" to="/" aria-label="BRAGANÇA TECH - início">
            <span className="brand-mark">B</span>
            <span className="brand-name">BRAGANÇA<span>TECH</span></span>
          </Link>

          <button
            className="icon-button mobile-menu-button"
            type="button"
            aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <nav
            id="primary-navigation"
            className={`primary-navigation${menuOpen ? ' is-open' : ''}`}
            aria-label="Navegação principal"
          >
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}
            <Link className="mobile-contact-link" onClick={() => setMenuOpen(false)} to="/contato">
              Vamos conversar <ArrowUpRight size={16} />
            </Link>
          </nav>

          <div className="header-actions">
            <button
              className="icon-button theme-toggle"
              type="button"
              onClick={toggleTheme}
              aria-label={`Ativar tema ${theme === 'dark' ? 'claro' : 'escuro'}`}
              title={`Ativar tema ${theme === 'dark' ? 'claro' : 'escuro'}`}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <Link className="button button-small button-primary header-contact" to="/contato">
              Vamos conversar <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </header>

      <main id="main-content">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <Link className="brand footer-brand" to="/">
            <span className="brand-mark">B</span>
            <span className="brand-name">BRAGANÇA<span>TECH</span></span>
          </Link>
          <p>Engenharia de software para transformar boas ideias em soluções digitais.</p>
          <span className="footer-copyright">
            © {currentYear} Bragança Tech
          </span>
        </div>
      </footer>
    </>
  )
}
