import { useEffect, useState, useRef } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { scanQr } from '../api/presence'
import { useAuth } from '../context/AuthContext'

// ─── Design tokens ────────────────────────────────────────────────────────────
const C = {
  navy:        '#0f2a4a',
  navyLight:   '#1a3d61',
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
  red:         '#8b2020',
  redBg:       '#fde8e8',
} as const

export default function ScanPage() {
  const [searchParams]              = useSearchParams()
  const [status, setStatus]         = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage]       = useState('')
  const { isAuthenticated, user }   = useAuth()
  const navigate                    = useNavigate()
  const token                       = searchParams.get('token')
  const hasScanned                  = useRef(false)

  useEffect(() => {
    if (hasScanned.current) return
    hasScanned.current = true

    if (!token) {
      setStatus('error')
      setMessage('Token invalide ou manquant')
      return
    }
    if (!isAuthenticated) {
      window.location.href = `/login?redirect=/scan?token=${token}`
      return
    }

    const doScan = async () => {
      try {
        const res = await scanQr(token)
        setMessage(res.message)
        setStatus('success')
      } catch (err: unknown) {
        const e = err as { response?: { data?: { message?: string } } }
        setMessage(e.response?.data?.message || 'Erreur lors du scan')
        setStatus('error')
      }
    }

    doScan()
  }, [token, isAuthenticated])

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      // Padding adapté : plus généreux en haut/bas sur mobile
      padding: '24px 16px',
      backgroundColor: C.bg,
      fontFamily: 'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      boxSizing: 'border-box',
    }}>

      {/* ── Logo ─────────────────────────────────────────────────────────── */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        marginBottom: 32,
      }}>
        <div style={{
          width: 34, height: 34, borderRadius: 8,
          backgroundColor: C.navy,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <svg width="16" height="16" fill="none" stroke="#fff" viewBox="0 0 24 24">
            <path
              strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
            />
          </svg>
        </div>
        <span style={{
          fontSize: 15, fontWeight: 500,
          color: C.navy, letterSpacing: '-0.2px',
        }}>
          PresenceApp
        </span>
      </div>

      {/* ── Card centrale ─────────────────────────────────────────────────── */}
      <div style={{
        backgroundColor: C.surface,
        borderRadius: 12,
        border: `0.5px solid ${C.border}`,
        // Pleine largeur sur très petit écran, max 360 sinon
        width: '100%',
        maxWidth: 360,
        overflow: 'hidden',
        // Ombre légère pour mieux détacher la card sur mobile
        boxShadow: '0 2px 12px rgba(15,42,74,0.07)',
      }}>

        {/* Header card */}
        <div style={{
          padding: '12px 20px',
          backgroundColor: C.headerBg,
          borderBottom: `0.5px solid ${C.border}`,
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <div style={{
            width: 6, height: 6, borderRadius: '50%',
            backgroundColor:
              status === 'loading' ? C.accent
              : status === 'success' ? '#22c55e'
              : C.red,
            flexShrink: 0,
          }} />
          <span style={{
            fontSize: 11, fontWeight: 600, color: C.textMuted,
            textTransform: 'uppercase', letterSpacing: '0.05em',
          }}>
            {status === 'loading'
              ? 'Vérification en cours'
              : status === 'success'
              ? 'Présence confirmée'
              : 'Échec du scan'
            }
          </span>
        </div>

        {/* Contenu card */}
        <div style={{ padding: '28px 20px', textAlign: 'center' }}>

          {/* ── Loading ──────────────────────────────────────────────────── */}
          {status === 'loading' && (
            <>
              <div style={{
                width: 56, height: 56, borderRadius: 12,
                margin: '0 auto 20px',
                backgroundColor: C.accentLight,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <div style={{
                  width: 24, height: 24, borderRadius: '50%',
                  border: `2.5px solid ${C.accentLight}`,
                  borderTopColor: C.navy,
                  animation: 'spin 0.7s linear infinite',
                }} />
              </div>
              <div style={{
                fontSize: 15, fontWeight: 600,
                color: C.navy, marginBottom: 6,
              }}>
                Enregistrement…
              </div>
              <div style={{ fontSize: 13, color: C.textMuted }}>
                Vérification de votre présence
              </div>
            </>
          )}

          {/* ── Succès ───────────────────────────────────────────────────── */}
          {status === 'success' && (
            <>
              <div style={{
                width: 56, height: 56, borderRadius: 12,
                margin: '0 auto 20px',
                backgroundColor: C.greenBg,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: `0.5px solid #b0d9c4`,
              }}>
                <svg width="24" height="24" fill="none" stroke={C.green} viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>

              <div style={{
                fontSize: 15, fontWeight: 600,
                color: C.navy, marginBottom: 8,
              }}>
                Présence enregistrée !
              </div>

              <div style={{ fontSize: 13, color: C.textMuted, marginBottom: 4 }}>
                Bonjour,{' '}
                <span style={{ fontWeight: 500, color: C.navy }}>
                  {user?.nom}
                </span>
              </div>

              {message && (
                <div style={{
                  marginTop: 14, padding: '8px 12px', borderRadius: 7,
                  backgroundColor: C.headerBg,
                  border: `0.5px solid ${C.borderLight}`,
                  fontSize: 12, color: C.textMuted,
                  // Texte long : wrap proprement
                  wordBreak: 'break-word',
                  lineHeight: 1.5,
                }}>
                  {message}
                </div>
              )}

              <button
                onClick={() => navigate('/dashboard')}
                style={{
                  marginTop: 20, width: '100%',
                  padding: '11px', borderRadius: 8,
                  backgroundColor: C.navy, color: '#fff',
                  border: 'none', cursor: 'pointer',
                  fontSize: 13, fontWeight: 500, fontFamily: 'inherit',
                  display: 'flex', alignItems: 'center',
                  justifyContent: 'center', gap: 6,
                  // Tap target confortable sur mobile
                  minHeight: 44,
                }}
              >
                <svg width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                  />
                </svg>
                Voir mon dashboard
              </button>
            </>
          )}

          {/* ── Erreur ───────────────────────────────────────────────────── */}
          {status === 'error' && (
            <>
              <div style={{
                width: 56, height: 56, borderRadius: 12,
                margin: '0 auto 20px',
                backgroundColor: C.redBg,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: `0.5px solid #f5c0c0`,
              }}>
                <svg width="24" height="24" fill="none" stroke={C.red} viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </div>

              <div style={{
                fontSize: 15, fontWeight: 600,
                color: C.navy, marginBottom: 8,
              }}>
                Échec du scan
              </div>

              {message && (
                <div style={{
                  marginTop: 4, marginBottom: 20,
                  padding: '8px 12px', borderRadius: 7,
                  backgroundColor: C.redBg,
                  border: `0.5px solid #f5c0c0`,
                  fontSize: 12, color: C.red,
                  // Texte long : wrap proprement
                  wordBreak: 'break-word',
                  lineHeight: 1.5,
                }}>
                  {message}
                </div>
              )}

              <button
                onClick={() => navigate('/dashboard')}
                style={{
                  width: '100%', padding: '11px', borderRadius: 8,
                  backgroundColor: C.surface, color: C.textPrimary,
                  border: `0.5px solid ${C.border}`,
                  cursor: 'pointer', fontSize: 13, fontWeight: 500,
                  fontFamily: 'inherit',
                  display: 'flex', alignItems: 'center',
                  justifyContent: 'center', gap: 6,
                  // Tap target confortable sur mobile
                  minHeight: 44,
                }}
              >
                <svg width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
                Retour au dashboard
              </button>
            </>
          )}
        </div>
      </div>

      {/* ── Hint bas ─────────────────────────────────────────────────────── */}
      <div style={{
        marginTop: 20,
        fontSize: 11, color: C.textHint, textAlign: 'center',
        // Wrap propre sur petit écran
        maxWidth: 280,
        lineHeight: 1.5,
      }}>
        PresenceApp — Système de gestion des présences
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}