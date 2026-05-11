export interface Cours {
    id: number
    nom: string
    description: string
    seuilAbsence: number
    professeur?: {
      id: number
      nom: string
      email: string
    }
  }
  
  export interface CoursRequest {
    nom: string
    description: string
    seuilAbsence: number
  }