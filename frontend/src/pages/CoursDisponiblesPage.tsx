import { useState, useEffect, useCallback } from 'react'
import { getCoursDisponibles, demanderInscription } from '../api/demande'
import type { DemandeDTO } from '../types/demande'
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

// ─── Toast system ─────────────────────────────────────────────────────────────
type ToastType = 'error' | 'success' | 'info'

interface Toast {
  id: number
  message: string
  type: ToastType
}

function ToastContainer({ toasts, onRemove }: { toasts: Toast[]; onRemove: (id: number) => void }) {
  return (
    <div style={{
      position: 'fixed', bottom: 20, right: 20,
      display: 'flex', flexDirection: 'column', gap: 8,
      zIndex: 9999, pointerEvents: 'none',
    }}>
      {toasts.map(t => (
        <div
          key={t.id}
          onClick={() => onRemove(t.id)}
          style={{
            pointerEvents: 'all',
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 14px', borderRadius: 9,
            backgroundColor: t.type === 'error' ? C.redBg : t.type === 'success' ? C.greenBg : C.accentLight,
            border: '0.5px solid ' + (t.type === 'error' ? '#f5c0c0' : t.type === 'success' ? '#b0d9c4' : C.border),
            color: t.type === 'error' ? C.red : t.type === 'success' ? C.green : C.navy,
            fontSize: 12, fontWeight: 500,
            boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
            cursor: 'pointer',
            animation: 'slideIn 0.2s ease',
            maxWidth: 320,
          }}
        >
          <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {t.type === 'error'
              ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              : t.type === 'success'
              ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            }
          </svg>
          {t.message}
        </div>
      ))}
    </div>
  )
}

function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([])

  const showMsg = useCallback((message: string, type: ToastType = 'info', duration = 4000) => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), duration)
  }, [])

  const removeToast = useCallback((id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  return { toasts, showMsg, removeToast }
}

// ─── Badge statut ─────────────────────────────────────────────────────────────
function StatutBadge({ statut }: { statut: string }) {
  if (statut === 'EN_ATTENTE') return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      fontSize: 11, fontWeight: 500, padding: '3px 9px', borderRadius: 5,
      backgroundColor: C.amberBg, color: C.amber,
      border: `0.5px solid #f0d0a0`,
    }}>
      <div style={{ width: 5, height: 5, borderRadius: '50%', backgroundColor: C.amber }} />
      En attente
    </span>
  )
  if (statut === 'ACCEPTEE') return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      fontSize: 11, fontWeight: 500, padding: '3px 9px', borderRadius: 5,
      backgroundColor: C.greenBg, color: C.green,
      border: `0.5px solid #b0d9c4`,
    }}>
      <div style={{ width: 5, height: 5, borderRadius: '50%', backgroundColor: '#22c55e' }} />
      Acceptée
    </span>
  )
  if (statut === 'REFUSEE') return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      fontSize: 11, fontWeight: 500, padding: '3px 9px', borderRadius: 5,
      backgroundColor: C.redBg, color: C.red,
      border: `0.5px solid #f5c0c0`,
    }}>
      <div style={{ width: 5, height: 5, borderRadius: '50%', backgroundColor: C.red }} />
      Refusée
    </span>
  )
  return null
}

// ─── CoursRow ─────────────────────────────────────────────────────────────────
function CoursRow({ cours, isLast, onDemander, loading, isMobile }: {
  cours: DemandeDTO
  isLast: boolean
  onDemander: () => void
  loading: boolean
  isMobile: boolean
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
        padding: isMobile ? '12px 14px' : '13px 20px',
        gap: isMobile ? 10 : 16,
        borderBottom: isLast ? 'none' : `0.5px solid ${C.borderLight}`,
        backgroundColor: hov ? C.surfaceHov : C.surface,
        transition: 'background-color 0.1s',
      }}
    >
      {/* Icône + nom + badge */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12,
        minWidth: 0, flex: 1, width: '100%',
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: 8, flexShrink: 0,
          backgroundColor: cours.statut === 'ACCEPTEE' ? C.greenBg
            : cours.statut === 'REFUSEE' ? C.redBg
            : C.accentLight,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <svg width="15" height="15" fill="none"
            stroke={cours.statut === 'ACCEPTEE' ? C.green : cours.statut === 'REFUSEE' ? C.red : C.navy}
            viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
              d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{
            fontSize: 13, fontWeight: 500, color: C.textPrimary,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            marginBottom: cours.statut !== 'AUCUNE' ? 4 : 0,
          }}>
            {cours.coursNom}
          </div>
          {cours.statut !== 'AUCUNE' && <StatutBadge statut={cours.statut} />}
        </div>
      </div>

      {/* Action */}
      <div style={{ flexShrink: 0, paddingLeft: isMobile ? 48 : 0 }}>
        {cours.statut === 'AUCUNE' && (
          <button
            onClick={onDemander}
            disabled={loading}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '7px 16px', borderRadius: 8, fontSize: 12, fontWeight: 500,
              backgroundColor: C.navy, color: '#fff',
              border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
              fontFamily: 'inherit', opacity: loading ? 0.65 : 1,
            }}
          >
            {loading
              ? <div style={{ width: 10, height: 10, borderRadius: '50%', border: '1.5px solid rgba(255,255,255,0.35)', borderTopColor: '#fff', animation: 'spin 0.6s linear infinite' }} />
              : <svg width="11" height="11" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                </svg>
            }
            Rejoindre
          </button>
        )}

        {cours.statut === 'EN_ATTENTE' && (
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '7px 14px', borderRadius: 8, fontSize: 12, fontWeight: 500,
            backgroundColor: C.amberBg, color: C.amber,
            border: `0.5px solid #f0d0a0`,
          }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: C.amber }} />
            En attente de réponse…
          </span>
        )}

        {cours.statut === 'ACCEPTEE' && (
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '7px 14px', borderRadius: 8, fontSize: 12, fontWeight: 500,
            backgroundColor: C.greenBg, color: C.green,
            border: `0.5px solid #b0d9c4`,
          }}>
            <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
            Inscrit
          </span>
        )}

        {cours.statut === 'REFUSEE' && (
          <button
            onClick={onDemander}
            disabled={loading}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '7px 16px', borderRadius: 8, fontSize: 12, fontWeight: 500,
              backgroundColor: C.redBg, color: C.red,
              border: `0.5px solid #f5c0c0`,
              cursor: loading ? 'not-allowed' : 'pointer',
              fontFamily: 'inherit', opacity: loading ? 0.65 : 1,
            }}
          >
            {loading
              ? <div style={{ width: 10, height: 10, borderRadius: '50%', border: `1.5px solid ${C.red}44`, borderTopColor: C.red, animation: 'spin 0.6s linear infinite' }} />
              : <svg width="11" height="11" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
            }
            Réessayer
          </button>
        )}
      </div>
    </div>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function CoursDisponiblesPage() {
  const [cours, setCours]                   = useState<DemandeDTO[]>([])
  const [loading, setLoading]               = useState(true)
  const [loadingDemande, setLoadingDemande] = useState<number | null>(null)

  const { isMobile, isTablet } = useBreakpoint()
  const { toasts, showMsg, removeToast } = useToast()

  useEffect(() => {
    getCoursDisponibles()
      .then(setCours)
      // ✅ Message clair au lieu de console.error silencieux
      .catch(() => showMsg('Erreur lors du chargement des cours disponibles', 'error'))
      .finally(() => setLoading(false))
  }, [])

  const handleDemander = async (coursId: number) => {
    setLoadingDemande(coursId)
    try {
      await demanderInscription(coursId)

      // ✅ Mise à jour optimiste du statut local
      setCours(prev => prev.map(c =>
        c.coursId === coursId ? { ...c, statut: 'EN_ATTENTE' } : c
      ))
      showMsg('Demande envoyée au professeur !', 'success')
    } catch {
      // ✅ Feedback clair à l'utilisateur
      showMsg('Erreur lors de l\'envoi de la demande', 'error')
    } finally {
      setLoadingDemande(null)
    }
  }

  const nbDisponibles = cours.filter(c => c.statut === 'AUCUNE').length
  const nbAttente     = cours.filter(c => c.statut === 'EN_ATTENTE').length
  const nbRefuses     = cours.filter(c => c.statut === 'REFUSEE').length

  const mainMarginLeft = isMobile ? 0 : isTablet ? 72 : 240

  // Ordre d'affichage : disponibles → en attente → refusés → acceptés
  const coursOrdonnes = [
    ...cours.filter(c => c.statut === 'AUCUNE'),
    ...cours.filter(c => c.statut === 'EN_ATTENTE'),
    ...cours.filter(c => c.statut === 'REFUSEE'),
    ...cours.filter(c => c.statut === 'ACCEPTEE'),
  ]

  return (
    <div style={{
      backgroundColor: C.bg,
      minHeight: '100vh',
      fontFamily: 'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    }}>
      <Sidebar role="ETUDIANT" />

      {/* ✅ Toast flottant — cohérent avec HistoriquePage */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />

      <main style={{
        marginLeft: mainMarginLeft,
        minHeight: '100vh',
        padding: isMobile ? '16px 12px' : isTablet ? '20px 18px' : '24px 28px',
        boxSizing: 'border-box',
        width: isMobile ? '100%' : `calc(100% - ${mainMarginLeft}px)`,
      }}>

        {/* ── Header ───────────────────────────────────────────────────────── */}
        <div style={{
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          alignItems: isMobile ? 'flex-start' : 'center',
          justifyContent: 'space-between',
          gap: isMobile ? 12 : 0,
          marginBottom: 24,
        }}>
          <div>
            <div style={{ fontSize: 12, color: C.textMuted, marginBottom: 4 }}>Découvrir</div>
            <h1 style={{ fontSize: isMobile ? 17 : 20, fontWeight: 600, color: C.navy, margin: 0 }}>
              Cours disponibles
            </h1>
            <div style={{ fontSize: 12, color: C.textHint, marginTop: 4 }}>
              Envoyez une demande au professeur pour rejoindre un cours
            </div>
          </div>

          {/* Badges résumé */}
          {!loading && cours.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {nbDisponibles > 0 && (
                <span style={{
                  fontSize: 11, fontWeight: 500, padding: '4px 10px', borderRadius: 7,
                  backgroundColor: C.accentLight, color: C.navy, border: `0.5px solid ${C.border}`,
                }}>
                  {nbDisponibles} disponible{nbDisponibles > 1 ? 's' : ''}
                </span>
              )}
              {nbAttente > 0 && (
                <span style={{
                  fontSize: 11, fontWeight: 500, padding: '4px 10px', borderRadius: 7,
                  backgroundColor: C.amberBg, color: C.amber, border: `0.5px solid #f0d0a0`,
                }}>
                  {nbAttente} en attente
                </span>
              )}
              {nbRefuses > 0 && (
                <span style={{
                  fontSize: 11, fontWeight: 500, padding: '4px 10px', borderRadius: 7,
                  backgroundColor: C.redBg, color: C.red, border: `0.5px solid #f5c0c0`,
                }}>
                  {nbRefuses} refusée{nbRefuses > 1 ? 's' : ''}
                </span>
              )}
            </div>
          )}
        </div>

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
            <div style={{ fontSize: 13, color: C.textMuted }}>Chargement des cours…</div>
          </div>

        ) : cours.length === 0 ? (
          <div style={{
            backgroundColor: C.surface, borderRadius: 10,
            border: `0.5px dashed ${C.border}`,
            padding: '64px 24px', textAlign: 'center',
          }}>
            <div style={{
              width: 48, height: 48, borderRadius: 10, backgroundColor: C.greenBg,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 14px',
            }}>
              <svg width="22" height="22" fill="none" stroke={C.green} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div style={{ fontSize: 14, fontWeight: 500, color: C.textPrimary, marginBottom: 6 }}>
              Aucun cours disponible
            </div>
            <div style={{ fontSize: 12, color: C.textHint }}>
              Vous êtes déjà inscrit à tous les cours disponibles
            </div>
          </div>

        ) : (
          <div style={{
            backgroundColor: C.surface, borderRadius: 10,
            border: `0.5px solid ${C.border}`, overflow: 'hidden',
          }}>
            {/* En-tête tableau — masqué sur mobile */}
            {!isMobile && (
              <div style={{
                display: 'grid', gridTemplateColumns: '1fr auto',
                padding: '8px 20px',
                backgroundColor: C.headerBg,
                borderBottom: `0.5px solid ${C.border}`,
              }}>
                <span style={{
                  fontSize: 10, fontWeight: 600, color: C.textMuted,
                  textTransform: 'uppercase' as const, letterSpacing: '0.05em',
                }}>
                  Cours
                </span>
                <span style={{
                  fontSize: 10, fontWeight: 600, color: C.textMuted,
                  textTransform: 'uppercase' as const, letterSpacing: '0.05em',
                }}>
                  Action
                </span>
              </div>
            )}

            {/* Lignes */}
            {coursOrdonnes.map((c, idx) => (
              <CoursRow
                key={c.coursId}
                cours={c}
                isLast={idx === coursOrdonnes.length - 1}
                onDemander={() => handleDemander(c.coursId)}
                loading={loadingDemande === c.coursId}
                isMobile={isMobile}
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
                {cours.length} cours au total
              </span>
              <span style={{ fontSize: 11, color: C.textHint }}>
                Les demandes acceptées apparaissent dans "Mes cours"
              </span>
            </div>
          </div>
        )}
      </main>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes slideIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  )
}