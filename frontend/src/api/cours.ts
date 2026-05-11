import api from './axios'
import type { Cours, CoursRequest } from '../types/cours'

export interface EtudiantDTO {
  id: number
  nom: string
  email: string
}

export const getMesCours = async (): Promise<Cours[]> => {
  const response = await api.get<Cours[]>('/api/cours')
  return response.data
}

export const getCours = async (id: number): Promise<Cours> => {
  const response = await api.get<Cours>(`/api/cours/${id}`)
  return response.data
}

export const creerCours = async (data: CoursRequest): Promise<Cours> => {
  const response = await api.post<Cours>('/api/cours', data)
  return response.data
}

export const modifierCours = async (id: number, data: CoursRequest): Promise<Cours> => {
  const response = await api.put<Cours>(`/api/cours/${id}`, data)
  return response.data
}

export const supprimerCours = async (id: number): Promise<void> => {
  await api.delete(`/api/cours/${id}`)
}

export const ajouterEtudiant = async (coursId: number, email: string) => {
  const response = await api.post(`/api/cours/${coursId}/etudiants?email=${email}`)
  return response.data
}

export const retirerEtudiant = async (coursId: number, etudiantId: number) => {
  const response = await api.delete(`/api/cours/${coursId}/etudiants/${etudiantId}`)
  return response.data
}

export const getEtudiants = async (coursId: number): Promise<EtudiantDTO[]> => {
  const response = await api.get<EtudiantDTO[]>(`/api/cours/${coursId}/etudiants`)
  return response.data
}

export const getMesCoursEtudiant = async (): Promise<Cours[]> => {
  const response = await api.get<Cours[]>('/api/cours/mes-cours-etudiant')
  return response.data
}