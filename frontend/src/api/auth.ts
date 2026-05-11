import type { LoginRequest, LoginResponse, RegisterRequest } from '../types/auth'
import api from './axios'

// ── Auth ──────────────────────────────────────────────────────────────────────

export const login = async (data: LoginRequest): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>('/api/auth/login', data)
  return response.data
}

export const register = async (data: RegisterRequest): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>('/api/auth/register', data)
  return response.data
}

// ── Paramètres ────────────────────────────────────────────────────────────────

export const updateProfil = async (data: { nom: string; email: string }): Promise<LoginResponse> => {
  const response = await api.put<LoginResponse>('/api/auth/settings/profil', data)
  return response.data
}

export const updatePassword = async (data: {
  ancienMdp: string
  nouveauMdp: string
}): Promise<void> => {
  await api.put('/api/auth/settings/password', data)
}

// ── Admin — liste users ───────────────────────────────────────────────────────

export const getAllUsers = async () => {
  const response = await api.get('/api/auth/admin/users')
  return response.data
}

// ── Admin — validation profs ──────────────────────────────────────────────────

export const getProfsEnAttente = async () => {
  const response = await api.get('/api/auth/admin/profs/en-attente')
  return response.data
}

export const validerProf = async (id: number) => {
  const response = await api.put(`/api/auth/admin/profs/${id}/valider`)
  return response.data
}

export const rejeterProf = async (id: number) => {
  const response = await api.put(`/api/auth/admin/profs/${id}/rejeter`)
  return response.data
}

// ── Admin — changer statut ────────────────────────────────────────────────────

export const changerStatut = async (id: number, statut: 'ACTIF' | 'REJETE') => {
  const response = await api.put(`/api/auth/admin/users/${id}/statut`, { statut })
  return response.data
}