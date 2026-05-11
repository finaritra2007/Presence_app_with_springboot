import { useState, useEffect } from 'react'
import { getMesCours, getEtudiants, ajouterEtudiant, retirerEtudiant } from '../api/cours'
import type { Cours } from '../types/cours'
import type { EtudiantDTO } from '../api/cours'
import Sidebar from '../components/Sidebar'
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



// ─── Style helpers ────────────────────────────────────────────────────────────
const card: React.CSSProperties = {
  backgroundColor: C.surface,
  borderRadius: 10,
  border: `0.5px solid ${C.border}`,
  overflow: 'hidden',
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '9px 12px',
  border: `1px solid ${C.border}`,
  borderRadius: 8,
  fontSize: 13,
  color: C.textPrimary,
  outline: 'none',
  backgroundColor: C.surfaceHov,
  boxSizing: 'border-box',
  fontFamily: 'inherit',
}

const btnPrimary: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '9px 18px',
  borderRadius: 8,
  backgroundColor: C.navy,
  color: '#fff',
  border: 'none',
  cursor: 'pointer',
  fontSize: 13,
  fontWeight: 500,
  fontFamily: 'inherit',
  whiteSpace: 'nowrap' as const,
}

// ─── EtudiantRow ─────────────────────────────────────────────────────────────
function EtudiantRow({ etudiant, isLast, onRetirer, isMobile }: {
  etudiant: EtudiantDTO
  isLast: boolean
  onRetirer: () => void
  isMobile: boolean
}) {
  const [hov, setHov] = useState(false)

  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: isMobile ? '11px 14px' : '11px 20px',
        borderBottom: isLast ? 'none' : `0.5px solid ${C.borderLight}`,
        backgroundColor: hov ? C.surfaceHov : C.surface,
        transition: 'background-color 0.1s',
        gap: 8,
      }}
    >
      {/* Avatar + infos */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, flex: 1 }}>
        <div style={{
          width: 34, height: 34, borderRadius: 8, flexShrink: 0,
          backgroundColor: C.navy,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <span style={{ color: '#fff', fontSize: 12, fontWeight: 500 }}>
            {etudiant.nom.charAt(0).toUpperCase()}
          </span>
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{
            fontSize: 13, fontWeight: 500, color: C.textPrimary,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {etudiant.nom}
          </div>
          <div style={{
            fontSize: 11, color: C.textMuted, marginTop: 1,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {etudiant.email}
          </div>
        </div>
      </div>

      {/* Bouton retirer — toujours visible sur mobile */}
      <button
        onClick={onRetirer}
        style={{
          background: 'none', border: 'none', cursor: 'pointer',
          color: hov || isMobile ? C.red : C.textHint,
          backgroundColor: hov || isMobile ? C.redBg : 'transparent',
          padding: '5px 8px', borderRadius: 6,
          display: 'flex', alignItems: 'center', gap: 5,
          // Sur mobile toujours visible, sur desktop apparaît au hover
          opacity: hov || isMobile ? 1 : 0,
          transition: 'opacity 0.15s, color 0.15s',
          fontSize: 12,
          fontFamily: 'inherit',
          flexShrink: 0,
        }}
      >
        <svg width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M13 7a4 4 0 11-8 0 4 4 0 018 0zM9 14a6 6 0 00-6 6v1h12v-1a6 6 0 00-6-6zM21 12h-6"
          />
        </svg>
        {/* Texte masqué sur très petit écran */}
        {!isMobile && 'Retirer'}
      </button>
    </div>
  )
}

// ─── CoursItem ────────────────────────────────────────────────────────────────
function CoursItem({ cours, selected, onClick }: {
  cours: Cours
  selected: boolean
  onClick: () => void
}) {
  const [hov, setHov] = useState(false)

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
        cursor: 'pointer',
        fontFamily: 'inherit',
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
          fontSize: 13,
          fontWeight: selected ? 500 : 400,
          color: selected ? C.navy : C.textPrimary,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>
          {cours.nom}
        </div>
        <div style={{ fontSize: 11, color: C.textMuted, marginTop: 2 }}>
          Seuil {cours.seuilAbsence}%
        </div>
      </div>
      {selected && (
        <svg width="14" height="14" fill="none" stroke={C.navy} viewBox="0 0 24 24">
          <path
            strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M9 5l7 7-7 7"
          />
        </svg>
      )}
    </button>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function EtudiantsPage() {
  const [cours, setCours]             = useState<Cours[]>([])
  const [selectedCours, setSelectedCours] = useState<Cours | null>(null)
  const [etudiants, setEtudiants]     = useState<EtudiantDTO[]>([])
  const [email, setEmail]             = useState('')
  const [search, setSearch]           = useState('')
  const [msg, setMsg]                 = useState<{ text: string; type: 'success' | 'error' } | null>(null)
  const [loadingAjout, setLoadingAjout] = useState(false)

  // Sur mobile : on affiche soit la liste des cours, soit le détail
  const [mobileView, setMobileView] = useState<'cours' | 'etudiants'>('cours')

  const { isMobile, isTablet } = useBreakpoint()

  useEffect(() => {
    getMesCours().then(setCours).catch(console.error)
  }, [])

  useEffect(() => {
    if (selectedCours) {
      getEtudiants(selectedCours.id).then(setEtudiants).catch(console.error)
    }
  }, [selectedCours])

  const showMsg = (text: string, type: 'success' | 'error' = 'success') => {
    setMsg({ text, type })
    setTimeout(() => setMsg(null), 3000)
  }

  const handleAjouter = async () => {
    if (!selectedCours || !email.trim()) return
    setLoadingAjout(true)
    try {
      await ajouterEtudiant(selectedCours.id, email)
      const list = await getEtudiants(selectedCours.id)
      setEtudiants(list)
      setEmail('')
      showMsg('Étudiant ajouté')
    } catch {
      showMsg('Étudiant introuvable ou déjà inscrit', 'error')
    } finally {
      setLoadingAjout(false)
    }
  }

  const handleRetirer = async (etudiantId: number) => {
    if (!selectedCours) return
    try {
      await retirerEtudiant(selectedCours.id, etudiantId)
      setEtudiants(etudiants.filter(e => e.id !== etudiantId))
      showMsg('Étudiant retiré')
    } catch {
      showMsg('Erreur lors du retrait', 'error')
    }
  }

  const handleSelectCours = (c: Cours) => {
    setSelectedCours(c)
    setSearch('')
    // Sur mobile : passer à la vue étudiants
    if (isMobile) setMobileView('etudiants')
  }

  const handleBackToList = () => {
    setMobileView('cours')
    setSelectedCours(null)
  }

  const filtered = etudiants.filter(e =>
    e.nom.toLowerCase().includes(search.toLowerCase()) ||
    e.email.toLowerCase().includes(search.toLowerCase())
  )

  // Marges selon écran
  const mainMarginLeft = isMobile ? 0 : isTablet ? 72 : 240
  const mainPadding    = isMobile ? '16px 12px' : isTablet ? '20px 18px' : '24px 28px'

  // Layout : 2 colonnes sur desktop/tablette, 1 colonne sur mobile
  const gridLayout = isMobile
    ? '1fr'
    : isTablet
    ? '220px 1fr'
    : '260px 1fr'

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
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 24,
          gap: 10,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {/* Bouton retour sur mobile quand on est dans la vue étudiants */}
            {isMobile && mobileView === 'etudiants' && (
              <button
                onClick={handleBackToList}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: 6,
                  color: C.navy, fontSize: 13, fontWeight: 500,
                  fontFamily: 'inherit', padding: '4px 0',
                }}
              >
                <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
                Cours
              </button>
            )}
            <div>
              <div style={{ fontSize: 12, color: C.textMuted, marginBottom: 4 }}>
                Gestion
              </div>
              <h1 style={{
                fontSize: isMobile ? 17 : 20,
                fontWeight: 600, color: C.navy, margin: 0,
              }}>
                {isMobile && mobileView === 'etudiants' && selectedCours
                  ? selectedCours.nom
                  : 'Étudiants'
                }
              </h1>
            </div>
          </div>
        </div>

        {/* ── Layout ───────────────────────────────────────────────────────── */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: gridLayout,
          gap: 16,
          alignItems: 'start',
        }}>

          {/* ── Colonne gauche : liste des cours ─────────────────────────── */}
          {/* Sur mobile : affichée seulement si mobileView === 'cours' */}
          {(!isMobile || mobileView === 'cours') && (
            <div style={card}>
              {/* Header */}
              <div style={{
                padding: '12px 16px',
                backgroundColor: C.headerBg,
                borderBottom: `0.5px solid ${C.border}`,
              }}>
                <div style={{
                  fontSize: 10, fontWeight: 600, color: C.textMuted,
                  textTransform: 'uppercase', letterSpacing: '0.05em',
                }}>
                  Cours
                </div>
              </div>

              {cours.length === 0 ? (
                <div style={{
                  padding: '32px 16px', textAlign: 'center',
                  fontSize: 13, color: C.textHint,
                }}>
                  Aucun cours
                </div>
              ) : (
                <div>
                  {cours.map(c => (
                    <CoursItem
                      key={c.id}
                      cours={c}
                      selected={selectedCours?.id === c.id}
                      onClick={() => handleSelectCours(c)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── Colonne droite : étudiants ───────────────────────────────── */}
          {/* Sur mobile : affichée seulement si mobileView === 'etudiants' */}
          {(!isMobile || mobileView === 'etudiants') && (
            <>
              {!selectedCours ? (
                <div style={{
                  ...card,
                  display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center',
                  padding: '56px 24px', textAlign: 'center',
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
                        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                  </div>
                  <div style={{
                    fontSize: 14, fontWeight: 500,
                    color: C.textPrimary, marginBottom: 6,
                  }}>
                    Sélectionnez un cours
                  </div>
                  <div style={{ fontSize: 12, color: C.textHint }}>
                    Choisissez un cours à gauche pour gérer ses étudiants
                  </div>
                </div>
              ) : (
                <div style={card}>

                  {/* Header cours sélectionné */}
                  <div style={{
                    padding: isMobile ? '12px 14px' : '14px 20px',
                    backgroundColor: C.headerBg,
                    borderBottom: `0.5px solid ${C.border}`,
                    display: 'flex', alignItems: 'center',
                    justifyContent: 'space-between', gap: 10,
                    flexWrap: 'wrap',
                  }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{
                        fontSize: 14, fontWeight: 600, color: C.navy,
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                      }}>
                        {selectedCours.nom}
                      </div>
                      <div style={{ fontSize: 11, color: C.textMuted, marginTop: 2 }}>
                        {etudiants.length} étudiant{etudiants.length > 1 ? 's' : ''} inscrit{etudiants.length > 1 ? 's' : ''}
                      </div>
                    </div>
                    <div style={{
                      display: 'inline-flex', alignItems: 'center',
                      padding: '3px 10px', borderRadius: 10,
                      fontSize: 11, fontWeight: 500,
                      backgroundColor: C.accentLight, color: C.navy,
                      flexShrink: 0,
                    }}>
                      Seuil {selectedCours.seuilAbsence}%
                    </div>
                  </div>

                  {/* Zone ajout étudiant */}
                  <div style={{
                    padding: isMobile ? '12px 14px' : '14px 20px',
                    borderBottom: `0.5px solid ${C.borderLight}`,
                  }}>
                    <div style={{
                      fontSize: 10, fontWeight: 600, color: C.textMuted,
                      textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8,
                    }}>
                      Ajouter un étudiant
                    </div>
                    <div style={{
                      display: 'flex',
                      // Sur mobile : colonne
                      flexDirection: isMobile ? 'column' : 'row',
                      gap: 8,
                    }}>
                      <input
                        type="email"
                        placeholder="Email de l'étudiant"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleAjouter()}
                        disabled={loadingAjout}
                        style={{
                          ...inputStyle,
                          flex: isMobile ? 'unset' : 1,
                          width: isMobile ? '100%' : 'auto',
                          opacity: loadingAjout ? 0.6 : 1,
                        }}
                        onFocus={e => { e.target.style.borderColor = C.accent }}
                        onBlur={e => { e.target.style.borderColor = C.border }}
                      />
                      <button
                        onClick={handleAjouter}
                        disabled={loadingAjout}
                        style={{
                          ...btnPrimary,
                          opacity: loadingAjout ? 0.6 : 1,
                          minWidth: isMobile ? 'unset' : 88,
                          width: isMobile ? '100%' : 'auto',
                        }}
                      >
                        {loadingAjout
                          ? <div style={{
                              width: 10, height: 10, borderRadius: '50%',
                              border: '1.5px solid rgba(255,255,255,0.35)',
                              borderTopColor: '#fff',
                              animation: 'spin 0.6s linear infinite',
                            }} />
                          : 'Ajouter'
                        }
                      </button>
                    </div>
                  </div>

                  {/* Barre de recherche */}
                  <div style={{
                    padding: isMobile ? '10px 14px' : '10px 20px',
                    borderBottom: `0.5px solid ${C.borderLight}`,
                  }}>
                    <div style={{ position: 'relative' }}>
                      <svg
                        style={{
                          position: 'absolute', left: 10,
                          top: '50%', transform: 'translateY(-50%)',
                          pointerEvents: 'none',
                        }}
                        width="13" height="13" fill="none"
                        stroke={C.textHint} viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        />
                      </svg>
                      <input
                        type="text"
                        placeholder="Rechercher un étudiant..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        style={{ ...inputStyle, paddingLeft: 30 }}
                      />
                    </div>
                  </div>

                  {/* En-tête liste — masqué sur mobile */}
                  {!isMobile && (
                    <div style={{
                      display: 'grid', gridTemplateColumns: '1fr auto',
                      padding: '8px 20px',
                      backgroundColor: C.headerBg,
                      borderBottom: `0.5px solid ${C.border}`,
                    }}>
                      <span style={{
                        fontSize: 10, fontWeight: 600, color: C.textMuted,
                        textTransform: 'uppercase', letterSpacing: '0.05em',
                      }}>
                        Étudiant
                      </span>
                      <span style={{
                        fontSize: 10, fontWeight: 600, color: C.textMuted,
                        textTransform: 'uppercase', letterSpacing: '0.05em',
                      }}>
                        Action
                      </span>
                    </div>
                  )}

                  {/* Liste étudiants */}
                  <div style={{ maxHeight: isMobile ? 'none' : 420, overflowY: isMobile ? 'visible' : 'auto' }}>
                    {filtered.length === 0 ? (
                      <div style={{ padding: '36px 20px', textAlign: 'center' }}>
                        <div style={{
                          width: 44, height: 44, borderRadius: 10,
                          backgroundColor: C.accentLight,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          margin: '0 auto 12px',
                        }}>
                          <svg width="19" height="19" fill="none" stroke={C.navy} viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                            />
                          </svg>
                        </div>
                        <div style={{ fontSize: 13, color: C.textMuted, fontWeight: 500 }}>
                          {search
                            ? `Aucun résultat pour "${search}"`
                            : 'Aucun étudiant inscrit'
                          }
                        </div>
                        {!search && (
                          <div style={{ fontSize: 11, color: C.textHint, marginTop: 4 }}>
                            Ajoutez des étudiants via leur email ci-dessus
                          </div>
                        )}
                      </div>
                    ) : (
                      filtered.map((e, idx) => (
                        <EtudiantRow
                          key={e.id}
                          etudiant={e}
                          isLast={idx === filtered.length - 1}
                          onRetirer={() => handleRetirer(e.id)}
                          isMobile={isMobile}
                        />
                      ))
                    )}
                  </div>

                  {/* Footer */}
                  {filtered.length > 0 && (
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
                        {filtered.length} étudiant{filtered.length > 1 ? 's' : ''} affiché{filtered.length > 1 ? 's' : ''}
                      </span>
                      {!isMobile && (
                        <span style={{ fontSize: 11, color: C.textHint }}>
                          Survolez pour retirer
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}