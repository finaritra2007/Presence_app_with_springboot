export interface PresenceResponse {
  id: number
  etudiantId: number
  etudiantNom: string
  etudiantEmail: string
  seanceId: number
  timestamp: string
  mode: 'SCAN' | 'MANUEL'
  justifiee: boolean
}