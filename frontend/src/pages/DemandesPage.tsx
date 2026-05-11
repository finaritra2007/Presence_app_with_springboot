import { useState, useEffect } from 'react'
import { getDemandesEnAttente, accepterDemande, refuserDemande } from '../api/demande'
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
} as const



// ─── DemandeRow ───────────────────────────────────────────────────────────────
function DemandeRow({ demande, onAccepter, onRefuser, isMobile }: {
  demande: DemandeDTO
  onAccepter: () => void
  onRefuser: () => void
  isMobile: boolean
}) {
  const [hov, setHov]                   = useState(false)
  const [loadingAccept, setLoadingAccept] = useState(false)
  const [loadingRefuse, setLoadingRefuse] = useState(false)

  const handleAccept = async () => {
    setLoadingAccept(true)
    await onAccepter()
    setLoadingAccept(false)
  }

  const handleRefuse = async () => {
    setLoadingRefuse(true)
    await onRefuser()
    setLoadingRefuse(false)
  }

  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex',
        // Sur mobile : colonne, sinon ligne
        flexDirection: isMobile ? 'column' : 'row',
        alignItems: isMobile ? 'flex-start' : 'center',
        justifyContent: 'space-between',
        padding: isMobile ? '14px 14px' : '14px 20px',
        gap: isMobile ? 12 : 16,
        backgroundColor: hov ? C.surfaceHov : C.surface,
        borderBottom: `0.5px solid ${C.borderLight}`,
        transition: 'background-color 0.1s',
      }}
    >
      {/* ── Infos étudiant ────────────────────────────────────────────────── */}
      <div style={{
        display: 'flex', alignItems: 'center',
        gap: 12, minWidth: 0, flex: 1, width: '100%',
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: 8, flexShrink: 0,
          backgroundColor: C.navy,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <span style={{ color: '#fff', fontSize: 13, fontWeight: 500 }}>
            {demande.etudiantNom?.charAt(0).toUpperCase()}
          </span>
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{
            fontSize: 13, fontWeight: 500, color: C.textPrimary,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {demande.etudiantNom}
          </div>
          <div style={{ fontSize: 11, color: C.textMuted, marginTop: 1 }}>
            {demande.etudiantEmail}
          </div>
        </div>
      </div>

      {/* ── Cours visé ────────────────────────────────────────────────────── */}
      <div style={{
        flex: isMobile ? 'unset' : 1,
        minWidth: 0,
        // Sur mobile : légèrement indenté pour aligner avec le nom
        paddingLeft: isMobile ? 48 : 0,
        width: isMobile ? '100%' : 'auto',
        boxSizing: 'border-box',
      }}>
        <div style={{
          fontSize: 10, fontWeight: 600, color: C.textHint,
          textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 3,
        }}>
          Cours demandé
        </div>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          padding: '3px 10px', borderRadius: 6, fontSize: 12, fontWeight: 500,
          backgroundColor: C.accentLight, color: C.navy,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          maxWidth: '100%',
        }}>
          <svg width="11" height="11" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
            />
          </svg>
          {demande.coursNom}
        </div>
      </div>

      {/* ── Actions ───────────────────────────────────────────────────────── */}
      <div style={{
        display: 'flex',
        gap: 8,
        flexShrink: 0,
        // Sur mobile : indenté + pleine largeur
        paddingLeft: isMobile ? 48 : 0,
        width: isMobile ? '100%' : 'auto',
        boxSizing: 'border-box',
      }}>
        <button
          onClick={handleAccept}
          disabled={loadingAccept || loadingRefuse}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '7px 16px', borderRadius: 8, fontSize: 12, fontWeight: 500,
            backgroundColor: C.navy, color: '#fff',
            border: 'none', cursor: 'pointer', fontFamily: 'inherit',
            opacity: loadingAccept ? 0.7 : 1,
            // Sur mobile : moitié de largeur
            flex: isMobile ? 1 : 'unset',
            justifyContent: isMobile ? 'center' : 'flex-start',
          }}
        >
          {loadingAccept
            ? <div style={{
                width: 10, height: 10, borderRadius: '50%',
                border: '1.5px solid rgba(255,255,255,0.35)',
                borderTopColor: '#fff',
                animation: 'spin 0.6s linear infinite',
              }} />
            : <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                  d="M5 13l4 4L19 7"
                />
              </svg>
          }
          Accepter
        </button>

        <button
          onClick={handleRefuse}
          disabled={loadingAccept || loadingRefuse}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '7px 16px', borderRadius: 8, fontSize: 12, fontWeight: 500,
            backgroundColor: C.redBg, color: C.red,
            border: `0.5px solid #f5c0c0`,
            cursor: 'pointer', fontFamily: 'inherit',
            opacity: loadingRefuse ? 0.7 : 1,
            // Sur mobile : moitié de largeur
            flex: isMobile ? 1 : 'unset',
            justifyContent: isMobile ? 'center' : 'flex-start',
          }}
        >
          {loadingRefuse
            ? <div style={{
                width: 10, height: 10, borderRadius: '50%',
                border: `1.5px solid ${C.red}44`,
                borderTopColor: C.red,
                animation: 'spin 0.6s linear infinite',
              }} />
            : <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
          }
          Refuser
        </button>
      </div>
    </div>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function DemandesPage() {
  const [demandes, setDemandes] = useState<DemandeDTO[]>([])
  const [loading, setLoading]   = useState(true)
  const [msg, setMsg]           = useState<{ text: string; type: 'success' | 'error' } | null>(null)

  const { isMobile, isTablet } = useBreakpoint()

  useEffect(() => {
    getDemandesEnAttente()
      .then(setDemandes)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const showMsg = (text: string, type: 'success' | 'error' = 'success') => {
    setMsg({ text, type })
    setTimeout(() => setMsg(null), 3000)
  }

  const handleAccepter = async (demandeId: number) => {
    try {
      await accepterDemande(demandeId)
      setDemandes(d => d.filter(x => x.id !== demandeId))
      showMsg('Étudiant accepté et inscrit au cours')
    } catch {
      showMsg("Erreur lors de l'acceptation", 'error')
    }
  }

  const handleRefuser = async (demandeId: number) => {
    try {
      await refuserDemande(demandeId)
      setDemandes(d => d.filter(x => x.id !== demandeId))
      showMsg('Demande refusée')
    } catch {
      showMsg('Erreur lors du refus', 'error')
    }
  }

  // Marges selon écran
  const mainMarginLeft = isMobile ? 0 : isTablet ? 72 : 240
  const mainPadding    = isMobile ? '16px 12px' : isTablet ? '20px 18px' : '24px 28px'

  return (
    <div style={{
      backgroundColor: C.bg,
      minHeight: '100vh',
      fontFamily: 'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    }}>
      <Sidebar role="PROF" />

      <main style={{
        marginLeft: mainMarginLeft,
        minHeight: '100vh',
        padding: mainPadding,
        boxSizing: 'border-box',
        width: isMobile ? '100%' : `calc(100% - ${mainMarginLeft}px)`,
      }}>

        {/* ── Toast ────────────────────────────────────────────────────────── */}
        {msg && (
          <div style={{
            marginBottom: 14, padding: '9px 14px', borderRadius: 8,
            fontSize: 13, display: 'flex', alignItems: 'center', gap: 8,
            backgroundColor: msg.type === 'success' ? C.greenBg : C.redBg,
            border: `0.5px solid ${msg.type === 'success' ? '#b0d9c4' : '#f5c0c0'}`,
            color: msg.type === 'success' ? C.green : C.red,
          }}>
            <div style={{
              width: 6, height: 6, borderRadius: '50%', flexShrink: 0,
              backgroundColor: msg.type === 'success' ? '#2e8b57' : '#dc2626',
            }} />
            {msg.text}
          </div>
        )}

        {/* ── Page header ──────────────────────────────────────────────────── */}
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
              Gestion
            </div>
            <h1 style={{
              fontSize: isMobile ? 17 : 20,
              fontWeight: 600, color: C.navy, margin: 0,
            }}>
              Demandes d'inscription
            </h1>
          </div>

          {demandes.length > 0 && (
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '5px 12px', borderRadius: 8,
              fontSize: isMobile ? 11 : 12,
              fontWeight: 500,
              backgroundColor: C.accentLight, color: C.navy,
              border: `0.5px solid ${C.border}`,
              // Sur mobile : pleine largeur
              width: isMobile ? '100%' : 'auto',
              boxSizing: 'border-box',
            }}>
              <div style={{
                width: 7, height: 7, borderRadius: '50%',
                backgroundColor: '#f59e0b',
              }} />
              {demandes.length} en attente
            </div>
          )}
        </div>

        {/* ── Contenu ──────────────────────────────────────────────────────── */}
        {loading ? (
          <div style={{
            display: 'flex', justifyContent: 'center',
            alignItems: 'center', padding: '80px 0',
          }}>
            <div style={{
              width: 28, height: 28, borderRadius: '50%',
              border: `2.5px solid ${C.accentLight}`,
              borderTopColor: C.navy,
              animation: 'spin 0.7s linear infinite',
            }} />
          </div>

        ) : demandes.length === 0 ? (
          <div style={{
            backgroundColor: C.surface, borderRadius: 10,
            border: `0.5px dashed ${C.border}`,
            padding: '64px 24px', textAlign: 'center',
          }}>
            <div style={{
              width: 48, height: 48, borderRadius: 10,
              backgroundColor: C.greenBg,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 14px',
            }}>
              <svg width="22" height="22" fill="none" stroke={C.green} viewBox="0 0 24 24">
                <path
                  strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div style={{
              fontSize: 14, fontWeight: 500,
              color: C.textPrimary, marginBottom: 6,
            }}>
              Aucune demande en attente
            </div>
            <div style={{ fontSize: 12, color: C.textHint }}>
              Toutes les demandes ont été traitées
            </div>
          </div>

        ) : (
          <div style={{
            backgroundColor: C.surface,
            borderRadius: 10,
            border: `0.5px solid ${C.border}`,
            overflow: 'hidden',
          }}>

            {/* En-tête tableau — masqué sur mobile */}
            {!isMobile && (
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr auto',
                padding: '8px 20px',
                backgroundColor: C.headerBg,
                borderBottom: `0.5px solid ${C.border}`,
              }}>
                {['Étudiant', 'Cours demandé', 'Actions'].map(h => (
                  <span key={h} style={{
                    fontSize: 10, fontWeight: 600, color: C.textMuted,
                    textTransform: 'uppercase', letterSpacing: '0.05em',
                  }}>
                    {h}
                  </span>
                ))}
              </div>
            )}

            {/* Lignes */}
            {demandes.map((d) => (
              <DemandeRow
                key={d.id}
                demande={d}
                onAccepter={() => handleAccepter(d.id)}
                onRefuser={() => handleRefuser(d.id)}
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
                {demandes.length} demande{demandes.length > 1 ? 's' : ''} en attente
              </span>
              <span style={{ fontSize: 11, color: C.textHint }}>
                Les étudiants acceptés sont automatiquement inscrits
              </span>
            </div>
          </div>
        )}
      </main>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}