import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import * as authApi from '../api/auth'
import { useBreakpoint } from '../hooks/useBreakpoint'

// ─── Design tokens ────────────────────────────────────────────────────────────
const C = {
  navy:        '#0f2a4a',
  navyLight:   '#1a3d61',
  navyMid:     '#2a5480',
  accent:      '#4a9fd4',
  accentLight: '#e0eaf7',
  bg:          '#e8eaf0',
  surface:     '#ffffff',
  border:      '#d0d5de',
  borderLight: '#edf0f5',
  headerBg:    '#f2f4f8',
  textPrimary: '#1e2d3d',
  textMuted:   '#6b7a8d',
  textHint:    '#9aa5b4',
  green:       '#1a5c38',
  greenBg:     '#e0f2ea',
  greenBorder: '#a8d5bb',
  red:         '#8b2020',
  redBg:       '#fde8e8',
  orange:      '#92400e',
  orangeBg:    '#fef3c7',
  orangeBorder:'#fcd34d',
  sidebarText: 'rgba(255,255,255,0.55)',
  sidebarBorder: 'rgba(255,255,255,0.08)',
} as const

const features = [
  'QR Code unique par séance',
  'Alertes automatiques aux étudiants',
  'Rapports générés par IA',
  '100% gratuit, aucune limite',
]

// ─── Écran d'attente (affiché après inscription PROF) ─────────────────────────
function WaitingScreen({ nom, email }: { nom: string; email: string }) {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: C.bg,
      padding: '24px 20px',
      fontFamily: 'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    }}>
      <div style={{
        width: '100%',
        maxWidth: 460,
        backgroundColor: C.surface,
        borderRadius: 16,
        border: `1px solid ${C.border}`,
        overflow: 'hidden',
        boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
      }}>

        {/* Bande supérieure colorée */}
        <div style={{
          height: 6,
          background: `linear-gradient(90deg, ${C.accent}, ${C.navyMid})`,
        }} />

        <div style={{ padding: '40px 36px 36px' }}>

          {/* Icône horloge */}
          <div style={{
            width: 56, height: 56,
            borderRadius: '50%',
            backgroundColor: C.orangeBg,
            border: `1.5px solid ${C.orangeBorder}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: 20,
          }}>
            <svg width="26" height="26" fill="none" stroke={C.orange} viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" strokeWidth={1.8} />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M12 6v6l4 2" />
            </svg>
          </div>

          {/* Titre */}
          <h2 style={{
            fontSize: 20, fontWeight: 600,
            color: C.navy, margin: '0 0 8px 0',
            letterSpacing: '-0.2px',
          }}>
            Demande envoyée !
          </h2>

          <p style={{
            fontSize: 14, color: C.textMuted,
            margin: '0 0 24px 0', lineHeight: 1.6,
          }}>
            Bonjour <strong style={{ color: C.textPrimary }}>{nom}</strong>, votre demande
            de compte professeur a bien été enregistrée.
          </p>

          {/* Bloc info email */}
          <div style={{
            padding: '14px 16px',
            borderRadius: 10,
            backgroundColor: C.accentLight,
            border: `1px solid ${C.accent}44`,
            marginBottom: 24,
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
          }}>
            <svg width="16" height="16" fill="none" stroke={C.accent}
              viewBox="0 0 24 24" style={{ flexShrink: 0, marginTop: 1 }}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7
                   a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <p style={{ fontSize: 13, color: C.navyMid, margin: 0, lineHeight: 1.5 }}>
              Un email de confirmation vous sera envoyé à{' '}
              <strong>{email}</strong> dès que l'administrateur
              aura validé votre compte.
            </p>
          </div>

          {/* Étapes */}
          <div style={{
            display: 'flex', flexDirection: 'column', gap: 10,
            marginBottom: 28,
          }}>
            {[
              { done: true,  label: 'Compte créé avec succès' },
              { done: false, label: 'Validation par l\'administrateur' },
              { done: false, label: 'Email de confirmation reçu' },
              { done: false, label: 'Connexion disponible' },
            ].map((step, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{
                  width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
                  backgroundColor: step.done ? C.greenBg : C.headerBg,
                  border: `1.5px solid ${step.done ? C.greenBorder : C.border}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {step.done
                    ? <svg width="11" height="11" fill="none" stroke={C.green} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round"
                          strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                    : <div style={{
                        width: 6, height: 6, borderRadius: '50%',
                        backgroundColor: C.border,
                      }} />
                  }
                </div>
                <span style={{
                  fontSize: 13,
                  color: step.done ? C.green : C.textMuted,
                  fontWeight: step.done ? 500 : 400,
                }}>
                  {step.label}
                </span>
              </div>
            ))}
          </div>

          {/* Bouton retour login */}
          <Link
            to="/login"
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: '100%', padding: '10px', borderRadius: 8, boxSizing: 'border-box',
              fontSize: 13, fontWeight: 500, textDecoration: 'none',
              backgroundColor: C.navy, color: '#fff',
              gap: 8,
            }}
          >
            Retour à la connexion
          </Link>

          <p style={{
            fontSize: 12, color: C.textHint,
            textAlign: 'center', marginTop: 16, marginBottom: 0,
          }}>
            © 2026 PresenceApp. Tous droits réservés.
          </p>
        </div>
      </div>
    </div>
  )
}

// ─── Page principale ──────────────────────────────────────────────────────────
export default function RegisterPage() {
  const [nom, setNom]           = useState('')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole]         = useState<'PROF' | 'ETUDIANT'>('ETUDIANT')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)

  // État d'attente après inscription PROF
  const [waiting, setWaiting]   = useState(false)
  const [waitingNom, setWaitingNom]     = useState('')
  const [waitingEmail, setWaitingEmail] = useState('')

  const { login }               = useAuth()
  const navigate                = useNavigate()
  const { isMobile, isTablet }  = useBreakpoint()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await authApi.register({ nom, email, password, role })

      // Si PROF → pas de token, afficher l'écran d'attente
      if (role === 'PROF' || !data.token) {
        setWaitingNom(nom)
        setWaitingEmail(email)
        setWaiting(true)
        return
      }

      // ETUDIANT → connexion directe
      login(data)
      navigate('/dashboard')
    } catch {
      setError("Erreur lors de l'inscription. Email déjà utilisé ?")
    } finally {
      setLoading(false)
    }
  }

  // ── Afficher l'écran d'attente si PROF vient de s'inscrire ────────────────
  if (waiting) {
    return <WaitingScreen nom={waitingNom} email={waitingEmail} />
  }

  const inputBase: React.CSSProperties = {
    width: '100%', boxSizing: 'border-box',
    padding: '9px 12px',
    border: `1px solid ${C.border}`,
    borderRadius: 8,
    fontSize: 13, color: C.textPrimary,
    backgroundColor: C.headerBg,
    outline: 'none', fontFamily: 'inherit',
  }

  const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: 10, fontWeight: 600,
    color: C.textMuted, textTransform: 'uppercase',
    letterSpacing: '0.05em', marginBottom: 6,
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: isMobile ? 'column' : 'row',
      fontFamily: 'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      backgroundColor: C.bg,
    }}>

      {/* ── Panel gauche / haut (navy) ──────────────────────────────────── */}
      <div style={{
        width: isMobile ? '100%' : isTablet ? '40%' : '44%',
        flexShrink: 0,
        backgroundColor: C.navy,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: isMobile ? 'flex-start' : 'space-between',
        padding: isMobile ? '24px 20px' : isTablet ? '36px 32px' : '40px 48px',
        minHeight: isMobile ? 'auto' : '100vh',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 8,
            backgroundColor: C.navyLight,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: `0.5px solid ${C.sidebarBorder}`,
            flexShrink: 0,
          }}>
            <svg width="16" height="16" fill="none" stroke="#fff" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7
                   a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
          </div>
          <span style={{ color: '#fff', fontSize: 15, fontWeight: 500, letterSpacing: '-0.2px' }}>
            PresenceApp
          </span>
        </div>

        {/* Texte + features — masqués sur mobile */}
        {!isMobile && (
          <div style={{ marginTop: isTablet ? 32 : 0 }}>
            <h1 style={{
              color: '#fff',
              fontSize: isTablet ? 22 : 28,
              fontWeight: 600, lineHeight: 1.35,
              margin: '0 0 14px 0', letterSpacing: '-0.3px',
            }}>
              Rejoignez des milliers<br />d'enseignants qui font<br />confiance à PresenceApp.
            </h1>
            <p style={{ fontSize: 13, color: C.sidebarText, margin: '0 0 32px 0', lineHeight: 1.6 }}>
              Inscription gratuite, aucune carte bancaire requise.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {features.map(f => (
                <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
                    backgroundColor: C.navyLight,
                    border: `0.5px solid ${C.accent}44`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <svg width="10" height="10" fill="none" stroke={C.accent} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                        d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span style={{ fontSize: 13, color: C.sidebarText }}>{f}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {isMobile && (
          <p style={{ fontSize: 13, color: C.sidebarText, margin: '10px 0 0 0', lineHeight: 1.5 }}>
            Inscription gratuite, aucune carte requise.
          </p>
        )}

        {!isMobile && (
          <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.2)', margin: 0 }}>
            © 2026 PresenceApp. Tous droits réservés.
          </p>
        )}
      </div>

      {/* ── Panel droit / bas (formulaire) ──────────────────────────────── */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: isMobile ? 'flex-start' : 'center',
        justifyContent: 'center',
        padding: isMobile ? '24px 20px 32px' : isTablet ? '32px 24px' : '40px 32px',
        backgroundColor: C.bg,
        overflowY: isMobile ? 'auto' : 'visible',
      }}>
        <div style={{ width: '100%', maxWidth: isMobile ? '100%' : 400 }}>

          <div style={{ marginBottom: 24 }}>
            <h2 style={{
              fontSize: isMobile ? 18 : 20,
              fontWeight: 600, color: C.navy, margin: '0 0 6px 0',
            }}>
              Créer un compte
            </h2>
            <p style={{ fontSize: 13, color: C.textMuted, margin: 0 }}>
              Rejoignez PresenceApp gratuitement
            </p>
          </div>

          {/* Bannière info si PROF sélectionné */}
          {role === 'PROF' && (
            <div style={{
              marginBottom: 16, padding: '10px 14px', borderRadius: 8,
              fontSize: 13, display: 'flex', alignItems: 'flex-start', gap: 8,
              backgroundColor: C.orangeBg,
              border: `0.5px solid ${C.orangeBorder}`,
              color: C.orange,
            }}>
              <svg width="15" height="15" fill="none" stroke="currentColor"
                viewBox="0 0 24 24" style={{ flexShrink: 0, marginTop: 1 }}>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 9v2m0 4h.01M10.29 3.86L1.82
                     18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71
                     3.86a2 2 0 00-3.42 0z" />
              </svg>
              <span>
                Les comptes professeurs nécessitent une <strong>validation par l'administrateur</strong> avant activation.
              </span>
            </div>
          )}

          {/* Erreur */}
          {error && (
            <div style={{
              marginBottom: 16, padding: '9px 14px', borderRadius: 8,
              fontSize: 13, display: 'flex', alignItems: 'center', gap: 8,
              backgroundColor: C.redBg, border: `0.5px solid #f5c0c0`, color: C.red,
            }}>
              <div style={{
                width: 6, height: 6, borderRadius: '50%',
                backgroundColor: '#dc2626', flexShrink: 0,
              }} />
              {error}
            </div>
          )}

          {/* Formulaire */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Nom */}
            <div>
              <label style={labelStyle}>Nom complet</label>
              <input
                type="text" value={nom}
                onChange={e => setNom(e.target.value)}
                placeholder="Jean Dupont" required
                style={inputBase}
                onFocus={e => { e.target.style.borderColor = C.accent; e.target.style.boxShadow = `0 0 0 3px ${C.accentLight}` }}
                onBlur={e =>  { e.target.style.borderColor = C.border;  e.target.style.boxShadow = 'none' }}
              />
            </div>

            {/* Email */}
            <div>
              <label style={labelStyle}>Adresse email</label>
              <input
                type="email" value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="vous@example.com" required
                style={inputBase}
                onFocus={e => { e.target.style.borderColor = C.accent; e.target.style.boxShadow = `0 0 0 3px ${C.accentLight}` }}
                onBlur={e =>  { e.target.style.borderColor = C.border;  e.target.style.boxShadow = 'none' }}
              />
            </div>

            {/* Mot de passe */}
            <div>
              <label style={labelStyle}>Mot de passe</label>
              <input
                type="password" value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••" required
                style={inputBase}
                onFocus={e => { e.target.style.borderColor = C.accent; e.target.style.boxShadow = `0 0 0 3px ${C.accentLight}` }}
                onBlur={e =>  { e.target.style.borderColor = C.border;  e.target.style.boxShadow = 'none' }}
              />
            </div>

            {/* Rôle */}
            <div>
              <label style={labelStyle}>Je suis</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {(['ETUDIANT', 'PROF'] as const).map(r => (
                  <button
                    key={r} type="button" onClick={() => setRole(r)}
                    style={{
                      padding: '10px 12px', borderRadius: 8, fontSize: 13,
                      fontWeight: role === r ? 500 : 400,
                      fontFamily: 'inherit', cursor: 'pointer', transition: 'all 0.12s',
                      border: `1px solid ${role === r ? C.navy : C.border}`,
                      backgroundColor: role === r ? C.navy : C.surface,
                      color: role === r ? '#fff' : C.textMuted,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    }}
                  >
                    <svg width="14" height="14" fill="none" stroke="currentColor"
                      viewBox="0 0 24 24" style={{ opacity: role === r ? 1 : 0.5 }}>
                      {r === 'ETUDIANT'
                        ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083
                               12.083 0 01.665 6.479A11.952 11.952 0 0012
                               20.055a11.952 11.952 0 00-6.824-2.998 12.078
                               12.078 0 01.665-6.479L12 14z" />
                        : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      }
                    </svg>
                    {r === 'ETUDIANT' ? 'Étudiant' : 'Professeur'}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit" disabled={loading}
              style={{
                width: '100%', padding: '10px', borderRadius: 8, marginTop: 4,
                fontSize: 13, fontWeight: 500, fontFamily: 'inherit',
                backgroundColor: C.navy, color: '#fff',
                border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                opacity: loading ? 0.7 : 1, minHeight: 42,
              }}
            >
              {loading && (
                <div style={{
                  width: 12, height: 12, borderRadius: '50%',
                  border: '1.5px solid rgba(255,255,255,0.35)',
                  borderTopColor: '#fff', animation: 'spin 0.6s linear infinite',
                }} />
              )}
              {loading
                ? 'Inscription…'
                : role === 'PROF'
                  ? 'Envoyer la demande'
                  : 'Créer mon compte'
              }
            </button>
          </form>

          {/* Lien login */}
          <div style={{
            marginTop: 24, paddingTop: 20,
            borderTop: `0.5px solid ${C.border}`,
            textAlign: 'center',
          }}>
            <p style={{ fontSize: 13, color: C.textMuted, margin: 0 }}>
              Déjà un compte ?{' '}
              <Link
                to="/login"
                style={{ color: C.navy, fontWeight: 500, textDecoration: 'none' }}
                onMouseEnter={e => (e.currentTarget.style.textDecoration = 'underline')}
                onMouseLeave={e => (e.currentTarget.style.textDecoration = 'none')}
              >
                Se connecter
              </Link>
            </p>
          </div>

          {isMobile && (
            <p style={{ fontSize: 11, color: C.textHint, textAlign: 'center', marginTop: 24 }}>
              © 2026 PresenceApp. Tous droits réservés.
            </p>
          )}
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}