import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { getMesCoursEtudiant } from '../api/cours'
import { getPresencesParSeance } from '../api/presence'
import { getSeancesByCours } from '../api/seance'
import type { Cours } from '../types/cours'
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
  amber:       '#7a4e00',
  amberBg:     '#fef3e0',
} as const

interface StatCours {
  cours: Cours
  nbSeances: number
  nbPresences: number
  taux: number
}


// ─── MetricCard ───────────────────────────────────────────────────────────────
function MetricCard({ value, label, accent }: {
  value: string | number
  label: string
  accent?: boolean
}) {
  return (
    <div style={{
      backgroundColor: accent ? C.navy : C.surface,
      borderRadius: 10,
      border: `0.5px solid ${accent ? C.navy : C.border}`,
      padding: '16px 20px',
    }}>
      <div style={{
        fontSize: 26,
        fontWeight: 600,
        letterSpacing: '-0.5px',
        color: accent ? '#fff' : C.navy,
      }}>
        {value}
      </div>
      <div style={{
        fontSize: 12,
        color: accent ? 'rgba(255,255,255,0.65)' : C.textMuted,
        marginTop: 4,
      }}>
        {label}
      </div>
    </div>
  )
}

// ─── CoursCard ────────────────────────────────────────────────────────────────
function CoursCard({ stat, isMobile }: { stat: StatCours; isMobile: boolean }) {
  const [hov, setHov] = useState(false)
  const { cours, nbSeances, nbPresences, taux } = stat
  const tauxAbsence = 100 - taux
  const enDanger    = tauxAbsence >= cours.seuilAbsence
  const enAttention = tauxAbsence >= cours.seuilAbsence * 0.7 && !enDanger

  const tauxColor = enDanger ? C.red : taux >= 80 ? C.green : C.amber
  const tauxBg    = enDanger ? C.redBg : taux >= 80 ? C.greenBg : C.amberBg
  const barColor  = enDanger ? C.red : taux >= 80 ? '#2e8b57' : '#b45309'

  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        backgroundColor: hov ? C.surfaceHov : C.surface,
        borderRadius: 10,
        border: `0.5px solid ${enDanger ? '#f5c0c0' : C.border}`,
        overflow: 'hidden',
        transition: 'background-color 0.12s',
      }}
    >
      {/* ── Header card ──────────────────────────────────────────────────── */}
      <div style={{
        padding: isMobile ? '10px 14px' : '12px 20px',
        backgroundColor: enDanger ? '#fff5f5' : C.headerBg,
        borderBottom: `0.5px solid ${enDanger ? '#f5c0c0' : C.border}`,
        // Sur mobile : colonne, sinon ligne
        display: 'flex',
        flexDirection: isMobile ? 'column' : 'row',
        alignItems: isMobile ? 'flex-start' : 'center',
        justifyContent: 'space-between',
        gap: isMobile ? 10 : 0,
      }}>
        {/* Icône + nom + description */}
        <div style={{
          display: 'flex', alignItems: 'center',
          gap: 10, minWidth: 0, flex: 1,
        }}>
          <div style={{
            width: 34, height: 34, borderRadius: 8, flexShrink: 0,
            backgroundColor: enDanger ? C.redBg : C.accentLight,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg
              width="15" height="15" fill="none"
              stroke={enDanger ? C.red : C.navy}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
              />
            </svg>
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{
              fontSize: 14, fontWeight: 600, color: C.navy,
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}>
              {cours.nom}
            </div>
            {cours.description && (
              <div style={{
                fontSize: 11, color: C.textMuted, marginTop: 1,
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>
                {cours.description}
              </div>
            )}
          </div>
        </div>

        {/* Badges + taux — sur mobile : row avec wrap */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 8,
          flexShrink: 0,
          marginLeft: isMobile ? 44 : 12,
        }}>
          {enDanger && (
            <span style={{
              fontSize: 10, fontWeight: 600, padding: '3px 8px', borderRadius: 5,
              backgroundColor: C.redBg, color: C.red,
              border: `0.5px solid #f5c0c0`,
              display: 'flex', alignItems: 'center', gap: 4,
            }}>
              <svg width="10" height="10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              Seuil dépassé
            </span>
          )}
          {enAttention && (
            <span style={{
              fontSize: 10, fontWeight: 600, padding: '3px 8px', borderRadius: 5,
              backgroundColor: C.amberBg, color: C.amber,
              border: `0.5px solid #f0d0a0`,
              display: 'flex', alignItems: 'center', gap: 4,
            }}>
              <svg width="10" height="10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 9v2m0 4h.01M12 3a9 9 0 100 18A9 9 0 0012 3z"
                />
              </svg>
              Attention
            </span>
          )}
          <span style={{
            fontSize: isMobile ? 16 : 18,
            fontWeight: 600,
            letterSpacing: '-0.3px',
            color: tauxColor,
            backgroundColor: tauxBg,
            padding: '4px 12px',
            borderRadius: 8,
            border: `0.5px solid ${enDanger ? '#f5c0c0' : taux >= 80 ? '#b0d9c4' : '#f0d0a0'}`,
          }}>
            {taux}%
          </span>
        </div>
      </div>

      {/* ── Body ─────────────────────────────────────────────────────────── */}
      <div style={{ padding: isMobile ? '12px 14px' : '16px 20px' }}>

        {/* Stats 3 colonnes */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: isMobile ? 8 : 10,
          marginBottom: 16,
        }}>
          <div style={{
            padding: isMobile ? '8px 10px' : '10px 14px',
            borderRadius: 8,
            backgroundColor: C.headerBg,
            border: `0.5px solid ${C.borderLight}`,
            textAlign: 'center',
          }}>
            <div style={{
              fontSize: isMobile ? 17 : 20,
              fontWeight: 600, color: C.navy, letterSpacing: '-0.3px',
            }}>
              {nbSeances}
            </div>
            <div style={{
              fontSize: 10, fontWeight: 600, color: C.textHint,
              textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 3,
            }}>
              Séances
            </div>
          </div>

          <div style={{
            padding: isMobile ? '8px 10px' : '10px 14px',
            borderRadius: 8,
            backgroundColor: C.greenBg,
            border: `0.5px solid #b0d9c4`,
            textAlign: 'center',
          }}>
            <div style={{
              fontSize: isMobile ? 17 : 20,
              fontWeight: 600, color: C.green, letterSpacing: '-0.3px',
            }}>
              {nbPresences}
            </div>
            <div style={{
              fontSize: 10, fontWeight: 600, color: C.green,
              textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 3, opacity: 0.7,
            }}>
              Présences
            </div>
          </div>

          <div style={{
            padding: isMobile ? '8px 10px' : '10px 14px',
            borderRadius: 8,
            textAlign: 'center',
            backgroundColor: nbSeances - nbPresences > 0 ? C.redBg : C.headerBg,
            border: `0.5px solid ${nbSeances - nbPresences > 0 ? '#f5c0c0' : C.borderLight}`,
          }}>
            <div style={{
              fontSize: isMobile ? 17 : 20,
              fontWeight: 600, letterSpacing: '-0.3px',
              color: nbSeances - nbPresences > 0 ? C.red : C.textHint,
            }}>
              {nbSeances - nbPresences}
            </div>
            <div style={{
              fontSize: 10, fontWeight: 600,
              textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 3, opacity: 0.7,
              color: nbSeances - nbPresences > 0 ? C.red : C.textHint,
            }}>
              Absences
            </div>
          </div>
        </div>

        {/* Barre de présence */}
        <div>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 6,
            flexWrap: 'wrap',
            gap: 4,
          }}>
            <span style={{
              fontSize: 10, fontWeight: 600, color: C.textMuted,
              textTransform: 'uppercase', letterSpacing: '0.05em',
            }}>
              Taux de présence
            </span>
            <span style={{ fontSize: 10, color: C.textHint }}>
              Seuil d'absence : {cours.seuilAbsence}%
            </span>
          </div>

          <div style={{
            position: 'relative', height: 6, borderRadius: 4,
            backgroundColor: C.headerBg, overflow: 'visible',
          }}>
            <div style={{
              height: '100%', borderRadius: 4,
              backgroundColor: barColor,
              width: `${taux}%`,
              transition: 'width 0.5s ease',
            }} />
            <div style={{
              position: 'absolute',
              left: `${100 - cours.seuilAbsence}%`,
              top: -4, bottom: -4,
              width: 2, borderRadius: 1,
              backgroundColor: C.amber,
              opacity: 0.7,
            }} />
          </div>

          <div style={{
            display: 'flex', justifyContent: 'space-between',
            fontSize: 10, color: C.textHint, marginTop: 4,
          }}>
            <span>0%</span>
            <span>100%</span>
          </div>
        </div>

        {/* Alerte seuil dépassé */}
        {enDanger && (
          <div style={{
            marginTop: 14, padding: '10px 14px', borderRadius: 8,
            backgroundColor: C.redBg, border: `0.5px solid #f5c0c0`,
            display: 'flex', alignItems: 'flex-start', gap: 10,
          }}>
            <svg
              width="14" height="14" fill="none"
              stroke={C.red} viewBox="0 0 24 24"
              style={{ flexShrink: 0, marginTop: 1 }}
            >
              <path
                strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <p style={{ fontSize: 12, color: C.red, lineHeight: 1.6, margin: 0 }}>
              Votre taux d'absence <strong>({tauxAbsence}%)</strong> dépasse
              le seuil autorisé de <strong>{cours.seuilAbsence}%</strong>.
              Veuillez régulariser votre situation.
            </p>
          </div>
        )}

        {/* Avertissement proche du seuil */}
        {enAttention && (
          <div style={{
            marginTop: 14, padding: '10px 14px', borderRadius: 8,
            backgroundColor: C.amberBg, border: `0.5px solid #f0d0a0`,
            display: 'flex', alignItems: 'flex-start', gap: 10,
          }}>
            <svg
              width="14" height="14" fill="none"
              stroke={C.amber} viewBox="0 0 24 24"
              style={{ flexShrink: 0, marginTop: 1 }}
            >
              <path
                strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 9v2m0 4h.01M12 3a9 9 0 100 18A9 9 0 0012 3z"
              />
            </svg>
            <p style={{ fontSize: 12, color: C.amber, lineHeight: 1.6, margin: 0 }}>
              Attention — votre taux d'absence approche du seuil autorisé
              ({cours.seuilAbsence}%). Évitez de manquer d'autres séances.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function DashboardEtudiant() {
  const { user } = useAuth()
  const [stats, setStats]   = useState<StatCours[]>([])
  const [loading, setLoading] = useState(true)
  const { isMobile, isTablet } = useBreakpoint()

  useEffect(() => {
    const fetchData = async () => {
      try {
        const mesCours = await getMesCoursEtudiant()
        const statsData: StatCours[] = []

        for (const cours of mesCours) {
          const seances          = await getSeancesByCours(cours.id)
          const seancesTerminees = seances.filter(s => !s.ouverte)
          let nbPresences        = 0

          for (const seance of seancesTerminees) {
            const presences: PresenceResponse[] = await getPresencesParSeance(seance.id)
            if (presences.find(p => p.etudiantEmail === user?.email)) nbPresences++
          }

          const nbSeances = seancesTerminees.length
          const taux      = nbSeances > 0
            ? Math.round((nbPresences / nbSeances) * 100)
            : 100

          statsData.push({ cours, nbSeances, nbPresences, taux })
        }

        setStats(statsData)
      } catch {
        console.error('Erreur chargement stats')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [user])

  const tauxMoyen      = stats.length > 0
    ? Math.round(stats.reduce((a, s) => a + s.taux, 0) / stats.length)
    : 0
  const totalPresences = stats.reduce((a, s) => a + s.nbPresences, 0)
  const coursEnDanger  = stats.filter(
    s => (100 - s.taux) >= s.cours.seuilAbsence
  ).length

  // Calcul marges selon écran
  const mainMarginLeft = isMobile ? 0 : isTablet ? 72 : 240
  const mainPadding    = isMobile ? '16px 12px' : isTablet ? '20px 18px' : '24px 28px'

  // Colonnes metric cards
  const metricCols = isMobile ? '1fr' : 'repeat(3, 1fr)'

  return (
    <div style={{
      backgroundColor: C.bg,
      minHeight: '100vh',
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
        <div style={{
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          alignItems: isMobile ? 'flex-start' : 'center',
          justifyContent: 'space-between',
          gap: isMobile ? 10 : 0,
          marginBottom: 24,
        }}>
          <div>
            <div style={{ fontSize: 12, color: C.textMuted, marginBottom: 4 }}>
              Bonjour, {user?.nom}
            </div>
            <h1 style={{
              fontSize: isMobile ? 17 : 20,
              fontWeight: 600, color: C.navy, margin: 0,
            }}>
              Mes présences
            </h1>
          </div>

          {/* Alerte globale */}
          {coursEnDanger > 0 && (
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 7,
              padding: '6px 14px', borderRadius: 8,
              fontSize: isMobile ? 11 : 12,
              fontWeight: 500,
              backgroundColor: C.redBg, color: C.red,
              border: `0.5px solid #f5c0c0`,
              // Sur mobile : pleine largeur
              width: isMobile ? '100%' : 'auto',
              boxSizing: 'border-box',
            }}>
              <svg width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              {coursEnDanger} cours en situation critique
            </div>
          )}
        </div>

        {/* ── Metric cards ─────────────────────────────────────────────────── */}
        {!loading && stats.length > 0 && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: metricCols,
            gap: isMobile ? 10 : 14,
            marginBottom: 20,
          }}>
            <MetricCard value={stats.length} label="Cours suivis" />
            <MetricCard value={totalPresences} label="Présences totales" accent />
            <MetricCard value={`${tauxMoyen}%`} label="Taux de présence moyen" />
          </div>
        )}

        {/* ── Contenu ──────────────────────────────────────────────────────── */}
        {loading ? (
          <div style={{
            backgroundColor: C.surface, borderRadius: 10,
            border: `0.5px solid ${C.border}`,
            padding: '64px 24px',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14,
          }}>
            <div style={{
              width: 26, height: 26, borderRadius: '50%',
              border: `2.5px solid ${C.accentLight}`, borderTopColor: C.navy,
              animation: 'spin 0.7s linear infinite',
            }} />
            <div style={{ fontSize: 13, color: C.textMuted }}>
              Chargement de vos données…
            </div>
          </div>

        ) : stats.length === 0 ? (
          <div style={{
            backgroundColor: C.surface, borderRadius: 10,
            border: `0.5px dashed ${C.border}`,
            padding: '64px 24px', textAlign: 'center',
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[...stats]
              .sort((a, b) => {
                const aDanger = (100 - a.taux) >= a.cours.seuilAbsence ? 1 : 0
                const bDanger = (100 - b.taux) >= b.cours.seuilAbsence ? 1 : 0
                return bDanger - aDanger
              })
              .map(stat => (
                <CoursCard
                  key={stat.cours.id}
                  stat={stat}
                  isMobile={isMobile}
                />
              ))
            }
          </div>
        )}
      </main>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}