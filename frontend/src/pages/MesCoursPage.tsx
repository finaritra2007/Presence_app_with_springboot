import { useState, useEffect, useMemo } from 'react'
import { useAuth } from '../context/AuthContext'
import { getMesCoursEtudiant } from '../api/cours'
import { getSeancesByCours } from '../api/seance'
import { getPresencesParSeance } from '../api/presence'
import type { Cours } from '../types/cours'
import type { SeanceResponse } from '../types/seance'
import type { PresenceResponse } from '../types/presence'
import Sidebar from '../components/Sidebar'
import { useBreakpoint } from '../hooks/useBreakpoint'

// ─── Design tokens ────────────────────────────────────────────────────────────
const C = {
  navy:        '#0f2a4a',
  accentLight: '#e0eaf7',
  bg:          '#e8eaf0',
  surface:     '#ffffff',
  surfaceHov:  '#f7f9fc',
  border:      '#d0d5de',
  borderLight: '#edf0f5',
  headerBg:    '#f2f4f8',
  textPrimary: '#1e2d3d',
  textMuted:   '#6b7a8d',
  textHint:    '#9aa5b4',
  green:       '#1a5c38',
  greenBg:     '#e0f2ea',
  red:         '#8b2020',
  redBg:       '#fde8e8',
} as const

const PAGE_SIZE = 10

const card: React.CSSProperties = {
  backgroundColor: C.surface,
  borderRadius: 10,
  border: `0.5px solid ${C.border}`,
  overflow: 'hidden',
}



const formatDate = (d: string) =>
  new Date(d).toLocaleDateString('fr-FR', {
    day: '2-digit', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })

const formatDateMobile = (d: string) =>
  new Date(d).toLocaleDateString('fr-FR', {
    day: '2-digit', month: '2-digit', year: '2-digit',
    hour: '2-digit', minute: '2-digit',
  })

// ─── Badge présence ───────────────────────────────────────────────────────────
function PresenceBadge({ estPresent, ouverte }: {
  estPresent: boolean | null
  ouverte: boolean
}) {
  // Séance en cours → on ne sait pas encore
  if (ouverte) {
    return (
      <span style={{
        display: 'inline-flex', alignItems: 'center', gap: 5,
        padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 500,
        backgroundColor: C.headerBg, color: C.textHint,
        border: `0.5px solid ${C.borderLight}`,
        whiteSpace: 'nowrap' as const,
      }}>
        —
      </span>
    )
  }

  // Présences pas encore chargées
  if (estPresent === null) {
    return (
      <span style={{
        display: 'inline-flex', alignItems: 'center',
        padding: '4px 10px', borderRadius: 6, fontSize: 11,
        backgroundColor: C.headerBg, color: C.textHint,
        border: `0.5px solid ${C.borderLight}`,
      }}>
        <div style={{
          width: 10, height: 10, borderRadius: '50%',
          border: `1.5px solid ${C.textHint}`,
          borderTopColor: 'transparent',
          animation: 'spin 0.6s linear infinite',
        }} />
      </span>
    )
  }

  if (estPresent) {
    return (
      <span style={{
        display: 'inline-flex', alignItems: 'center', gap: 5,
        padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 500,
        backgroundColor: C.greenBg, color: C.green,
        border: `0.5px solid #b0d9c4`,
        whiteSpace: 'nowrap' as const,
      }}>
        <svg width="11" height="11" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
        </svg>
        Présent
      </span>
    )
  }

  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 500,
      backgroundColor: C.redBg, color: C.red,
      border: `0.5px solid #f5c0c0`,
      whiteSpace: 'nowrap' as const,
    }}>
      <svg width="11" height="11" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
      </svg>
      Absent
    </span>
  )
}

// ─── SeanceRow ────────────────────────────────────────────────────────────────
function SeanceRow({ seance, index, isLast, isMobile, estPresent }: {
  seance: SeanceResponse
  index: number
  isLast: boolean
  isMobile: boolean
  estPresent: boolean | null
}) {
  const [hov, setHov] = useState(false)

  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex',
        flexDirection: isMobile ? 'column' : 'row',
        alignItems: isMobile ? 'flex-start' : 'center',
        justifyContent: 'space-between',
        padding: isMobile ? '12px 14px' : '12px 20px',
        borderBottom: isLast ? 'none' : `0.5px solid ${C.borderLight}`,
        backgroundColor: hov ? C.surfaceHov : C.surface,
        transition: 'background-color 0.1s',
        gap: isMobile ? 8 : 12,
        // Légère teinte si absent sur séance terminée
        borderLeft: !seance.ouverte && estPresent === false
          ? `3px solid ${C.red}`
          : !seance.ouverte && estPresent === true
          ? `3px solid #22c55e`
          : '3px solid transparent',
      }}
    >
      {/* Numéro + date */}
      <div style={{
        display: 'flex', alignItems: 'center',
        gap: 12, minWidth: 0, flex: 1, width: '100%',
      }}>
        <span style={{
          fontSize: 10, fontWeight: 600, color: C.textHint,
          backgroundColor: C.headerBg, padding: '2px 7px', borderRadius: 4,
          flexShrink: 0, border: `0.5px solid ${C.borderLight}`,
        }}>
          #{index + 1}
        </span>
        <div style={{ minWidth: 0 }}>
          <div style={{
            fontSize: isMobile ? 12 : 13,
            fontWeight: 500, color: C.textPrimary,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {isMobile
              ? formatDateMobile(seance.dateHeureDebut)
              : formatDate(seance.dateHeureDebut)
            }
          </div>
          <div style={{ fontSize: 11, color: C.textMuted, marginTop: 2 }}>
            {seance.dateHeureFin
              ? `Terminée le ${isMobile
                  ? formatDateMobile(seance.dateHeureFin)
                  : formatDate(seance.dateHeureFin)
                }`
              : 'Séance en cours'
            }
          </div>
        </div>
      </div>

      {/* Badges statut + ma présence */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        flexShrink: 0,
        paddingLeft: isMobile ? 44 : 0,
        flexWrap: 'wrap' as const,
      }}>
        {/* Statut séance */}
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 500,
          backgroundColor: seance.ouverte ? C.greenBg : C.headerBg,
          color: seance.ouverte ? C.green : C.textMuted,
          border: `0.5px solid ${seance.ouverte ? '#b0d9c4' : C.borderLight}`,
          whiteSpace: 'nowrap' as const,
        }}>
          <div style={{
            width: 6, height: 6, borderRadius: '50%',
            backgroundColor: seance.ouverte ? '#22c55e' : C.textHint,
          }} />
          {seance.ouverte ? 'En cours' : 'Terminée'}
        </span>

        {/* Ma présence */}
        <PresenceBadge estPresent={estPresent} ouverte={seance.ouverte} />
      </div>
    </div>
  )
}

// ─── CoursItem ────────────────────────────────────────────────────────────────
function CoursItem({ cours, selected, onClick, taux }: {
  cours: Cours
  selected: boolean
  onClick: () => void
  taux?: number | null
}) {
  const [hov, setHov] = useState(false)

  const tauxColor = taux == null ? C.textHint
    : taux >= 80 ? C.green
    : taux >= 60 ? '#7a4e00'
    : C.red

  const tauxBg = taux == null ? C.headerBg
    : taux >= 80 ? C.greenBg
    : taux >= 60 ? '#fef3e0'
    : C.redBg

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        width: '100%', display: 'flex', alignItems: 'center', gap: 12,
        padding: '11px 16px', textAlign: 'left',
        background: selected ? C.accentLight : hov ? C.surfaceHov : 'transparent',
        border: 'none',
        borderLeft: selected ? `3px solid ${C.navy}` : '3px solid transparent',
        borderBottom: `0.5px solid ${C.borderLight}`,
        cursor: 'pointer', fontFamily: 'inherit',
        transition: 'background-color 0.1s',
      }}
    >
      <div style={{
        width: 34, height: 34, borderRadius: 8, flexShrink: 0,
        backgroundColor: selected ? C.navy : C.headerBg,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'background-color 0.1s',
      }}>
        <svg
          width="15" height="15" fill="none"
          stroke={selected ? '#fff' : C.textMuted}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
            d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
          />
        </svg>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 13, fontWeight: selected ? 500 : 400,
          color: selected ? C.navy : C.textPrimary,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>
          {cours.nom}
        </div>
        {cours.description && (
          <div style={{
            fontSize: 11, color: C.textMuted, marginTop: 2,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {cours.description}
          </div>
        )}
      </div>

      {/* Taux de présence mini */}
      {taux != null && (
        <span style={{
          fontSize: 11, fontWeight: 600,
          color: tauxColor, backgroundColor: tauxBg,
          padding: '2px 8px', borderRadius: 5,
          flexShrink: 0,
          border: `0.5px solid ${taux >= 80 ? '#b0d9c4' : taux >= 60 ? '#f0d0a0' : '#f5c0c0'}`,
        }}>
          {taux}%
        </span>
      )}

      {selected && (
        <svg width="13" height="13" fill="none" stroke={C.navy} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      )}
    </button>
  )
}

// ─── Pagination ───────────────────────────────────────────────────────────────
function Pagination({ page, totalPages, onChange, isMobile }: {
  page: number
  totalPages: number
  onChange: (p: number) => void
  isMobile: boolean
}) {
  if (totalPages <= 1) return null

  if (isMobile) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center',
        justifyContent: 'center', gap: 12, marginTop: 14,
      }}>
        <button
          onClick={() => onChange(page - 1)}
          disabled={page === 1}
          style={{
            width: 36, height: 36, borderRadius: 7,
            border: `0.5px solid ${C.border}`,
            backgroundColor: C.surface,
            color: page === 1 ? C.textHint : C.textPrimary,
            cursor: page === 1 ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            opacity: page === 1 ? 0.4 : 1,
          }}
        >
          <svg width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <span style={{ fontSize: 13, color: C.textMuted, fontWeight: 500 }}>
          {page} / {totalPages}
        </span>
        <button
          onClick={() => onChange(page + 1)}
          disabled={page === totalPages}
          style={{
            width: 36, height: 36, borderRadius: 7,
            border: `0.5px solid ${C.border}`,
            backgroundColor: C.surface,
            color: page === totalPages ? C.textHint : C.textPrimary,
            cursor: page === totalPages ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            opacity: page === totalPages ? 0.4 : 1,
          }}
        >
          <svg width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    )
  }

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
  return (
    <div style={{
      display: 'flex', alignItems: 'center',
      justifyContent: 'center', gap: 4, marginTop: 14,
    }}>
      <button
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        style={{
          width: 32, height: 32, borderRadius: 7,
          border: `0.5px solid ${C.border}`,
          backgroundColor: C.surface,
          color: page === 1 ? C.textHint : C.textPrimary,
          cursor: page === 1 ? 'not-allowed' : 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          opacity: page === 1 ? 0.4 : 1,
        }}
      >
        <svg width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      {pages.map(p => (
        <button
          key={p}
          onClick={() => onChange(p)}
          style={{
            width: 32, height: 32, borderRadius: 7,
            border: `0.5px solid ${p === page ? C.navy : C.border}`,
            backgroundColor: p === page ? C.navy : C.surface,
            color: p === page ? '#fff' : C.textMuted,
            fontSize: 12, fontWeight: p === page ? 600 : 400,
            cursor: 'pointer', fontFamily: 'inherit',
            transition: 'all 0.1s',
          }}
        >
          {p}
        </button>
      ))}
      <button
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
        style={{
          width: 32, height: 32, borderRadius: 7,
          border: `0.5px solid ${C.border}`,
          backgroundColor: C.surface,
          color: page === totalPages ? C.textHint : C.textPrimary,
          cursor: page === totalPages ? 'not-allowed' : 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          opacity: page === totalPages ? 0.4 : 1,
        }}
      >
        <svg width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function MesCoursPage() {
  const { user } = useAuth()
  const [cours, setCours]                   = useState<Cours[]>([])
  const [selectedCours, setSelectedCours]   = useState<Cours | null>(null)
  const [seances, setSeances]               = useState<SeanceResponse[]>([])
  const [loading, setLoading]               = useState(true)
  const [loadingSeances, setLoadingSeances] = useState(false)
  const [sortDir, setSortDir]               = useState<'desc' | 'asc'>('desc')
  const [dateFrom, setDateFrom]             = useState('')
  const [dateTo, setDateTo]                 = useState('')
  const [page, setPage]                     = useState(1)
  // Map seanceId → présences
  const [presencesMap, setPresencesMap]     = useState<Record<number, PresenceResponse[]>>({})
  // Taux de présence par cours (coursId → taux)
  const [tauxMap, setTauxMap]               = useState<Record<number, number>>({})
  // Vue mobile
  const [mobileView, setMobileView]         = useState<'cours' | 'seances'>('cours')

  const { isMobile, isTablet } = useBreakpoint()

  // ── Chargement des cours ────────────────────────────────────────────────
  useEffect(() => {
    getMesCoursEtudiant()
      .then(setCours)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  // ── Chargement des séances quand on sélectionne un cours ───────────────
  useEffect(() => {
    if (!selectedCours) return
    setLoadingSeances(true)
    setPage(1)
    setSortDir('desc')
    setDateFrom('')
    setDateTo('')
    setPresencesMap({})

    getSeancesByCours(selectedCours.id)
      .then(async (data) => {
        setSeances(data)

        // Charger les présences de toutes les séances terminées
        const newMap: Record<number, PresenceResponse[]> = {}
        const seancesTerminees = data.filter(s => !s.ouverte)

        await Promise.all(
          seancesTerminees.map(async (s) => {
            try {
              const p = await getPresencesParSeance(s.id)
              newMap[s.id] = p
            } catch {
              newMap[s.id] = []
            }
          })
        )
        setPresencesMap(newMap)

        // Calculer le taux de présence pour ce cours
        const nbTerminees = seancesTerminees.length
        if (nbTerminees > 0) {
          const nbPresent = seancesTerminees.filter(
            s => newMap[s.id]?.some(p => p.etudiantEmail === user?.email)
          ).length
          const taux = Math.round((nbPresent / nbTerminees) * 100)
          setTauxMap(prev => ({ ...prev, [selectedCours.id]: taux }))
        }
      })
      .catch(console.error)
      .finally(() => setLoadingSeances(false))
  }, [selectedCours, user])

  // ── Helpers ────────────────────────────────────────────────────────────
  const estPresent = (seance: SeanceResponse): boolean | null => {
    if (seance.ouverte) return null
    const presences = presencesMap[seance.id]
    if (presences === undefined) return null   // pas encore chargé
    return presences.some(p => p.etudiantEmail === user?.email)
  }

  const seancesOuvertes  = seances.filter(s => s.ouverte).length
  const seancesTerminees = seances.filter(s => !s.ouverte).length

  // Compteurs présence sur séances terminées
  const seancesAvecPresences = seances.filter(
    s => !s.ouverte && presencesMap[s.id] !== undefined
  )
  const nbPresent = seancesAvecPresences.filter(
    s => presencesMap[s.id]?.some(p => p.etudiantEmail === user?.email)
  ).length
  const nbAbsent  = seancesAvecPresences.length - nbPresent

  const sorted = useMemo(() =>
    [...seances].sort((a, b) => {
      const diff = new Date(a.dateHeureDebut).getTime() - new Date(b.dateHeureDebut).getTime()
      return sortDir === 'desc' ? -diff : diff
    }), [seances, sortDir])

  const filtered = useMemo(() =>
    sorted.filter(s => {
      const d = new Date(s.dateHeureDebut).toISOString().slice(0, 10)
      if (dateFrom && d < dateFrom) return false
      if (dateTo   && d > dateTo)   return false
      return true
    }), [sorted, dateFrom, dateTo])

  const hasFiltres = dateFrom || dateTo
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const handleSelectCours = (c: Cours) => {
    setSelectedCours(c)
    if (isMobile) setMobileView('seances')
  }

  const handleBack = () => {
    setMobileView('cours')
    setSelectedCours(null)
  }

  // Marges
  const mainMarginLeft = isMobile ? 0 : isTablet ? 72 : 240
  const mainPadding    = isMobile ? '16px 12px' : isTablet ? '20px 18px' : '24px 28px'
  const gridLayout     = isMobile ? '1fr' : isTablet ? '200px 1fr' : '260px 1fr'

  const inputDateStyle = (active: boolean): React.CSSProperties => ({
    padding: '5px 8px', borderRadius: 7, fontSize: 12,
    border: `0.5px solid ${active ? C.navy : C.border}`,
    backgroundColor: active ? C.accentLight : C.surface,
    color: C.textPrimary, outline: 'none',
    fontFamily: 'inherit', cursor: 'pointer',
    width: isMobile ? '100%' : 'auto',
    boxSizing: 'border-box',
  })

  return (
    <div style={{
      backgroundColor: C.bg, minHeight: '100vh',
      fontFamily: 'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    }}>
      <Sidebar role="ETUDIANT" />

      <main style={{
        marginLeft: mainMarginLeft,
        minHeight: '100vh',
        padding: mainPadding,
        boxSizing: 'border-box',
        width: isMobile ? '100%' : `calc(100% - ${mainMarginLeft}px)`,
      }}>

        {/* ── Header ───────────────────────────────────────────────────────── */}
        <div style={{ marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
          {isMobile && mobileView === 'seances' && (
            <button
              onClick={handleBack}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 6,
                color: C.navy, fontSize: 13, fontWeight: 500,
                fontFamily: 'inherit', padding: '4px 0',
              }}
            >
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Cours
            </button>
          )}
          <div>
            <div style={{ fontSize: 12, color: C.textMuted, marginBottom: 4 }}>Étudiant</div>
            <h1 style={{
              fontSize: isMobile ? 17 : 20,
              fontWeight: 600, color: C.navy, margin: 0,
            }}>
              {isMobile && mobileView === 'seances' && selectedCours
                ? selectedCours.nom
                : 'Mes cours'
              }
            </h1>
          </div>
        </div>

        {/* ── Loading global ───────────────────────────────────────────────── */}
        {loading ? (
          <div style={{
            ...card, padding: '64px 24px',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14,
          }}>
            <div style={{
              width: 26, height: 26, borderRadius: '50%',
              border: `2.5px solid ${C.accentLight}`, borderTopColor: C.navy,
              animation: 'spin 0.7s linear infinite',
            }} />
            <div style={{ fontSize: 13, color: C.textMuted }}>
              Chargement de vos cours…
            </div>
          </div>

        ) : cours.length === 0 ? (
          <div style={{
            ...card, padding: '64px 24px',
            textAlign: 'center', border: `0.5px dashed ${C.border}`,
          }}>
            <div style={{
              width: 48, height: 48, borderRadius: 10,
              backgroundColor: C.accentLight,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 14px',
            }}>
              <svg width="22" height="22" fill="none" stroke={C.navy} viewBox="0 0 24 24">
                <path
                  strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
            </div>
            <div style={{ fontSize: 14, fontWeight: 500, color: C.textPrimary, marginBottom: 6 }}>
              Aucun cours
            </div>
            <div style={{ fontSize: 12, color: C.textHint }}>
              Demandez à votre professeur de vous ajouter à un cours
            </div>
          </div>

        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: gridLayout,
            gap: 16, alignItems: 'start',
          }}>

            {/* ── Colonne gauche : liste cours ─────────────────────────────── */}
            {(!isMobile || mobileView === 'cours') && (
              <div style={card}>
                <div style={{
                  padding: '12px 16px', backgroundColor: C.headerBg,
                  borderBottom: `0.5px solid ${C.border}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                }}>
                  <span style={{
                    fontSize: 10, fontWeight: 600, color: C.textMuted,
                    textTransform: 'uppercase', letterSpacing: '0.05em',
                  }}>
                    Mes cours
                  </span>
                  <span style={{ fontSize: 11, color: C.textHint }}>{cours.length}</span>
                </div>
                {cours.map(c => (
                  <CoursItem
                    key={c.id}
                    cours={c}
                    selected={selectedCours?.id === c.id}
                    onClick={() => handleSelectCours(c)}
                    taux={tauxMap[c.id] ?? null}
                  />
                ))}
              </div>
            )}

            {/* ── Colonne droite : séances ──────────────────────────────────── */}
            {(!isMobile || mobileView === 'seances') && (
              <>
                {!selectedCours ? (
                  <div style={{
                    ...card,
                    display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center',
                    padding: '64px 24px', textAlign: 'center',
                    border: `0.5px dashed ${C.border}`,
                  }}>
                    <div style={{
                      width: 48, height: 48, borderRadius: 10,
                      backgroundColor: C.accentLight,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      marginBottom: 14,
                    }}>
                      <svg width="22" height="22" fill="none" stroke={C.navy} viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 500, color: C.textPrimary, marginBottom: 6 }}>
                      Sélectionnez un cours
                    </div>
                    <div style={{ fontSize: 12, color: C.textHint }}>
                      Choisissez un cours pour voir ses séances
                    </div>
                  </div>

                ) : (
                  <div>
                    {/* ── Résumé présence ──────────────────────────────── */}
                    {seancesAvecPresences.length > 0 && (
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, 1fr)',
                        gap: isMobile ? 8 : 12,
                        marginBottom: 14,
                      }}>
                        {/* Taux */}
                        <div style={{
                          backgroundColor: C.navy, borderRadius: 10,
                          border: `0.5px solid ${C.navy}`,
                          padding: isMobile ? '12px 10px' : '14px 16px',
                          textAlign: 'center',
                        }}>
                          <div style={{
                            fontSize: isMobile ? 20 : 24,
                            fontWeight: 600, color: '#fff', letterSpacing: '-0.5px',
                          }}>
                            {tauxMap[selectedCours.id] ?? '—'}%
                          </div>
                          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.55)', marginTop: 4 }}>
                            Taux présence
                          </div>
                        </div>

                        {/* Présent */}
                        <div style={{
                          backgroundColor: C.greenBg, borderRadius: 10,
                          border: `0.5px solid #b0d9c4`,
                          padding: isMobile ? '12px 10px' : '14px 16px',
                          textAlign: 'center',
                        }}>
                          <div style={{
                            fontSize: isMobile ? 20 : 24,
                            fontWeight: 600, color: C.green, letterSpacing: '-0.5px',
                          }}>
                            {nbPresent}
                          </div>
                          <div style={{ fontSize: 11, color: C.green, marginTop: 4, opacity: 0.7 }}>
                            Présences
                          </div>
                        </div>

                        {/* Absent */}
                        <div style={{
                          backgroundColor: nbAbsent > 0 ? C.redBg : C.headerBg,
                          borderRadius: 10,
                          border: `0.5px solid ${nbAbsent > 0 ? '#f5c0c0' : C.borderLight}`,
                          padding: isMobile ? '12px 10px' : '14px 16px',
                          textAlign: 'center',
                        }}>
                          <div style={{
                            fontSize: isMobile ? 20 : 24,
                            fontWeight: 600,
                            color: nbAbsent > 0 ? C.red : C.textHint,
                            letterSpacing: '-0.5px',
                          }}>
                            {nbAbsent}
                          </div>
                          <div style={{
                            fontSize: 11,
                            color: nbAbsent > 0 ? C.red : C.textHint,
                            marginTop: 4, opacity: 0.7,
                          }}>
                            Absences
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ── Sous-header + contrôles ──────────────────────── */}
                    <div style={{
                      ...card,
                      marginBottom: 14,
                      padding: isMobile ? '10px 12px' : '12px 18px',
                    }}>
                      <div style={{
                        display: 'flex',
                        flexDirection: isMobile ? 'column' : 'row',
                        alignItems: isMobile ? 'flex-start' : 'center',
                        justifyContent: 'space-between',
                        gap: 10, marginBottom: 10,
                      }}>
                        <div>
                          {!isMobile && (
                            <div style={{ fontSize: 14, fontWeight: 600, color: C.navy }}>
                              {selectedCours.nom}
                            </div>
                          )}
                          <div style={{
                            fontSize: 11, color: C.textMuted,
                            marginTop: isMobile ? 0 : 2,
                          }}>
                            {filtered.length} séance{filtered.length > 1 ? 's' : ''}
                            {hasFiltres ? ' (filtrées)' : ''}
                            {totalPages > 1 ? ` · page ${page}/${totalPages}` : ''}
                          </div>
                        </div>

                        {/* Badges */}
                        <div style={{
                          display: 'flex', alignItems: 'center',
                          gap: 8, flexWrap: 'wrap' as const,
                        }}>
                          {seancesOuvertes > 0 && (
                            <span style={{
                              display: 'inline-flex', alignItems: 'center', gap: 5,
                              padding: '4px 12px', borderRadius: 7,
                              fontSize: 11, fontWeight: 500,
                              backgroundColor: C.greenBg, color: C.green,
                              border: `0.5px solid #b0d9c4`,
                            }}>
                              <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#22c55e' }} />
                              {seancesOuvertes} en cours
                            </span>
                          )}
                          {seancesTerminees > 0 && (
                            <span style={{
                              display: 'inline-flex', alignItems: 'center', gap: 5,
                              padding: '4px 12px', borderRadius: 7,
                              fontSize: 11, fontWeight: 500,
                              backgroundColor: C.headerBg, color: C.textMuted,
                              border: `0.5px solid ${C.borderLight}`,
                            }}>
                              {seancesTerminees} terminée{seancesTerminees > 1 ? 's' : ''}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Contrôles */}
                      <div style={{
                        display: 'flex',
                        flexDirection: isMobile ? 'column' : 'row',
                        alignItems: isMobile ? 'flex-start' : 'center',
                        gap: 8, flexWrap: 'wrap' as const,
                      }}>
                        <button
                          onClick={() => { setSortDir(d => d === 'desc' ? 'asc' : 'desc'); setPage(1) }}
                          style={{
                            display: 'inline-flex', alignItems: 'center', gap: 6,
                            padding: '6px 12px', borderRadius: 7,
                            fontSize: 12, fontWeight: 500,
                            backgroundColor: C.surface, color: C.textPrimary,
                            border: `0.5px solid ${C.border}`,
                            cursor: 'pointer', fontFamily: 'inherit',
                            width: isMobile ? '100%' : 'auto',
                            justifyContent: isMobile ? 'center' : 'flex-start',
                          }}
                        >
                          <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
                          </svg>
                          {sortDir === 'desc' ? 'Récent → Ancien' : 'Ancien → Récent'}
                        </button>

                        <div style={{
                          display: 'flex', alignItems: 'center', gap: 5,
                          width: isMobile ? '100%' : 'auto',
                        }}>
                          <span style={{ fontSize: 11, color: C.textMuted, whiteSpace: 'nowrap' as const }}>Du</span>
                          <input
                            type="date" value={dateFrom}
                            max={dateTo || undefined}
                            onChange={e => { setDateFrom(e.target.value); setPage(1) }}
                            style={inputDateStyle(!!dateFrom)}
                          />
                        </div>

                        <div style={{
                          display: 'flex', alignItems: 'center', gap: 5,
                          width: isMobile ? '100%' : 'auto',
                        }}>
                          <span style={{ fontSize: 11, color: C.textMuted, whiteSpace: 'nowrap' as const }}>Au</span>
                          <input
                            type="date" value={dateTo}
                            min={dateFrom || undefined}
                            onChange={e => { setDateTo(e.target.value); setPage(1) }}
                            style={inputDateStyle(!!dateTo)}
                          />
                        </div>

                        {hasFiltres && (
                          <button
                            onClick={() => { setDateFrom(''); setDateTo(''); setPage(1) }}
                            style={{
                              display: 'inline-flex', alignItems: 'center', gap: 4,
                              padding: '6px 10px', borderRadius: 7, fontSize: 12,
                              backgroundColor: C.redBg, color: C.red,
                              border: `0.5px solid #f5c0c0`,
                              cursor: 'pointer', fontFamily: 'inherit',
                              width: isMobile ? '100%' : 'auto',
                              justifyContent: isMobile ? 'center' : 'flex-start',
                            }}
                          >
                            <svg width="11" height="11" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            Effacer
                          </button>
                        )}
                      </div>
                    </div>

                    {/* ── Loading séances ──────────────────────────────── */}
                    {loadingSeances ? (
                      <div style={{
                        ...card, padding: '48px 24px',
                        display: 'flex', flexDirection: 'column',
                        alignItems: 'center', gap: 14,
                      }}>
                        <div style={{
                          width: 24, height: 24, borderRadius: '50%',
                          border: `2.5px solid ${C.accentLight}`, borderTopColor: C.navy,
                          animation: 'spin 0.7s linear infinite',
                        }} />
                        <div style={{ fontSize: 13, color: C.textMuted }}>
                          Chargement des séances…
                        </div>
                      </div>

                    ) : filtered.length === 0 ? (
                      <div style={{
                        ...card, padding: '48px 24px',
                        textAlign: 'center', border: `0.5px dashed ${C.border}`,
                      }}>
                        <div style={{
                          width: 44, height: 44, borderRadius: 10,
                          backgroundColor: C.headerBg,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          margin: '0 auto 12px',
                        }}>
                          <svg width="20" height="20" fill="none" stroke={C.textHint} viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                          </svg>
                        </div>
                        <div style={{ fontSize: 13, color: C.textMuted, fontWeight: 500 }}>
                          {hasFiltres
                            ? 'Aucune séance pour cette période'
                            : 'Aucune séance pour ce cours'
                          }
                        </div>
                        {hasFiltres && (
                          <button
                            onClick={() => { setDateFrom(''); setDateTo(''); setPage(1) }}
                            style={{
                              marginTop: 10, fontSize: 12, color: C.navy,
                              background: 'none', border: 'none', cursor: 'pointer',
                              textDecoration: 'underline', fontFamily: 'inherit',
                            }}
                          >
                            Effacer les filtres
                          </button>
                        )}
                      </div>

                    ) : (
                      <div style={card}>
                        {/* En-tête tableau */}
                        {!isMobile && (
                          <div style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr auto auto',
                            padding: '8px 20px',
                            backgroundColor: C.headerBg,
                            borderBottom: `0.5px solid ${C.border}`,
                            gap: 12,
                          }}>
                            <span style={{
                              fontSize: 10, fontWeight: 600, color: C.textMuted,
                              textTransform: 'uppercase', letterSpacing: '0.05em',
                            }}>
                              Date et heure
                            </span>
                            <span style={{
                              fontSize: 10, fontWeight: 600, color: C.textMuted,
                              textTransform: 'uppercase', letterSpacing: '0.05em',
                            }}>
                              Statut
                            </span>
                            <span style={{
                              fontSize: 10, fontWeight: 600, color: C.textMuted,
                              textTransform: 'uppercase', letterSpacing: '0.05em',
                            }}>
                              Ma présence
                            </span>
                          </div>
                        )}

                        {/* Lignes */}
                        {paginated.map((s, idx) => (
                          <SeanceRow
                            key={s.id}
                            seance={s}
                            index={(page - 1) * PAGE_SIZE + idx}
                            isLast={idx === paginated.length - 1}
                            isMobile={isMobile}
                            estPresent={estPresent(s)}
                          />
                        ))}

                        {/* Footer */}
                        <div style={{
                          padding: isMobile ? '10px 14px' : '10px 20px',
                          borderTop: `0.5px solid ${C.borderLight}`,
                          display: 'flex',
                          flexDirection: isMobile ? 'column' : 'row',
                          justifyContent: 'space-between',
                          alignItems: isMobile ? 'flex-start' : 'center',
                          gap: isMobile ? 4 : 0,
                        }}>
                          <span style={{ fontSize: 11, color: C.textHint }}>
                            {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} sur {filtered.length} séance{filtered.length > 1 ? 's' : ''}
                          </span>
                          {selectedCours.description && !isMobile && (
                            <span style={{ fontSize: 11, color: C.textHint }}>
                              {selectedCours.description}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Pagination */}
                    {filtered.length > 0 && (
                      <Pagination
                        page={page}
                        totalPages={totalPages}
                        onChange={p => setPage(p)}
                        isMobile={isMobile}
                      />
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </main>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}