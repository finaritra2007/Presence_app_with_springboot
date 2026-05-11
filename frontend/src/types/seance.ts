export interface SeanceResponse {
    id: number
    coursId: number
    coursNom: string
    dateHeureDebut: string
    dateHeureFin: string | null
    tokenQr: string
    qrCodeBase64: string | null
    expirationToken: string
    ouverte: boolean
    rapportIa: string | null
    nbPresents: number
    nbAbsents: number
  }