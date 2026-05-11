import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

interface ProtectedRouteProps {
  children: React.ReactNode
  role?: 'PROF' | 'ETUDIANT' | 'ADMIN'
}

export default function ProtectedRoute({ children, role }: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAuth()

  // Pas connecté → login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // Mauvais rôle → dashboard
  if (role && user?.role !== role) {
    return <Navigate to="/dashboard" replace />
  }

  return <>{children}</>
}