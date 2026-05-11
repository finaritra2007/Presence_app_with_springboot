import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { cloturerSeance, getEtudiantsDuCours, getSeanceById } from '../api/seance'
import { getPresencesParSeance, presenceManuelle } from '../api/presence'
import type { SeanceResponse } from '../types/seance'
import type { PresenceResponse } from '../types/presence'
import type { EtudiantDTO } from '../api/cours'
import { useBreakpoint } from '../hooks/useBreakpoint'

// ─── Design tokens ────────────────────────────────────────────────────────────
const C = {
  navy:        '#0f2a4a',
  navyLight:   '#1a3d61',
  accent:      '#4a9fd4',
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



// ─── AbsentRow ────────────────────────────────────────────────────────────────
function AbsentRow({ etudiant, onPointer }: {
  etudiant: EtudiantDTO
  onPointer: () => void
}) {
  const [hov, setHov] = useState(false)
  return (
    <button
      onClick={onPointer}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        width: '100%', display: 'flex', alignItems: 'center', gap: 10,
        padding: '9px 16px', textAlign: 'left',
        backgroundColor: hov ? C.accentLight : 'transparent',
        border: 'none', borderBottom: `0.5px solid ${C.borderLight}`,
        cursor: 'pointer', fontFamily: 'inherit',
        transition: 'background-color 0.1s',
      }}
    >
      <div style={{
        width: 30, height: 30, borderRadius: 7, flexShrink: 0,
        backgroundColor: hov ? C.navy : C.headerBg,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'background-color 0.1s',
      }}>
        <span style={{ fontSize: 11, fontWeight: 500, color: hov ? '#fff' : C.textMuted }}>
          {etudiant.nom.charAt(0).toUpperCase()}
        </span>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 12, fontWeight: 500, color: C.textPrimary,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>
          {etudiant.nom}
        </div>
        <div style={{
          fontSize: 11, color: C.textMuted,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>
          {etudiant.email}
        </div>
      </div>
      <svg
        width="12" height="12" fill="none"
        stroke={hov ? C.navy : C.textHint}
        viewBox="0 0 24 24" style={{ flexShrink: 0 }}
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
      </svg>
    </button>
  )
}

// ─── PresenceRow ──────────────────────────────────────────────────────────────
function PresenceRow({ presence, index, isLast }: {
  presence: PresenceResponse
  index: number
  isLast: boolean
}) {
  const [hov, setHov] = useState(false)
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 10, padding: '9px 16px',
        borderBottom: isLast ? 'none' : `0.5px solid ${C.borderLight}`,
        backgroundColor: hov ? C.surfaceHov : C.surface,
        transition: 'background-color 0.1s',
      }}
    >
      <div style={{
        width: 30, height: 30, borderRadius: 7, flexShrink: 0,
        backgroundColor: C.navy,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <span style={{ fontSize: 11, fontWeight: 500, color: '#fff' }}>
          {presence.etudiantNom.charAt(0).toUpperCase()}
        </span>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 12, fontWeight: 500, color: C.textPrimary,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>
          {presence.etudiantNom}
        </div>
        <div style={{
          fontSize: 11, color: C.textMuted,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>
          {presence.etudiantEmail}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
        <span style={{
          fontSize: 10, fontWeight: 600, padding: '2px 7px', borderRadius: 4,
          backgroundColor: presence.mode === 'SCAN' ? C.navy : C.headerBg,
          color: presence.mode === 'SCAN' ? '#fff' : C.textMuted,
          border: presence.mode === 'SCAN' ? 'none' : `0.5px solid ${C.borderLight}`,
        }}>
          {presence.mode}
        </span>
        <span style={{ fontSize: 10, color: C.textHint }}>#{index + 1}</span>
      </div>
    </div>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function SeancePage() {
  const { seanceId } = useParams<{ seanceId: string }>()
  const navigate     = useNavigate()
  const location     = useLocation()
  const { isMobile, isTablet } = useBreakpoint()

  const [seance, setSeance]               = useState<SeanceResponse | null>(location.state?.seance ?? null)
  const [presences, setPresences]         = useState<PresenceResponse[]>([])
  const [etudiantsList, setEtudiantsList] = useState<EtudiantDTO[]>([])
  const [countdown, setCountdown]         = useState('')
  const [expired, setExpired]             = useState(false)
  const [cloturing, setCloturing]         = useState(false)
  const [showManuel, setShowManuel]       = useState(false)
  const [searchEtu, setSearchEtu]         = useState('')
  const [msg, setMsg]                     = useState<{ text: string; type: 'success' | 'error' } | null>(null)
  // Sur mobile : onglet actif ('qr' ou 'presences')
  const [mobileTab, setMobileTab]         = useState<'qr' | 'presences'>('qr')

  const showMsg = (text: string, type: 'success' | 'error' = 'success') => {
    setMsg({ text, type })
    setTimeout(() => setMsg(null), 3000)
  }

  const fetchPresences = useCallback(async () => {
    if (!seanceId) return
    try {
      const data = await getPresencesParSeance(Number(seanceId))
      setPresences(data)
    } catch { console.error('Erreur fetch presences') }
  }, [seanceId])

  useEffect(() => {
    if (!seanceId) return
    if (seance?.qrCodeBase64) return
    getSeanceById(Number(seanceId))
      .then(setSeance)
      .catch(console.error)
  }, [seanceId])

  useEffect(() => {
    fetchPresences()
    const interval = setInterval(fetchPresences, 5000)
    return () => clearInterval(interval)
  }, [fetchPresences])

  useEffect(() => {
    if (!seanceId) return
    getEtudiantsDuCours(Number(seanceId)).then(setEtudiantsList).catch(console.error)
  }, [seanceId])

  useEffect(() => {
    if (!seance?.expirationToken) return
    const interval = setInterval(() => {
      const diff = new Date(seance.expirationToken).getTime() - Date.now()
      if (diff <= 0) {
        setCountdown('00:00'); setExpired(true); clearInterval(interval)
      } else {
        const min = Math.floor(diff / 60000)
        const sec = Math.floor((diff % 60000) / 1000)
        setCountdown(`${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`)
      }
    }, 1000)
    return () => clearInterval(interval)
  }, [seance])

  const handleCloturer = async () => {
    if (!seanceId) return
    setCloturing(true)
    try {
      await cloturerSeance(Number(seanceId))
      navigate('/dashboard')
    } catch {
      showMsg('Erreur lors de la clôture', 'error')
      setCloturing(false)
    }
  }

  const handlePresenceManuelle = async (etudiantId: number) => {
    if (!seanceId) return
    try {
      await presenceManuelle(Number(seanceId), etudiantId)
      showMsg('Présence enregistrée')
      fetchPresences()
    } catch {
      showMsg('Erreur présence manuelle', 'error')
    }
  }

  const etudiantsAbsents = etudiantsList.filter(
    e => !presences.find(p => p.etudiantId === e.id)
  )
  const etudiantsFiltres = etudiantsAbsents.filter(e =>
    e.nom.toLowerCase().includes(searchEtu.toLowerCase()) ||
    e.email.toLowerCase().includes(searchEtu.toLowerCase())
  )

  return (
    <div style={{
      minHeight: '100vh', backgroundColor: C.bg,
      fontFamily: 'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    }}>

      {/* ── Topbar ───────────────────────────────────────────────────────── */}
      <nav style={{
        backgroundColor: C.navy, position: 'sticky', top: 0, zIndex: 10,
        borderBottom: `0.5px solid ${C.navyLight}`,
      }}>
        <div style={{
          maxWidth: 1200, margin: '0 auto',
          padding: isMobile ? '0 12px' : '0 28px',
          height: isMobile ? 48 : 52,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          gap: 8,
        }}>
          {/* Gauche : retour + titre */}
          <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 8 : 16, minWidth: 0, flex: 1 }}>
            <button
              onClick={() => navigate('/dashboard')}
              style={{
                display: 'flex', alignItems: 'center', gap: 4,
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'rgba(255,255,255,0.55)',
                fontSize: 13, fontFamily: 'inherit', flexShrink: 0,
                // Tap target mobile
                minHeight: 36, padding: '0 4px',
              }}
            >
              <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              {!isMobile && 'Retour'}
            </button>

            {!isMobile && (
              <div style={{ width: 1, height: 18, backgroundColor: 'rgba(255,255,255,0.12)', flexShrink: 0 }} />
            )}

            <div style={{ minWidth: 0 }}>
              <div style={{
                color: '#fff',
                fontSize: isMobile ? 12 : 13,
                fontWeight: 500,
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>
                {seance?.coursNom ?? 'Séance en cours'}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 2 }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#22c55e', flexShrink: 0 }} />
                <span style={{ fontSize: 11, color: '#86c4a2' }}>En direct</span>
              </div>
            </div>
          </div>

          {/* Droite : bouton terminer */}
          <button
            onClick={handleCloturer}
            disabled={cloturing}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: isMobile ? '6px 10px' : '7px 16px',
              borderRadius: 8,
              fontSize: isMobile ? 11 : 12,
              fontWeight: 500,
              backgroundColor: C.redBg, color: C.red,
              border: `0.5px solid #f5c0c0`,
              cursor: cloturing ? 'not-allowed' : 'pointer',
              fontFamily: 'inherit', opacity: cloturing ? 0.7 : 1,
              flexShrink: 0,
              whiteSpace: 'nowrap' as const,
            }}
          >
            {cloturing
              ? <div style={{ width: 10, height: 10, borderRadius: '50%', border: `1.5px solid ${C.red}44`, borderTopColor: C.red, animation: 'spin 0.6s linear infinite' }} />
              : <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
                </svg>
            }
            {cloturing ? 'Clôture…' : isMobile ? 'Terminer' : 'Terminer la séance'}
          </button>
        </div>
      </nav>

      <div style={{
        maxWidth: 1200, margin: '0 auto',
        padding: isMobile ? '14px 12px' : '20px 28px',
        boxSizing: 'border-box',
      }}>

        {/* ── Toast ────────────────────────────────────────────────────────── */}
        {msg && (
          <div style={{
            marginBottom: 16, padding: '9px 14px', borderRadius: 8,
            fontSize: 13, display: 'flex', alignItems: 'center', gap: 8,
            backgroundColor: msg.type === 'success' ? C.greenBg : C.redBg,
            border: `0.5px solid ${msg.type === 'success' ? '#b0d9c4' : '#f5c0c0'}`,
            color: msg.type === 'success' ? C.green : C.red,
          }}>
            <div style={{
              width: 6, height: 6, borderRadius: '50%',
              backgroundColor: msg.type === 'success' ? '#2e8b57' : '#dc2626',
              flexShrink: 0,
            }} />
            {msg.text}
          </div>
        )}

        {/* ── Metric cards ─────────────────────────────────────────────────── */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: isMobile ? 8 : 14,
          marginBottom: isMobile ? 14 : 20,
        }}>
          {/* Présents */}
          <div style={{
            backgroundColor: C.surface, borderRadius: 10,
            border: `0.5px solid ${C.border}`,
            padding: isMobile ? '12px 10px' : '16px 20px',
            textAlign: 'center',
          }}>
            <div style={{
              fontSize: isMobile ? 22 : 28,
              fontWeight: 600, color: C.navy, letterSpacing: '-0.5px',
            }}>
              {presences.length}
            </div>
            <div style={{ fontSize: isMobile ? 10 : 12, color: C.textMuted, marginTop: 4 }}>
              Présents
            </div>
          </div>

          {/* Countdown */}
          <div style={{
            backgroundColor: expired ? C.redBg : C.navy,
            borderRadius: 10,
            border: `0.5px solid ${expired ? '#f5c0c0' : C.navyLight}`,
            padding: isMobile ? '12px 10px' : '16px 20px',
            textAlign: 'center',
          }}>
            <div style={{
              fontSize: isMobile ? 22 : 28,
              fontWeight: 600, letterSpacing: '-0.5px',
              color: expired ? C.red : '#fff',
              fontVariantNumeric: 'tabular-nums',
            }}>
              {countdown || '--:--'}
            </div>
            <div style={{
              fontSize: isMobile ? 10 : 12,
              color: expired ? C.red : 'rgba(255,255,255,0.55)',
              marginTop: 4,
            }}>
              {expired ? 'QR expiré' : 'Temps restant'}
            </div>
          </div>

          {/* Absents */}
          <div style={{
            backgroundColor: C.surface, borderRadius: 10,
            border: `0.5px solid ${C.border}`,
            padding: isMobile ? '12px 10px' : '16px 20px',
            textAlign: 'center',
          }}>
            <div style={{
              fontSize: isMobile ? 22 : 28,
              fontWeight: 600,
              color: etudiantsAbsents.length > 0 ? C.red : C.navy,
              letterSpacing: '-0.5px',
            }}>
              {etudiantsAbsents.length}
            </div>
            <div style={{ fontSize: isMobile ? 10 : 12, color: C.textMuted, marginTop: 4 }}>
              Absents
            </div>
          </div>
        </div>

        {/* ── Onglets mobile ───────────────────────────────────────────────── */}
        {isMobile && (
          <div style={{
            display: 'flex', gap: 0,
            backgroundColor: C.surface,
            borderRadius: 10, border: `0.5px solid ${C.border}`,
            overflow: 'hidden', marginBottom: 14,
          }}>
            {(['qr', 'presences'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setMobileTab(tab)}
                style={{
                  flex: 1, padding: '10px 8px',
                  border: 'none',
                  borderBottom: mobileTab === tab ? `2px solid ${C.navy}` : '2px solid transparent',
                  backgroundColor: mobileTab === tab ? C.accentLight : C.surface,
                  color: mobileTab === tab ? C.navy : C.textMuted,
                  fontSize: 12, fontWeight: mobileTab === tab ? 600 : 400,
                  cursor: 'pointer', fontFamily: 'inherit',
                  transition: 'all 0.1s',
                }}
              >
                {tab === 'qr' ? '🔲 QR Code' : `👥 Présents (${presences.length})`}
              </button>
            ))}
          </div>
        )}

        {/* ── Grille 2 colonnes (desktop/tablette) ou tabs (mobile) ─────────── */}
        <div style={{
          display: isMobile ? 'block' : 'grid',
          gridTemplateColumns: isTablet ? '1fr 1fr' : '1fr 1fr',
          gap: 16,
          marginBottom: 16,
        }}>

          {/* ── QR Code ──────────────────────────────────────────────────── */}
          {(!isMobile || mobileTab === 'qr') && (
            <div style={{
              backgroundColor: C.surface, borderRadius: 10,
              border: `0.5px solid ${expired ? '#f5c0c0' : C.border}`,
              overflow: 'hidden',
            }}>
              {/* Header */}
              <div style={{
                padding: isMobile ? '10px 14px' : '10px 18px',
                backgroundColor: expired ? '#fff5f5' : C.headerBg,
                borderBottom: `0.5px solid ${expired ? '#f5c0c0' : C.border}`,
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}>
                <span style={{
                  fontSize: 10, fontWeight: 600, color: C.textMuted,
                  textTransform: 'uppercase', letterSpacing: '0.05em',
                }}>
                  QR Code
                </span>
                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: 5,
                  fontSize: 11, fontWeight: 500, padding: '2px 8px', borderRadius: 5,
                  backgroundColor: expired ? C.redBg : C.greenBg,
                  color: expired ? C.red : C.green,
                  border: `0.5px solid ${expired ? '#f5c0c0' : '#b0d9c4'}`,
                }}>
                  <div style={{
                    width: 5, height: 5, borderRadius: '50%',
                    backgroundColor: expired ? C.red : '#22c55e',
                  }} />
                  {expired ? 'Expiré' : 'Actif'}
                </span>
              </div>

              {/* Body QR */}
              <div style={{
                padding: isMobile ? '20px 16px' : '24px',
                textAlign: 'center',
              }}>
                {seance?.qrCodeBase64 ? (
                  <>
                    <div style={{
                      display: 'inline-block', padding: 12, borderRadius: 10,
                      border: `0.5px solid ${expired ? C.borderLight : C.border}`,
                      opacity: expired ? 0.35 : 1,
                      filter: expired ? 'grayscale(1)' : 'none',
                      backgroundColor: C.surface,
                    }}>
                      <img
                        src={`data:image/png;base64,${seance.qrCodeBase64}`}
                        alt="QR Code"
                        style={{
                          // Sur mobile : s'adapter à la largeur disponible
                          width: isMobile ? Math.min(200, window.innerWidth - 100) : 200,
                          height: isMobile ? Math.min(200, window.innerWidth - 100) : 200,
                          display: 'block', borderRadius: 6,
                        }}
                      />
                    </div>
                    {!expired && (
                      <div style={{ fontSize: 12, color: C.textHint, marginTop: 12 }}>
                        Les étudiants scannent ce code pour pointer
                      </div>
                    )}
                    {expired && (
                      <div style={{
                        marginTop: 14, padding: '9px 14px', borderRadius: 8,
                        backgroundColor: C.redBg, border: `0.5px solid #f5c0c0`,
                      }}>
                        <div style={{ fontSize: 12, fontWeight: 500, color: C.red }}>
                          QR Code expiré
                        </div>
                        <div style={{ fontSize: 11, color: C.red, opacity: 0.7, marginTop: 2 }}>
                          Plus aucun scan possible
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div style={{
                    height: 200, backgroundColor: C.headerBg, borderRadius: 8,
                    border: `0.5px dashed ${C.border}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <span style={{ fontSize: 13, color: C.textHint }}>
                      QR code non disponible
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── Liste présences ───────────────────────────────────────────── */}
          {(!isMobile || mobileTab === 'presences') && (
            <div style={{
              backgroundColor: C.surface, borderRadius: 10,
              border: `0.5px solid ${C.border}`,
              overflow: 'hidden', display: 'flex', flexDirection: 'column',
            }}>
              {/* Header */}
              <div style={{
                padding: isMobile ? '10px 14px' : '10px 18px',
                backgroundColor: C.headerBg,
                borderBottom: `0.5px solid ${C.border}`,
                display: 'flex', alignItems: 'center',
                justifyContent: 'space-between', flexShrink: 0,
                flexWrap: 'wrap' as const,
                gap: 8,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{
                    fontSize: 10, fontWeight: 600, color: C.textMuted,
                    textTransform: 'uppercase', letterSpacing: '0.05em',
                  }}>
                    Présents
                  </span>
                  <span style={{
                    fontSize: 11, fontWeight: 500, padding: '1px 7px',
                    borderRadius: 4, backgroundColor: C.accentLight, color: C.navy,
                  }}>
                    {presences.length}
                  </span>
                </div>
                <button
                  onClick={() => { setShowManuel(v => !v); setSearchEtu('') }}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 5,
                    padding: '4px 10px', borderRadius: 6,
                    fontSize: 11, fontWeight: 500,
                    backgroundColor: showManuel ? C.navy : C.surface,
                    color: showManuel ? '#fff' : C.textPrimary,
                    border: `0.5px solid ${showManuel ? C.navy : C.border}`,
                    cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.1s',
                  }}
                >
                  <svg width="10" height="10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                  </svg>
                  {isMobile ? 'Manuel' : 'Saisie manuelle'}
                </button>
              </div>

              {/* Panneau saisie manuelle */}
              {showManuel && (
                <div style={{ borderBottom: `0.5px solid ${C.border}`, flexShrink: 0 }}>
                  <div style={{
                    padding: isMobile ? '10px 12px' : '10px 16px',
                    backgroundColor: C.headerBg,
                    borderBottom: `0.5px solid ${C.borderLight}`,
                  }}>
                    <div style={{
                      fontSize: 10, fontWeight: 600, color: C.textMuted,
                      textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8,
                    }}>
                      Étudiants absents — cliquez pour pointer
                    </div>
                    <div style={{ position: 'relative' }}>
                      <svg
                        style={{
                          position: 'absolute', left: 9, top: '50%',
                          transform: 'translateY(-50%)', pointerEvents: 'none',
                        }}
                        width="12" height="12" fill="none" stroke={C.textHint} viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      <input
                        type="text" placeholder="Rechercher…"
                        value={searchEtu}
                        onChange={e => setSearchEtu(e.target.value)}
                        autoFocus
                        style={{
                          width: '100%', boxSizing: 'border-box',
                          paddingLeft: 28, paddingRight: 10,
                          paddingTop: 6, paddingBottom: 6,
                          border: `0.5px solid ${C.border}`, borderRadius: 7,
                          fontSize: 12, color: C.textPrimary,
                          outline: 'none', backgroundColor: C.surface,
                          fontFamily: 'inherit',
                        }}
                      />
                    </div>
                  </div>
                  <div style={{ maxHeight: 180, overflowY: 'auto' }}>
                    {etudiantsFiltres.length === 0 ? (
                      <div style={{
                        padding: '20px 16px', textAlign: 'center',
                        fontSize: 12, color: C.textHint,
                      }}>
                        {searchEtu ? 'Aucun résultat' : 'Tous les étudiants sont présents'}
                      </div>
                    ) : etudiantsFiltres.map(e => (
                      <AbsentRow
                        key={e.id}
                        etudiant={e}
                        onPointer={() => handlePresenceManuelle(e.id)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Liste présents */}
              <div style={{
                flex: 1, overflowY: 'auto',
                maxHeight: showManuel
                  ? (isMobile ? 200 : 180)
                  : (isMobile ? 300 : 320),
              }}>
                {presences.length === 0 ? (
                  <div style={{
                    display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center',
                    padding: '40px 20px', textAlign: 'center',
                  }}>
                    <div style={{
                      width: 44, height: 44, borderRadius: 10,
                      backgroundColor: C.headerBg,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      marginBottom: 12,
                    }}>
                      <svg width="20" height="20" fill="none" stroke={C.textHint} viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                    </div>
                    <div style={{ fontSize: 13, color: C.textMuted, fontWeight: 500 }}>
                      En attente des scans
                    </div>
                    <div style={{ fontSize: 11, color: C.textHint, marginTop: 4 }}>
                      Les présences apparaissent ici en temps réel
                    </div>
                  </div>
                ) : (
                  presences.map((p, idx) => (
                    <PresenceRow
                      key={p.id}
                      presence={p}
                      index={idx}
                      isLast={idx === presences.length - 1}
                    />
                  ))
                )}
              </div>

              {/* Footer live */}
              <div style={{
                padding: isMobile ? '8px 14px' : '8px 18px',
                borderTop: `0.5px solid ${C.borderLight}`,
                display: 'flex', alignItems: 'center',
                justifyContent: 'space-between', flexShrink: 0,
              }}>
                <span style={{ fontSize: 11, color: C.textHint }}>
                  {isMobile ? 'Màj toutes les 5s' : 'Actualisation toutes les 5s'}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#22c55e' }} />
                  <span style={{ fontSize: 11, color: C.green, fontWeight: 500 }}>Live</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── Rapport IA ───────────────────────────────────────────────────── */}
        {seance?.rapportIa && (
          <div style={{
            backgroundColor: C.surface, borderRadius: 10,
            border: `0.5px solid ${C.border}`, overflow: 'hidden',
          }}>
            <div style={{
              padding: isMobile ? '10px 14px' : '10px 18px',
              backgroundColor: C.headerBg,
              borderBottom: `0.5px solid ${C.border}`,
              display: 'flex', alignItems: 'center', gap: 10,
            }}>
              <div style={{
                width: 26, height: 26, borderRadius: 6, backgroundColor: C.navy,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
              }}>
                <svg width="13" height="13" fill="none" stroke="#fff" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                  />
                </svg>
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: C.navy }}>
                  Rapport de séance
                </div>
                <div style={{ fontSize: 10, color: C.textHint }}>
                  Généré par intelligence artificielle
                </div>
              </div>
            </div>
            <div style={{
              padding: isMobile ? '14px 14px' : '16px 20px',
              fontSize: 13, color: C.textMuted, lineHeight: 1.7,
            }}>
              {seance.rapportIa}
            </div>
          </div>
        )}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}