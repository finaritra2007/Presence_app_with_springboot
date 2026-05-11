import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'
import type { LoginResponse, User } from '../types/auth'

interface AuthContextType {
  user: User | null
  token: string | null
  login: (data: LoginResponse) => void
  logout: () => void
  isAuthenticated: boolean
  isAdmin: boolean
  isProf: boolean
  isEtudiant: boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('user')
    return stored ? JSON.parse(stored) : null
  })

  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('token')
  })

  const login = (data: LoginResponse) => {
    // Si PROF en attente → pas de token, on ne connecte pas
    if (data.token) {
      localStorage.setItem('token', data.token)
      setToken(data.token)
    }

    const userData: User = {
      id:     data.id,
      nom:    data.nom,
      email:  data.email,
      role:   data.role,
      statut: data.statut,
    }
    localStorage.setItem('user', JSON.stringify(userData))
    setUser(userData)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{
      user,
      token,
      login,
      logout,
      isAuthenticated: !!token,
      isAdmin:    user?.role === 'ADMIN',
      isProf:     user?.role === 'PROF',
      isEtudiant: user?.role === 'ETUDIANT',
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}