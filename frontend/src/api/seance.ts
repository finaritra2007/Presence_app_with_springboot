import api from './axios'
import type { SeanceResponse } from '../types/seance'
import type { EtudiantDTO } from './cours'

export const ouvrirSeance = async (coursId: number): Promise<SeanceResponse> => {
  const response = await api.post<SeanceResponse>(`/api/seances/cours/${coursId}/ouvrir`)
  return response.data
}

export const getSeanceById = async (seanceId: number): Promise<SeanceResponse> => {
  const response = await api.get<SeanceResponse>(`/api/seances/${seanceId}`)
  return response.data
}

export const cloturerSeance = async (seanceId: number): Promise<SeanceResponse> => {
  const response = await api.post<SeanceResponse>(`/api/seances/${seanceId}/cloturer`)
  return response.data
}

export const getSeancesByCours = async (coursId: number): Promise<SeanceResponse[]> => {
  const response = await api.get<SeanceResponse[]>(`/api/seances/cours/${coursId}`)
  return response.data
}

export const getSeancesOuvertes = async (): Promise<SeanceResponse[]> => {
  const response = await api.get<SeanceResponse[]>('/api/seances/ouvertes')
  return response.data
}

export const getEtudiantsDuCours = async (seanceId: number): Promise<EtudiantDTO[]> => {
  const response = await api.get<EtudiantDTO[]>(`/api/seances/${seanceId}/etudiants-cours`)
  return response.data
}