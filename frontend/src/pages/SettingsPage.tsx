import { useState } from 'react'
import Sidebar from '../components/Sidebar'
import { useAuth } from '../context/AuthContext'
import * as authApi from '../api/auth'
import { useBreakpoint } from '../hooks/useBreakpoint'

// ─── Design tokens (même palette que EtudiantsPage) ───────────────────────────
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
  greenBorder: '#b0d9c4',
  red:         '#8b2020',
  redBg:       '#fde8e8',
  redBorder:   '#f5c0c0',
} as const

type Section = 'profil' | 'password'

// ─── Validation helpers ───────────────────────────────────────────────────────
function validateNom(nom: string): string | null {
  if (nom.trim().length < 3) return 'Le nom doit contenir au moins 3 caractères.'
  if (/\d/.test(nom)) return 'Le nom ne doit pas contenir de chiffres.'
  if (/[^a-zA-ZÀ-ÿ\s\-']/.test(nom)) return 'Le nom ne doit pas contenir de caractères spéciaux.'
  return null
}

function validateEmail(email: string): string | null {
  if (!email.trim()) return "L'email est requis."
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "L'email n'est pas valide."
  return null
}

// ─── Style helpers ────────────────────────────────────────────────────────────
const card: React.CSSProperties = {
  backgroundColor: C.surface,
  borderRadius: 10,
  border: `0.5px solid ${C.border}`,
  overflow: 'hidden',
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '9px 12px',
  border: `1px solid ${C.border}`,
  borderRadius: 8,
  fontSize: 13,
  color: C.textPrimary,
  outline: 'none',
  backgroundColor: C.surfaceHov,
  fontFamily: 'inherit',
  transition: 'all 0.2s',
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 10,
  fontWeight: 600,
  color: C.textMuted,
  marginBottom: 6,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
}

const btnPrimary: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  padding: '9px 18px',
  borderRadius: 8,
  backgroundColor: C.navy,
  color: '#fff',
  border: 'none',
  cursor: 'pointer',
  fontSize: 13,
  fontWeight: 500,
  fontFamily: 'inherit',
  whiteSpace: 'nowrap',
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function SettingsPage() {
  const { user, login: updateAuth } = useAuth()
  const { isMobile, isTablet } = useBreakpoint()

  const [section, setSection] = useState<Section>('profil')

  // ── État profil ───────────────────────────────────────────────────────────
  const [nom, setNom]     = useState(user?.nom || '')
  const [email, setEmail] = useState(user?.email || '')
  const [nomError, setNomError]       = useState<string | null>(null)
  const [emailError, setEmailError]   = useState<string | null>(null)
  const [profilLoading, setProfilLoading] = useState(false)
  const [profilMsg, setProfilMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null)

  // ── État mot de passe ─────────────────────────────────────────────────────
  const [ancienMdp, setAncienMdp]     = useState('')
  const [nouveauMdp, setNouveauMdp]   = useState('')
  const [confirmMdp, setConfirmMdp]   = useState('')
  const [showAncien, setShowAncien]   = useState(false)
  const [showNouveau, setShowNouveau] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [mdpLoading, setMdpLoading]   = useState(false)
  const [mdpMsg, setMdpMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null)

  const showMsg = (
    setter: React.Dispatch<React.SetStateAction<{ text: string; type: 'success' | 'error' } | null>>,
    text: string,
    type: 'success' | 'error' = 'success',
  ) => {
    setter({ text, type })
    setTimeout(() => setter(null), 3500)
  }

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleNomChange = (v: string) => {
    setNom(v)
    setNomError(validateNom(v))
  }

  const handleEmailChange = (v: string) => {
    setEmail(v)
    setEmailError(validateEmail(v))
  }

  const handleUpdateProfil = async (e: React.FormEvent) => {
    e.preventDefault()
    const nErr = validateNom(nom)
    const eErr = validateEmail(email)
    setNomError(nErr)
    setEmailError(eErr)
    if (nErr || eErr) return

    setProfilLoading(true)
    try {
      const data = await authApi.updateProfil({ nom, email })
      updateAuth(data)
      showMsg(setProfilMsg, 'Profil mis à jour avec succès !')
    } catch (err: any) {
      showMsg(setProfilMsg, err?.response?.data?.message || 'Erreur lors de la mise à jour', 'error')
    } finally {
      setProfilLoading(false)
    }
  }

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault()

    if (nouveauMdp !== confirmMdp) {
      showMsg(setMdpMsg, 'Les mots de passe ne correspondent pas.', 'error')
      return
    }
    if (nouveauMdp.length < 6) {
      showMsg(setMdpMsg, 'Le nouveau mot de passe doit contenir au moins 6 caractères.', 'error')
      return
    }

    setMdpLoading(true)
    try {
      await authApi.updatePassword({ ancienMdp, nouveauMdp })
      showMsg(setMdpMsg, 'Mot de passe mis à jour avec succès !')
      setAncienMdp('')
      setNouveauMdp('')
      setConfirmMdp('')
    } catch (err: any) {
      showMsg(setMdpMsg, err?.response?.data?.message || 'Erreur lors de la mise à jour', 'error')
    } finally {
      setMdpLoading(false)
    }
  }

  // ── Layout ────────────────────────────────────────────────────────────────
  const mainMarginLeft = isMobile ? 0 : isTablet ? 72 : 240
  const mainPadding    = isMobile ? '16px 12px' : isTablet ? '20px 18px' : '24px 28px'
  const role = user?.role ?? 'ETUDIANT'

  const menuItems: { key: Section; label: string; icon: React.ReactNode }[] = [
    {
      key: 'profil',
      label: 'Mon profil',
      icon: (
        <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      ),
    },
    {
      key: 'password',
      label: 'Mot de passe',
      icon: (
        <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      ),
    },
  ]

  return (
    <div style={{
      backgroundColor: C.bg,
      minHeight: '100vh',
      fontFamily: 'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    }}>
      <Sidebar role={role as any} />

      <main style={{
        marginLeft: mainMarginLeft,
        minHeight: '100vh',
        padding: mainPadding,
        boxSizing: 'border-box',
        width: isMobile ? '100%' : `calc(100% - ${mainMarginLeft}px)`,
      }}>

        {/* ── Page header ──────────────────────────────────────────────────── */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 12, color: C.textMuted, marginBottom: 4 }}>
            Gestion
          </div>
          <h1 style={{
            fontSize: isMobile ? 17 : 20,
            fontWeight: 600, color: C.navy, margin: 0,
          }}>
            Paramètres
          </h1>
        </div>

        {/* ── Layout ───────────────────────────────────────────────────────── */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : isTablet ? '200px 1fr' : '220px 1fr',
          gap: 16,
          alignItems: 'start',
        }}>

          {/* ── Menu latéral ──────────────────────────────────────────────── */}
          <div style={{
            ...card,
            display: isMobile ? 'flex' : 'block',
          }}>
            {/* Header — masqué sur mobile */}
            {!isMobile && (
              <div style={{
                padding: '12px 16px',
                backgroundColor: C.headerBg,
                borderBottom: `0.5px solid ${C.border}`,
              }}>
                <div style={{
                  fontSize: 10, fontWeight: 600, color: C.textMuted,
                  textTransform: 'uppercase', letterSpacing: '0.05em',
                }}>
                  Sections
                </div>
              </div>
            )}

            {menuItems.map((s, idx) => {
              const selected = section === s.key
              return (
                <MenuButton
                  key={s.key}
                  label={s.label}
                  icon={s.icon}
                  selected={selected}
                  isMobile={isMobile}
                  isLast={idx === menuItems.length - 1}
                  onClick={() => setSection(s.key)}
                />
              )
            })}
          </div>

          {/* ── Contenu ───────────────────────────────────────────────────── */}
          <div style={card}>

            {/* ── Section Profil ── */}
            {section === 'profil' && (
              <div>
                {/* Header section */}
                <div style={{
                  padding: isMobile ? '12px 14px' : '14px 20px',
                  backgroundColor: C.headerBg,
                  borderBottom: `0.5px solid ${C.border}`,
                  display: 'flex', alignItems: 'center', gap: 12,
                }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: 8, flexShrink: 0,
                    backgroundColor: C.navy,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <span style={{ color: '#fff', fontSize: 16, fontWeight: 600 }}>
                      {user?.nom?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{
                      fontSize: 14, fontWeight: 600, color: C.navy,
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}>
                      {user?.nom}
                    </div>
                    <div style={{ fontSize: 11, color: C.textMuted, marginTop: 2 }}>
                      {user?.email}
                    </div>
                  </div>
                </div>

                {/* Formulaire */}
                <form onSubmit={handleUpdateProfil} style={{
                  padding: isMobile ? '14px 14px' : '18px 20px',
                }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

                    {/* Toast */}
                    {profilMsg && <Toast msg={profilMsg} />}

                    {/* Nom */}
                    <div>
                      <label style={labelStyle}>Nom complet</label>
                      <input
                        type="text"
                        value={nom}
                        onChange={e => handleNomChange(e.target.value)}
                        required
                        style={{
                          ...inputStyle,
                          borderColor: nomError ? C.red : C.border,
                        }}
                        onFocus={e => {
                          if (!nomError) e.target.style.borderColor = C.accent
                        }}
                        onBlur={e => {
                          e.target.style.borderColor = nomError ? C.red : C.border
                        }}
                      />
                      {nomError && (
                        <p style={{ fontSize: 11, color: C.red, margin: '4px 0 0 0', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <svg width="12" height="12" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd"
                              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                              clipRule="evenodd" />
                          </svg>
                          {nomError}
                        </p>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <label style={labelStyle}>Adresse email</label>
                      <input
                        type="email"
                        value={email}
                        onChange={e => handleEmailChange(e.target.value)}
                        required
                        style={{
                          ...inputStyle,
                          borderColor: emailError ? C.red : C.border,
                        }}
                        onFocus={e => {
                          if (!emailError) e.target.style.borderColor = C.accent
                        }}
                        onBlur={e => {
                          e.target.style.borderColor = emailError ? C.red : C.border
                        }}
                      />
                      {emailError && (
                        <p style={{ fontSize: 11, color: C.red, margin: '4px 0 0 0', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <svg width="12" height="12" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd"
                              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                              clipRule="evenodd" />
                          </svg>
                          {emailError}
                        </p>
                      )}
                    </div>

                    {/* Rôle (lecture seule) */}
                    <div>
                      <label style={labelStyle}>Rôle</label>
                      <div style={{
                        display: 'inline-flex', alignItems: 'center',
                        padding: '3px 10px', borderRadius: 10,
                        fontSize: 11, fontWeight: 500,
                        backgroundColor: C.accentLight, color: C.navy,
                      }}>
                        {user?.role}
                      </div>
                    </div>

                    {/* Bouton */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 4 }}>
                      <button
                        type="submit"
                        disabled={profilLoading || !!nomError || !!emailError}
                        style={{
                          ...btnPrimary,
                          opacity: (profilLoading || !!nomError || !!emailError) ? 0.6 : 1,
                          cursor: (profilLoading || !!nomError || !!emailError) ? 'not-allowed' : 'pointer',
                        }}
                      >
                        {profilLoading && <Spinner />}
                        {profilLoading ? 'Enregistrement…' : 'Enregistrer'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            )}

            {/* ── Section Mot de passe ── */}
            {section === 'password' && (
              <div>
                {/* Header section */}
                <div style={{
                  padding: isMobile ? '12px 14px' : '14px 20px',
                  backgroundColor: C.headerBg,
                  borderBottom: `0.5px solid ${C.border}`,
                }}>
                  <div style={{
                    fontSize: 14, fontWeight: 600, color: C.navy,
                  }}>
                    Changer le mot de passe
                  </div>
                  <div style={{ fontSize: 11, color: C.textMuted, marginTop: 2 }}>
                    Choisissez un mot de passe fort d'au moins 6 caractères
                  </div>
                </div>

                {/* Formulaire */}
                <form onSubmit={handleUpdatePassword} style={{
                  padding: isMobile ? '14px 14px' : '18px 20px',
                }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

                    {/* Toast */}
                    {mdpMsg && <Toast msg={mdpMsg} />}

                    {/* Ancien mdp */}
                    <div>
                      <label style={labelStyle}>Mot de passe actuel</label>
                      <div style={{ position: 'relative' }}>
                        <input
                          type={showAncien ? 'text' : 'password'}
                          value={ancienMdp}
                          onChange={e => setAncienMdp(e.target.value)}
                          required
                          placeholder="••••••••"
                          style={{ ...inputStyle, paddingRight: 40 }}
                          onFocus={e => { e.target.style.borderColor = C.accent }}
                          onBlur={e => { e.target.style.borderColor = C.border }}
                        />
                        <button type="button" onClick={() => setShowAncien(!showAncien)} style={{
                          position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                          background: 'none', border: 'none', cursor: 'pointer', color: C.textHint, padding: 4,
                        }}>
                          <EyeIcon show={showAncien} />
                        </button>
                      </div>
                    </div>

                    {/* Nouveau mdp */}
                    <div>
                      <label style={labelStyle}>Nouveau mot de passe</label>
                      <div style={{ position: 'relative' }}>
                        <input
                          type={showNouveau ? 'text' : 'password'}
                          value={nouveauMdp}
                          onChange={e => setNouveauMdp(e.target.value)}
                          required
                          placeholder="••••••••"
                          style={{ ...inputStyle, paddingRight: 40 }}
                          onFocus={e => { e.target.style.borderColor = C.accent }}
                          onBlur={e => { e.target.style.borderColor = C.border }}
                        />
                        <button type="button" onClick={() => setShowNouveau(!showNouveau)} style={{
                          position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                          background: 'none', border: 'none', cursor: 'pointer', color: C.textHint, padding: 4,
                        }}>
                          <EyeIcon show={showNouveau} />
                        </button>
                      </div>
                      {nouveauMdp.length > 0 && <PasswordStrength password={nouveauMdp} />}
                    </div>

                    {/* Confirmation */}
                    <div>
                      <label style={labelStyle}>Confirmer le mot de passe</label>
                      <div style={{ position: 'relative' }}>
                        <input
                          type={showConfirm ? 'text' : 'password'}
                          value={confirmMdp}
                          onChange={e => setConfirmMdp(e.target.value)}
                          required
                          placeholder="••••••••"
                          style={{
                            ...inputStyle,
                            paddingRight: 40,
                            borderColor: confirmMdp && confirmMdp !== nouveauMdp ? C.red : C.border,
                          }}
                          onFocus={e => { e.target.style.borderColor = C.accent }}
                          onBlur={e => {
                            e.target.style.borderColor = confirmMdp && confirmMdp !== nouveauMdp ? C.red : C.border
                          }}
                        />
                        <button type="button" onClick={() => setShowConfirm(!showConfirm)} style={{
                          position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                          background: 'none', border: 'none', cursor: 'pointer', color: C.textHint, padding: 4,
                        }}>
                          <EyeIcon show={showConfirm} />
                        </button>
                      </div>
                      {confirmMdp && confirmMdp !== nouveauMdp && (
                        <p style={{ fontSize: 11, color: C.red, margin: '4px 0 0 0', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <svg width="12" height="12" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd"
                              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                              clipRule="evenodd" />
                          </svg>
                          Les mots de passe ne correspondent pas
                        </p>
                      )}
                    </div>

                    {/* Bouton */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 4 }}>
                      <button
                        type="submit"
                        disabled={mdpLoading}
                        style={{
                          ...btnPrimary,
                          opacity: mdpLoading ? 0.6 : 1,
                          cursor: mdpLoading ? 'not-allowed' : 'pointer',
                        }}
                      >
                        {mdpLoading && <Spinner />}
                        {mdpLoading ? 'Mise à jour…' : 'Mettre à jour'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </main>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}

// ─── MenuButton (style CoursItem) ─────────────────────────────────────────────
function MenuButton({ label, icon, selected, isMobile, isLast, onClick }: {
  label: string
  icon: React.ReactNode
  selected: boolean
  isMobile: boolean
  isLast: boolean
  onClick: () => void
}) {
  const [hov, setHov] = useState(false)

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        width: isMobile ? '50%' : '100%',
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '11px 16px', textAlign: 'left',
        background: selected ? C.accentLight : hov ? C.surfaceHov : 'transparent',
        border: 'none',
        borderLeft: !isMobile ? (selected ? `3px solid ${C.navy}` : '3px solid transparent') : 'none',
        borderBottom: !isMobile && !isLast ? `0.5px solid ${C.borderLight}` : 'none',
        borderRight: isMobile && !isLast ? `0.5px solid ${C.borderLight}` : 'none',
        cursor: 'pointer',
        fontFamily: 'inherit',
        transition: 'background-color 0.1s',
        justifyContent: isMobile ? 'center' : 'flex-start',
      }}
    >
      <div style={{
        width: 30, height: 30, borderRadius: 7, flexShrink: 0,
        backgroundColor: selected ? C.navy : C.headerBg,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'background-color 0.1s',
        color: selected ? '#fff' : C.textMuted,
      }}>
        {icon}
      </div>
      <span style={{
        fontSize: 13,
        fontWeight: selected ? 500 : 400,
        color: selected ? C.navy : C.textPrimary,
      }}>
        {label}
      </span>
    </button>
  )
}

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ msg }: { msg: { text: string; type: 'success' | 'error' } }) {
  return (
    <div style={{
      padding: '9px 14px', borderRadius: 8,
      fontSize: 13, display: 'flex', alignItems: 'center', gap: 8,
      backgroundColor: msg.type === 'success' ? C.greenBg : C.redBg,
      border: `0.5px solid ${msg.type === 'success' ? C.greenBorder : C.redBorder}`,
      color: msg.type === 'success' ? C.green : C.red,
    }}>
      <div style={{
        width: 6, height: 6, borderRadius: '50%', flexShrink: 0,
        backgroundColor: msg.type === 'success' ? '#2e8b57' : '#dc2626',
      }} />
      {msg.text}
    </div>
  )
}

// ─── Spinner ──────────────────────────────────────────────────────────────────
function Spinner() {
  return (
    <div style={{
      width: 10, height: 10, borderRadius: '50%',
      border: '1.5px solid rgba(255,255,255,0.35)',
      borderTopColor: '#fff',
      animation: 'spin 0.6s linear infinite',
    }} />
  )
}

// ─── Icône œil ────────────────────────────────────────────────────────────────
function EyeIcon({ show }: { show: boolean }) {
  return show ? (
    <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
    </svg>
  ) : (
    <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  )
}

// ─── Indicateur force mot de passe ────────────────────────────────────────────
function PasswordStrength({ password }: { password: string }) {
  const checks = [
    password.length >= 6,
    password.length >= 10,
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ]
  const score = checks.filter(Boolean).length
  const levels = [
    { label: 'Très faible', color: '#c53030' },
    { label: 'Faible',      color: '#dd6b20' },
    { label: 'Moyen',       color: '#d69e2e' },
    { label: 'Fort',        color: '#38a169' },
    { label: 'Très fort',   color: C.green },
  ]
  const level = levels[Math.min(score - 1, 4)] || levels[0]

  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ display: 'flex', gap: 3, marginBottom: 4 }}>
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} style={{
            flex: 1, height: 3, borderRadius: 2,
            backgroundColor: i <= score ? level.color : C.borderLight,
            transition: 'background 0.2s',
          }} />
        ))}
      </div>
      <p style={{ fontSize: 10, color: level.color, margin: 0, fontWeight: 500 }}>
        {level.label}
      </p>
    </div>
  )
}