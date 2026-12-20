import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { CRMProvider } from './contexts/CRMContext'
import { NotificationProvider } from './contexts/NotificationContext'
import Notification from './components/Notification'
import ProtectedRoute from './components/ProtectedRoute'
import Sidebar from './components/Sidebar'
import ServerStatus from './components/ServerStatus'
import { COLORS } from './utils/constants'
import { LayoutProvider, useLayout } from './contexts/LayoutContext'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Leads from './pages/Leads'
import Pipeline from './pages/Pipeline'
import Properties from './pages/Properties'
import Agents from './pages/Agents'
import Reports from './pages/Reports'
import CallCenter from './pages/CallCenter'
import Support from './pages/Support'
import UserManagement from './pages/UserManagement'
import Company from './pages/Company'
import Settings from './pages/Settings'
import Ads from './pages/Ads'
import SiteLayout from './site/SiteLayout'
import { SiteAbout, SiteContact, SiteHome, SiteProjects } from './site/SitePages'
import AdLeadForm from './site/AdLeadForm'

function AppLayout({ children }) {
  const { mobileNavOpen, closeMobileNav } = useLayout()

  return (
    <div className="app-shell" style={{ minHeight: '100vh', background: COLORS.offWhite }}>
      {mobileNavOpen ? (
        <button type="button" className="sidebar-backdrop" aria-label="Close menu" onClick={closeMobileNav} />
      ) : null}
      <Sidebar />
      <div className="app-main">
        <ServerStatus />
        <main className="app-content">{children}</main>
      </div>
    </div>
  )
}

function AuthedShell() {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return null
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return (
    <CRMProvider>
      <LayoutProvider>
      <AppLayout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/leads" element={<ProtectedRoute module="leads"><Leads /></ProtectedRoute>} />
          <Route path="/pipeline" element={<ProtectedRoute module="pipeline"><Pipeline /></ProtectedRoute>} />
          <Route path="/properties" element={<ProtectedRoute module="properties"><Properties /></ProtectedRoute>} />
          <Route path="/agents" element={<ProtectedRoute module="agents"><Agents /></ProtectedRoute>} />
          <Route path="/reports" element={<ProtectedRoute module="reports"><Reports /></ProtectedRoute>} />
          <Route path="/ads" element={<ProtectedRoute module="ads"><Ads /></ProtectedRoute>} />
          <Route path="/calls" element={<ProtectedRoute module="calls"><CallCenter /></ProtectedRoute>} />
          <Route path="/support" element={<ProtectedRoute module="support"><Support /></ProtectedRoute>} />
          <Route path="/users" element={<ProtectedRoute module="userManagement"><UserManagement /></ProtectedRoute>} />
          <Route path="/company" element={<ProtectedRoute module="companySettings"><Company /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute module="settings"><Settings /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
      </LayoutProvider>
    </CRMProvider>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <NotificationProvider>
        <AuthProvider>
          <Notification />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/site" element={<SiteLayout />}>
              <Route index element={<SiteHome />} />
              <Route path="projects" element={<SiteProjects />} />
              <Route path="about" element={<SiteAbout />} />
              <Route path="contact" element={<SiteContact />} />
            </Route>
            <Route path="/f/:slug" element={<AdLeadForm />} />
            <Route path="/*" element={<AuthedShell />} />
          </Routes>
        </AuthProvider>
      </NotificationProvider>
    </BrowserRouter>
  )
}
