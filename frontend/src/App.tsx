import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import { AdminAuthProvider } from './context/AdminAuthContext'
import { SiteLayout } from './components/SiteLayout'
import { AboutPage } from './pages/AboutPage'
import { ContactPage } from './pages/ContactPage'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ProjectDetailPage } from './pages/ProjectDetailPage'
import { ProjectsPage } from './pages/ProjectsPage'
import { ServicesPage } from './pages/ServicesPage'
import { TechnologiesPage } from './pages/TechnologiesPage'
import './App.css'

const AdminLayout = lazy(() => import('./components/AdminLayout').then(({ AdminLayout }) => ({ default: AdminLayout })))
const AdminRoute = lazy(() => import('./components/AdminRoute').then(({ AdminRoute }) => ({ default: AdminRoute })))
const AdminCatalogPage = lazy(() => import('./pages/AdminCatalogPage').then(({ AdminCatalogPage }) => ({ default: AdminCatalogPage })))
const AdminContactsPage = lazy(() => import('./pages/AdminContactsPage').then(({ AdminContactsPage }) => ({ default: AdminContactsPage })))
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage').then(({ AdminDashboardPage }) => ({ default: AdminDashboardPage })))
const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage').then(({ AdminLoginPage }) => ({ default: AdminLoginPage })))
const AdminProfilePage = lazy(() => import('./pages/AdminProfilePage').then(({ AdminProfilePage }) => ({ default: AdminProfilePage })))
const AdminProjectsPage = lazy(() => import('./pages/AdminProjectsPage').then(({ AdminProjectsPage }) => ({ default: AdminProjectsPage })))

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AdminAuthProvider>
          <Suspense fallback={<div className="route-loading" role="status">Carregando página…</div>}>
            <Routes>
              <Route path="admin/login" element={<AdminLoginPage />} />
              <Route element={<AdminRoute />}>
                <Route path="admin" element={<AdminLayout />}>
                  <Route index element={<AdminDashboardPage />} />
                  <Route path="projects" element={<AdminProjectsPage />} />
                  <Route path="technologies" element={<AdminCatalogPage />} />
                  <Route path="services" element={<AdminCatalogPage />} />
                  <Route path="experiences" element={<AdminCatalogPage />} />
                  <Route path="contacts" element={<AdminContactsPage />} />
                  <Route path="profile" element={<AdminProfilePage />} />
                </Route>
              </Route>
              <Route element={<SiteLayout />}>
                <Route index element={<HomePage />} />
                <Route path="sobre" element={<AboutPage />} />
                <Route path="servicos" element={<ServicesPage />} />
                <Route path="tecnologias" element={<TechnologiesPage />} />
                <Route path="projetos" element={<ProjectsPage />} />
                <Route path="projetos/:id" element={<ProjectDetailPage />} />
                <Route path="contato" element={<ContactPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </Suspense>
        </AdminAuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
