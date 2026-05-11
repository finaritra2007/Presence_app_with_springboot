import api from './axios'
import type { DemandeDTO } from '../types/demande'

export const getCoursDisponibles = async (): Promise<DemandeDTO[]> => {
  const response = await api.get<DemandeDTO[]>('/api/demandes/cours-disponibles')
  return response.data
}

export const demanderInscription = async (coursId: number): Promise<DemandeDTO> => {
  const response = await api.post<DemandeDTO>(`/api/demandes/cours/${coursId}`)
  return response.data
}

export const getDemandesEnAttente = async (): Promise<DemandeDTO[]> => {
  const response = await api.get<DemandeDTO[]>('/api/demandes/en-attente')
  return response.data
}

export const accepterDemande = async (demandeId: number): Promise<DemandeDTO> => {
  const response = await api.put<DemandeDTO>(`/api/demandes/${demandeId}/accepter`)
  return response.data
}

export const refuserDemande = async (demandeId: number): Promise<DemandeDTO> => {
  const response = await api.put<DemandeDTO>(`/api/demandes/${demandeId}/refuser`)
  return response.data
}