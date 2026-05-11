export type Role = 'ADMIN' | 'PROF' | 'ETUDIANT'

export type StatutCompte = 'ACTIF' | 'EN_ATTENTE' | 'REJETE'

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  nom: string
  email: string
  password: string
  role: Role
}

export interface LoginResponse {
  token?: string
  nom: string
  email: string
  role: Role
  id: number
  statut: StatutCompte
}

export interface User {
  id: number
  nom: string
  email: string
  role: Role
  statut: StatutCompte
}