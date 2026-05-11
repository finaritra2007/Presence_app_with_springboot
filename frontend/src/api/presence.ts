import api from './axios'
import type { PresenceResponse } from '../types/presence'

export const scanQr = async (token: string): Promise<{ message: string }> => {
  const response = await api.get<{ message: string }>(
    `/api/presence/scan?token=${token}`
  )
  return response.data
}

export const getPresencesParSeance = async (
  seanceId: number
): Promise<PresenceResponse[]> => {
  const response = await api.get<PresenceResponse[]>(
    `/api/presence/seance/${seanceId}`
  )
  return response.data
}

export const presenceManuelle = async (
  seanceId: number,
  etudiantId: number
): Promise<{ message: string }> => {
  const response = await api.post<{ message: string }>(
    `/api/presence/manuel?seanceId=${seanceId}&etudiantId=${etudiantId}`
  )
  return response.data
}