export interface DemandeDTO {
    id: number
    coursId: number
    coursNom: string
    etudiantId?: number
    etudiantNom?: string
    etudiantEmail?: string
    statut: 'EN_ATTENTE' | 'ACCEPTEE' | 'REFUSEE' | 'AUCUNE'
    dateDemande?: string
  }