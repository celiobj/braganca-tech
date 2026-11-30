import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import { AdminAuthProvider } from './context/AdminAuthContext'
import { SiteLayout } from './components/SiteLayout'
import { AdminLayout } from './components/AdminLayout'
import { AdminRoute } from './components/AdminRoute'
import { AboutPage } from './pages/AboutPage'
import { AdminCatalogPage } from './pages/AdminCatalogPage'
import { AdminContactsPage } from './pages/AdminContactsPage'
import { AdminDashboardPage } from './pages/AdminDashboardPage'
import { AdminLoginPage } from './pages/AdminLoginPage'
import { AdminProfilePage } from './pages/AdminProfilePage'
import { AdminProjectsPage } from './pages/AdminProjectsPage'
import { ContactPage } from './pages/ContactPage'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ProjectDetailPage } from './pages/ProjectDetailPage'
import { ProjectsPage } from './pages/ProjectsPage'
import { ServicesPage } from './pages/ServicesPage'
import { TechnologiesPage } from './pages/TechnologiesPage'
import './App.css'

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AdminAuthProvider>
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
        </AdminAuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
