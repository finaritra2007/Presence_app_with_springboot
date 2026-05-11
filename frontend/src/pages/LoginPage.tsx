import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import * as authApi from '../api/auth'

export default function LoginPage() {
  const [email, setEmail]             = useState('')
  const [password, setPassword]       = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError]             = useState('')
  const [errorType, setErrorType]     = useState<'default' | 'waiting' | 'rejected'>('default')
  const [loading, setLoading]         = useState(false)
  const [mounted, setMounted]         = useState(false)
  const [focusedField, setFocusedField] = useState<string | null>(null)
  const { login }                     = useAuth()
  const navigate                      = useNavigate()

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 100)
    return () => clearTimeout(timer)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setErrorType('default')
    setLoading(true)
    try {
      const data = await authApi.login({ email, password })
      login(data)
      navigate('/dashboard')
    } catch (err: any) {
      const msg: string = err?.response?.data?.message || ''
      if (msg.includes('en attente')) {
        setErrorType('waiting')
        setError(msg)
      } else if (msg.includes('refusée') || msg.includes('refus')) {
        setErrorType('rejected')
        setError(msg)
      } else {
        setErrorType('default')
        setError('Email ou mot de passe incorrect')
      }
    } finally {
      setLoading(false)
    }
  }

  const errorStyles = {
    default:  { bg: '#fef2f2', border: '#fecaca', color: '#dc2626', iconBg: 'rgba(220,38,38,0.1)'  },
    waiting:  { bg: '#fef3c7', border: '#fcd34d', color: '#92400e', iconBg: 'rgba(146,64,14,0.1)'  },
    rejected: { bg: '#fef2f2', border: '#fecaca', color: '#dc2626', iconBg: 'rgba(220,38,38,0.1)'  },
  }
  const es = errorStyles[errorType]

  const ErrorIcon = () => {
    if (errorType === 'waiting') return (
      <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
        <circle cx="12" cy="12" r="10" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2" />
      </svg>
    )
    return (
      <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
      </svg>
    )
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: '"Inter", ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      backgroundImage: 'linear-gradient(135deg, #0f0a2e 0%, #1e1b4b 40%, #312e81 100%)',
      padding: '24px',
      boxSizing: 'border-box',
    }}>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');

        @keyframes floatUp {
          0%   { transform: translateY(0) rotate(0deg); opacity: 0.6; }
          100% { transform: translateY(-1200px) rotate(720deg); opacity: 0; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px) scale(1); }
          50%       { transform: translateY(-20px) scale(1.05); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 0.5; }
          50%       { transform: scale(1.1); opacity: 0.8; }
        }
        @keyframes gradientShift {
          0%   { background-position: 0% 50%; }
          50%  { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes spin   { to { transform: rotate(360deg); } }
        @keyframes slideInUp {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes ripple {
          0%   { transform: scale(0.8); opacity: 0.5; }
          100% { transform: scale(2.5); opacity: 0; }
        }
        @keyframes orbitSlow {
          from { transform: rotate(0deg) translateX(120px) rotate(0deg); }
          to   { transform: rotate(360deg) translateX(120px) rotate(-360deg); }
        }
        @keyframes orbitFast {
          from { transform: rotate(0deg) translateX(80px) rotate(0deg); }
          to   { transform: rotate(-360deg) translateX(80px) rotate(360deg); }
        }
        .particle {
          position: absolute;
          display: block;
          border-radius: 50%;
          bottom: -150px;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }
        input::placeholder { color: #94a3b8 !important; }
        input:focus::placeholder { color: #cbd5e1 !important; }

        @media (max-width: 768px) {
          .login-card { flex-direction: column !important; max-width: 440px !important; }
          .left-panel  { width: 100% !important; min-height: auto !important; padding: 28px 24px !important; border-radius: 20px 20px 0 0 !important; }
          .right-panel { width: 100% !important; padding: 28px 24px 32px !important; }
        }
      `}</style>

      {/* ── Grande card ──────────────────────────────────────────────────── */}
      <div className="login-card" style={{
        display: 'flex',
        flexDirection: 'row',
        width: '100%',
        maxWidth: 900,
        minHeight: 560,
        borderRadius: 28,
        overflow: 'hidden',
        boxShadow: '0 40px 100px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.06)',
        opacity: mounted ? 1 : 0,
        transform: mounted ? 'translateY(0) scale(1)' : 'translateY(24px) scale(0.98)',
        transition: 'all 0.7s cubic-bezier(0.34, 1.2, 0.64, 1)',
      }}>

        {/* ── Panel gauche ───────────────────────────────────────────────── */}
        <div className="left-panel" style={{
          width: '44%',
          flexShrink: 0,
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          backgroundImage: 'linear-gradient(135deg, #0f0a2e 0%, #1e1b4b 30%, #312e81 60%, #3730a3 100%)',
          backgroundSize: '200% 200%',
          animation: 'gradientShift 12s ease infinite',
          padding: '48px 40px',
          boxSizing: 'border-box',
        }}>

          {/* Mesh orbs */}
          <div style={{
            position: 'absolute', top: '-10%', left: '-10%',
            width: 300, height: 300,
            backgroundImage: 'radial-gradient(circle, rgba(99,102,241,0.3) 0%, transparent 70%)',
            borderRadius: '50%', filter: 'blur(50px)',
            animation: 'pulse 6s ease-in-out infinite',
          }} />
          <div style={{
            position: 'absolute', bottom: '-5%', right: '-5%',
            width: 250, height: 250,
            backgroundImage: 'radial-gradient(circle, rgba(139,92,246,0.25) 0%, transparent 70%)',
            borderRadius: '50%', filter: 'blur(40px)',
            animation: 'pulse 8s ease-in-out infinite 2s',
          }} />

          {/* Grid pattern */}
          <div style={{
            position: 'absolute', inset: 0, opacity: 0.04,
            backgroundImage: `linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px),
                              linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)`,
            backgroundSize: '50px 50px',
          }} />

          {/* Particules flottantes */}
          {[
            { left: '20%', size: 6,  delay: 0, dur: 20 },
            { left: '50%', size: 10, delay: 3, dur: 16 },
            { left: '75%', size: 4,  delay: 1, dur: 22 },
            { left: '35%', size: 8,  delay: 5, dur: 18 },
            { left: '60%', size: 5,  delay: 2, dur: 24 },
            { left: '15%', size: 7,  delay: 6, dur: 20 },
            { left: '85%', size: 3,  delay: 1, dur: 26 },
          ].map((p, i) => (
            <div key={i} className="particle" style={{
              width: p.size, height: p.size,
              backgroundColor: `rgba(255,255,255,${0.08 + i * 0.015})`,
              left: p.left,
              animationName: 'floatUp',
              animationDuration: `${p.dur}s`,
              animationDelay: `${p.delay}s`,
            }} />
          ))}

          {/* Orbiting elements */}
          <div style={{
            position: 'absolute', top: '50%', left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 200, height: 200,
          }}>
            <div style={{
              position: 'absolute', top: '50%', left: '50%',
              width: 10, height: 10,
              backgroundColor: 'rgba(167,139,250,0.5)', borderRadius: '50%',
              animation: 'orbitSlow 20s linear infinite',
              boxShadow: '0 0 20px rgba(167,139,250,0.3)',
            }} />
            <div style={{
              position: 'absolute', top: '50%', left: '50%',
              width: 7, height: 7,
              backgroundColor: 'rgba(129,140,248,0.6)', borderRadius: '50%',
              animation: 'orbitFast 14s linear infinite',
              boxShadow: '0 0 15px rgba(129,140,248,0.4)',
            }} />
          </div>

          {/* Contenu panel gauche */}
          <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', width: '100%' }}>

            {/* Logo animé */}
            <div style={{
              marginBottom: 32,
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'scale(1)' : 'scale(0.3)',
              transition: 'all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) 0.3s',
            }}>
              <div style={{
                width: 80, height: 80, margin: '0 auto', position: 'relative',
              }}>
                {[0, 1, 2].map(i => (
                  <div key={i} style={{
                    position: 'absolute', inset: -8,
                    borderRadius: '50%',
                    border: '1px solid rgba(167,139,250,0.2)',
                    animation: `ripple 3s ease-out ${i}s infinite`,
                  }} />
                ))}
                <div style={{
                  width: '100%', height: '100%',
                  backgroundImage: 'linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.3))',
                  backdropFilter: 'blur(10px)',
                  borderRadius: 22,
                  border: '1px solid rgba(255,255,255,0.15)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 20px 60px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)',
                }}>
                  <svg width="36" height="36" fill="none" stroke="white" viewBox="0 0 24 24" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round"
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7
                         a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Texte */}
            <div style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(30px)',
              transition: 'all 0.7s ease-out 0.5s',
            }}>
              <h1 style={{
                fontSize: 36, fontWeight: 800, color: '#ffffff',
                margin: '0 0 6px 0', lineHeight: 1.1, letterSpacing: '-0.02em',
              }}>
                Bienvenue
              </h1>
              <div style={{
                fontSize: 36, fontWeight: 800, margin: '0 0 16px 0',
                lineHeight: 1.1, letterSpacing: '-0.02em',
                backgroundImage: 'linear-gradient(135deg, #818cf8, #a78bfa, #c084fc)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}>
                sur PresenceApp
              </div>
              <p style={{
                fontSize: 14, color: 'rgba(196,181,253,0.7)',
                margin: 0, lineHeight: 1.7,
              }}>
                Gérez vos présences en toute simplicité.<br />
                Suivez, analysez et optimisez votre activité.
              </p>
            </div>
          </div>

          {/* Footer panel gauche */}
          <div style={{
            position: 'absolute', bottom: 20, left: 0, right: 0,
            textAlign: 'center',
            opacity: mounted ? 0.35 : 0,
            transition: 'opacity 1s ease-out 1.2s',
          }}>
            <p style={{ fontSize: 11, color: 'rgba(196,181,253,0.5)', margin: 0 }}>
              © 2026 PresenceApp · Tous droits réservés
            </p>
          </div>
        </div>

        {/* ── Panel droit (formulaire) ────────────────────────────────────── */}
        <div className="right-panel" style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '48px 44px',
          backgroundColor: '#ffffff',
          boxSizing: 'border-box',
          position: 'relative',
          overflowY: 'auto',
        }}>

          {/* Subtle dot pattern */}
          <div style={{
            position: 'absolute', inset: 0, opacity: 0.3,
            backgroundImage: 'radial-gradient(circle at 1px 1px, #e2e8f0 1px, transparent 0)',
            backgroundSize: '28px 28px',
          }} />

          <div style={{ width: '100%', maxWidth: 360, position: 'relative', zIndex: 1 }}>

            {/* Header */}
            <div style={{
              marginBottom: 32,
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(20px)',
              transition: 'all 0.6s ease-out 0.4s',
            }}>
              <h2 style={{
                fontSize: 26, fontWeight: 800, color: '#0f172a',
                margin: '0 0 6px 0', letterSpacing: '-0.02em',
              }}>
                Connexion
              </h2>
              <p style={{ fontSize: 14, color: '#94a3b8', margin: 0, lineHeight: 1.5 }}>
                Entrez vos identifiants pour accéder à votre espace
              </p>
            </div>

            {/* Message d'erreur */}
            {error && (
              <div style={{
                marginBottom: 20,
                padding: '13px 15px',
                borderRadius: 12,
                fontSize: 13,
                display: 'flex',
                alignItems: 'flex-start',
                gap: 10,
                backgroundColor: es.bg,
                border: `1px solid ${es.border}`,
                color: es.color,
                animation: 'slideInUp 0.3s ease-out',
              }}>
                <div style={{
                  width: 30, height: 30, borderRadius: 8,
                  backgroundColor: es.iconBg,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0, marginTop: 1,
                }}>
                  <ErrorIcon />
                </div>
                <div>
                  <span style={{ fontWeight: 600, display: 'block', marginBottom: 2 }}>
                    {errorType === 'waiting'  ? 'Compte en attente'   :
                     errorType === 'rejected' ? 'Accès refusé'        : 'Identifiants incorrects'}
                  </span>
                  <span style={{ fontSize: 12, opacity: 0.85, lineHeight: 1.4 }}>{error}</span>
                </div>
              </div>
            )}

            {/* Formulaire */}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

              {/* Email */}
              <div style={{
                opacity: mounted ? 1 : 0,
                transform: mounted ? 'translateY(0)' : 'translateY(20px)',
                transition: 'all 0.6s ease-out 0.5s',
              }}>
                <label style={{
                  display: 'block', fontSize: 12, fontWeight: 600,
                  color: '#374151', marginBottom: 7, letterSpacing: '0.01em',
                }}>
                  Adresse email
                </label>
                <div style={{ position: 'relative' }}>
                  <div style={{
                    position: 'absolute', left: 14, top: '50%',
                    transform: 'translateY(-50%)',
                    color: focusedField === 'email' ? '#4f46e5' : '#94a3b8',
                    transition: 'color 0.2s', pointerEvents: 'none',
                    display: 'flex',
                  }}>
                    <svg width="17" height="17" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
                      <path strokeLinecap="round" strokeLinejoin="round"
                        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <input
                    type="email" value={email}
                    onChange={e => setEmail(e.target.value)}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="nom@exemple.com"
                    required autoComplete="email"
                    style={{
                      width: '100%', padding: '13px 14px 13px 44px',
                      border: `2px solid ${focusedField === 'email' ? '#4f46e5' : '#e5e7eb'}`,
                      borderRadius: 11, fontSize: 14, color: '#1e1b4b', outline: 'none',
                      transition: 'all 0.2s',
                      backgroundColor: focusedField === 'email' ? '#ffffff' : '#f8fafc',
                      boxShadow: focusedField === 'email' ? '0 0 0 4px rgba(79,70,229,0.1)' : 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              </div>

              {/* Mot de passe */}
              <div style={{
                opacity: mounted ? 1 : 0,
                transform: mounted ? 'translateY(0)' : 'translateY(20px)',
                transition: 'all 0.6s ease-out 0.6s',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', letterSpacing: '0.01em' }}>
                    Mot de passe
                  </label>
                  <Link to="/forgot-password" style={{
                    fontSize: 12, fontWeight: 600, color: '#4f46e5', textDecoration: 'none',
                    transition: 'color 0.2s',
                  }}
                    onMouseEnter={e => e.currentTarget.style.color = '#3730a3'}
                    onMouseLeave={e => e.currentTarget.style.color = '#4f46e5'}
                  >
                    Mot de passe oublié ?
                  </Link>
                </div>
                <div style={{ position: 'relative' }}>
                  <div style={{
                    position: 'absolute', left: 14, top: '50%',
                    transform: 'translateY(-50%)',
                    color: focusedField === 'password' ? '#4f46e5' : '#94a3b8',
                    transition: 'color 0.2s', pointerEvents: 'none', display: 'flex',
                  }}>
                    <svg width="17" height="17" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
                      <path strokeLinecap="round" strokeLinejoin="round"
                        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'} value={password}
                    onChange={e => setPassword(e.target.value)}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="Entrez votre mot de passe"
                    required autoComplete="current-password"
                    style={{
                      width: '100%', padding: '13px 44px',
                      border: `2px solid ${focusedField === 'password' ? '#4f46e5' : '#e5e7eb'}`,
                      borderRadius: 11, fontSize: 14, color: '#1e1b4b', outline: 'none',
                      transition: 'all 0.2s',
                      backgroundColor: focusedField === 'password' ? '#ffffff' : '#f8fafc',
                      boxShadow: focusedField === 'password' ? '0 0 0 4px rgba(79,70,229,0.1)' : 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute', right: 12, top: '50%',
                      transform: 'translateY(-50%)',
                      backgroundColor: 'transparent', border: 'none', cursor: 'pointer',
                      color: '#94a3b8', padding: 4, display: 'flex', borderRadius: 6,
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.color = '#4f46e5'; e.currentTarget.style.backgroundColor = 'rgba(79,70,229,0.06)' }}
                    onMouseLeave={e => { e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.backgroundColor = 'transparent' }}
                  >
                    {showPassword
                      ? <svg width="17" height="17" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
                          <path strokeLinecap="round" strokeLinejoin="round"
                            d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                        </svg>
                      : <svg width="17" height="17" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round"
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                    }
                  </button>
                </div>
              </div>

              {/* Submit */}
              <div style={{
                opacity: mounted ? 1 : 0,
                transform: mounted ? 'translateY(0)' : 'translateY(20px)',
                transition: 'all 0.6s ease-out 0.7s',
                paddingTop: 4,
              }}>
                <button type="submit" disabled={loading}
                  style={{
                    width: '100%', padding: '14px 24px',
                    backgroundColor: loading ? '#6366f1' : undefined,
                    backgroundImage: loading
                      ? 'none'
                      : 'linear-gradient(135deg, #1e1b4b 0%, #3730a3 50%, #4f46e5 100%)',
                    backgroundSize: '200% auto',
                    color: '#ffffff', border: 'none', borderRadius: 11,
                    fontSize: 14, fontWeight: 700,
                    cursor: loading ? 'not-allowed' : 'pointer',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 8px 24px rgba(30,27,75,0.35)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                    opacity: loading ? 0.85 : 1,
                    letterSpacing: '0.01em',
                  }}
                  onMouseEnter={e => { if (!loading) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 14px 36px rgba(30,27,75,0.45)' } }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(30,27,75,0.35)' }}
                  onMouseDown={e => { if (!loading) e.currentTarget.style.transform = 'scale(0.98)' }}
                  onMouseUp={e => { if (!loading) e.currentTarget.style.transform = 'translateY(-2px) scale(1)' }}
                >
                  {loading ? (
                    <>
                      <div style={{
                        width: 16, height: 16, borderRadius: '50%',
                        border: '2.5px solid rgba(255,255,255,0.3)',
                        borderTopColor: '#ffffff',
                        animation: 'spin 0.7s linear infinite',
                      }} />
                      Connexion en cours...
                    </>
                  ) : (
                    <>
                      Se connecter
                      <svg width="17" height="17" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Divider */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 14, margin: '24px 0',
              opacity: mounted ? 1 : 0, transition: 'opacity 0.6s ease-out 0.8s',
            }}>
              <div style={{ flex: 1, height: 1, backgroundImage: 'linear-gradient(90deg, transparent, #e2e8f0)' }} />
              <span style={{ fontSize: 11, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.1em' }}>ou</span>
              <div style={{ flex: 1, height: 1, backgroundImage: 'linear-gradient(90deg, #e2e8f0, transparent)' }} />
            </div>

            {/* Lien inscription */}
            <div style={{
              textAlign: 'center',
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(10px)',
              transition: 'all 0.6s ease-out 0.85s',
            }}>
              <p style={{ fontSize: 13, color: '#94a3b8', margin: 0 }}>
                Pas encore de compte ?{' '}
                <Link to="/register" style={{
                  color: '#4f46e5', fontWeight: 700, textDecoration: 'none',
                  transition: 'all 0.2s', borderBottom: '2px solid transparent', paddingBottom: 1,
                }}
                  onMouseEnter={e => { e.currentTarget.style.color = '#3730a3'; e.currentTarget.style.borderBottomColor = '#3730a3' }}
                  onMouseLeave={e => { e.currentTarget.style.color = '#4f46e5'; e.currentTarget.style.borderBottomColor = 'transparent' }}
                >
                  Créer un compte
                </Link>
              </p>
            </div>

            {/* Badge sécurité */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              marginTop: 28,
              opacity: mounted ? 0.5 : 0, transition: 'opacity 0.8s ease-out 1s',
            }}>
              <svg width="13" height="13" fill="none" stroke="#22c55e" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <span style={{ fontSize: 11, color: '#94a3b8' }}>Connexion sécurisée SSL 256-bit</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}