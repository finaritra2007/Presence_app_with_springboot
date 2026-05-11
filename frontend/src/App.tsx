import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardProf from './pages/DashboardProf'
import DashboardEtudiant from './pages/DashboardEtudiant'
import SeancePage from './pages/SeancePage'
import ScanPage from './pages/ScanPage'
import CoursPage from './pages/CoursPage'
import EtudiantsPage from './pages/EtudiantsPage'
import HistoriquePage from './pages/HistoriquePage'
import MesPresencesPage from './pages/MesPresencesPage'
import MesCoursPage from './pages/MesCoursPage'
import CoursDisponiblesPage from './pages/CoursDisponiblesPage'
import DemandesPage from './pages/DemandesPage'
import AdminPage from './pages/Adminpage'
import SettingsPage from './pages/SettingsPage'
import ProtectedRoute from './components/ProtectedRoute'

function DashboardRoute() {
  const { user } = useAuth()
  if (user?.role === 'ADMIN')    return <Navigate to="/admin/users" replace />
  if (user?.role === 'PROF')     return <DashboardProf />
  return <DashboardEtudiant />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* ── Pages publiques ───────────────────────────────────── */}
          <Route path="/login"    element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/scan"     element={<ScanPage />} />

          {/* ── Dashboard ─────────────────────────────────────────── */}
          <Route path="/dashboard" element={
            <ProtectedRoute><DashboardRoute /></ProtectedRoute>
          } />

          {/* ── Paramètres (tous les rôles connectés) ─────────────── */}
          <Route path="/settings" element={
            <ProtectedRoute><SettingsPage /></ProtectedRoute>
          } />

          {/* ── Pages ADMIN ───────────────────────────────────────── */}
          <Route path="/admin/users" element={
            <ProtectedRoute role="ADMIN"><AdminPage /></ProtectedRoute>
          } />

          {/* ── Pages PROF ────────────────────────────────────────── */}
          <Route path="/seance/:seanceId" element={
            <ProtectedRoute role="PROF"><SeancePage /></ProtectedRoute>
          } />
          <Route path="/cours" element={
            <ProtectedRoute role="PROF"><CoursPage /></ProtectedRoute>
          } />
          <Route path="/etudiants" element={
            <ProtectedRoute role="PROF"><EtudiantsPage /></ProtectedRoute>
          } />
          <Route path="/historique" element={
            <ProtectedRoute role="PROF"><HistoriquePage /></ProtectedRoute>
          } />
          <Route path="/demandes" element={
            <ProtectedRoute role="PROF"><DemandesPage /></ProtectedRoute>
          } />

          {/* ── Pages ETUDIANT ────────────────────────────────────── */}
          <Route path="/presences" element={
            <ProtectedRoute role="ETUDIANT"><MesPresencesPage /></ProtectedRoute>
          } />
          <Route path="/mes-cours" element={
            <ProtectedRoute role="ETUDIANT"><MesCoursPage /></ProtectedRoute>
          } />
          <Route path="/cours-disponibles" element={
            <ProtectedRoute role="ETUDIANT"><CoursDisponiblesPage /></ProtectedRoute>
          } />

          {/* ── Route inconnue ────────────────────────────────────── */}
          <Route path="*" element={<Navigate to="/dashboard" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}