import { useState, useEffect } from 'react'
import Sidebar from '../components/Sidebar'
import * as authApi from '../api/auth'
import { useBreakpoint } from '../hooks/useBreakpoint'

// ─── Design tokens (palette navy — EtudiantsPage) ────────────────────────────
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
  orange:      '#92600f',
  orangeBg:    '#fef3cd',
  orangeBorder:'#f0d78c',
} as const

type StatutCompte = 'ACTIF' | 'EN_ATTENTE' | 'REJETE'
type Role = 'PROF' | 'ETUDIANT' | 'ADMIN'
type Tab = 'tous' | 'en_attente'

interface User {
  id: number
  nom: string
  email: string
  role: Role
  statut: StatutCompte
}

// ─── Style helpers ────────────────────────────────────────────────────────────
const card: React.CSSProperties = {
  backgroundColor: C.surface,
  borderRadius: 10,
  border: `0.5px solid ${C.border}`,
  overflow: 'hidden',
}

// ─── Badge statut ─────────────────────────────────────────────────────────────
function StatutBadge({ statut }: { statut: StatutCompte }) {
  const styles: Record<StatutCompte, { bg: string; color: string; border: string; label: string }> = {
    ACTIF:      { bg: C.greenBg,  color: C.green,  border: C.greenBorder,  label: 'Actif' },
    EN_ATTENTE: { bg: C.orangeBg, color: C.orange, border: C.orangeBorder, label: 'En attente' },
    REJETE:     { bg: C.redBg,    color: C.red,    border: C.redBorder,    label: 'Désactivé' },
  }
  const s = styles[statut]
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '3px 10px', borderRadius: 10,
      fontSize: 11, fontWeight: 500,
      backgroundColor: s.bg, color: s.color,
      border: `0.5px solid ${s.border}`,
    }}>
      <span style={{ width: 5, height: 5, borderRadius: '50%', backgroundColor: s.color, flexShrink: 0 }} />
      {s.label}
    </span>
  )
}

// ─── Badge rôle ───────────────────────────────────────────────────────────────
function RoleBadge({ role }: { role: Role }) {
  const styles: Record<Role, { bg: string; color: string; label: string }> = {
    ADMIN:    { bg: '#e0d4f5', color: '#5b2d8e', label: 'Admin' },
    PROF:     { bg: C.accentLight, color: C.navy, label: 'Professeur' },
    ETUDIANT: { bg: C.headerBg, color: C.textMuted, label: 'Étudiant' },
  }
  const s = styles[role]
  return (
    <span style={{
      padding: '3px 10px', borderRadius: 10,
      fontSize: 11, fontWeight: 500,
      backgroundColor: s.bg, color: s.color,
    }}>
      {s.label}
    </span>
  )
}

// ─── Pie Chart SVG (inchangé) ─────────────────────────────────────────────────
function PieChart({ data }: { data: { label: string; value: number; color: string }[] }) {
  const total = data.reduce((s, d) => s + d.value, 0)
  if (total === 0) return (
    <div style={{ textAlign: 'center', color: C.textHint, fontSize: 13, padding: 40 }}>
      Aucune donnée
    </div>
  )

  let cumulative = 0
  const size = 200
  const cx = size / 2
  const cy = size / 2
  const r = 80
  const innerR = 48

  const slices = data.map(d => {
    const startAngle = (cumulative / total) * 2 * Math.PI - Math.PI / 2
    cumulative += d.value
    const endAngle = (cumulative / total) * 2 * Math.PI - Math.PI / 2
    const x1 = cx + r * Math.cos(startAngle)
    const y1 = cy + r * Math.sin(startAngle)
    const x2 = cx + r * Math.cos(endAngle)
    const y2 = cy + r * Math.sin(endAngle)
    const xi1 = cx + innerR * Math.cos(startAngle)
    const yi1 = cy + innerR * Math.sin(startAngle)
    const xi2 = cx + innerR * Math.cos(endAngle)
    const yi2 = cy + innerR * Math.sin(endAngle)
    const largeArc = (d.value / total) > 0.5 ? 1 : 0
    const path = [
      `M ${x1} ${y1}`,
      `A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`,
      `L ${xi2} ${yi2}`,
      `A ${innerR} ${innerR} 0 ${largeArc} 0 ${xi1} ${yi1}`,
      'Z',
    ].join(' ')
    return { ...d, path }
  })

  const [hovered, setHovered] = useState<number | null>(null)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size}>
          {slices.map((s, i) => (
            <path
              key={i}
              d={s.path}
              fill={s.color}
              stroke="#fff"
              strokeWidth={2}
              opacity={hovered === null || hovered === i ? 1 : 0.5}
              style={{
                cursor: 'pointer',
                transform: hovered === i ? 'scale(1.04)' : 'scale(1)',
                transformOrigin: `${cx}px ${cy}px`,
                transition: 'all 0.2s',
              }}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
            />
          ))}
          <text x={cx} y={cy - 8} textAnchor="middle" fontSize={22} fontWeight={700} fill={C.textPrimary}>
            {total}
          </text>
          <text x={cx} y={cy + 12} textAnchor="middle" fontSize={11} fill={C.textMuted}>
            utilisateurs
          </text>
        </svg>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%', maxWidth: 260 }}>
        {data.map((d, i) => (
          <div key={i}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '10px 14px', borderRadius: 8,
              backgroundColor: hovered === i ? d.color + '15' : C.headerBg,
              border: `0.5px solid ${hovered === i ? d.color + '40' : C.border}`,
              cursor: 'pointer', transition: 'all 0.15s',
            }}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 12, height: 12, borderRadius: 3,
                backgroundColor: d.color, flexShrink: 0,
              }} />
              <span style={{ fontSize: 13, fontWeight: 500, color: C.textPrimary }}>{d.label}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 16, fontWeight: 700, color: d.color }}>{d.value}</span>
              <span style={{ fontSize: 11, color: C.textMuted }}>
                {total > 0 ? Math.round((d.value / total) * 100) : 0}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Modal stats (inchangé, adapté couleurs) ──────────────────────────────────
function StatsModal({ users, onClose }: { users: User[]; onClose: () => void }) {
  const pieData = [
    { label: 'Étudiants',   value: users.filter(u => u.role === 'ETUDIANT').length, color: '#22c55e' },
    { label: 'Professeurs', value: users.filter(u => u.role === 'PROF').length,     color: C.accent },
    { label: 'Admins',      value: users.filter(u => u.role === 'ADMIN').length,    color: '#7c3aed' },
  ]

  const statutData = [
    { label: 'Actifs',     value: users.filter(u => u.statut === 'ACTIF').length,      color: '#22c55e' },
    { label: 'En attente', value: users.filter(u => u.statut === 'EN_ATTENTE').length, color: '#d69e2e' },
    { label: 'Désactivés', value: users.filter(u => u.statut === 'REJETE').length,     color: '#dc2626' },
  ]

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      backgroundColor: 'rgba(0,0,0,0.4)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 20,
    }}>
      <div style={{
        backgroundColor: C.surface, borderRadius: 10,
        width: '100%', maxWidth: 680,
        maxHeight: '90vh', overflowY: 'auto',
        boxShadow: '0 24px 80px rgba(0,0,0,0.2)',
        border: `0.5px solid ${C.border}`,
      }}>
        {/* Header modal */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '14px 20px',
          borderBottom: `0.5px solid ${C.border}`,
          backgroundColor: C.headerBg,
          position: 'sticky', top: 0, zIndex: 1,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 34, height: 34, borderRadius: 8,
              backgroundColor: C.navy,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <svg width="15" height="15" fill="none" stroke="#fff" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                  d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                  d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
              </svg>
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: C.navy }}>
                Statistiques utilisateurs
              </div>
              <div style={{ fontSize: 11, color: C.textMuted, marginTop: 2 }}>
                Répartition par rôle et par statut
              </div>
            </div>
          </div>
          <button onClick={onClose} style={{
            width: 30, height: 30, borderRadius: 7,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: C.surface, border: `0.5px solid ${C.border}`,
            cursor: 'pointer', color: C.textMuted,
          }}>
            <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Contenu modal */}
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr',
          gap: 0,
        }}>
          <div style={{ padding: '28px 24px', borderRight: `0.5px solid ${C.border}` }}>
            <div style={{
              fontSize: 10, fontWeight: 600, color: C.textMuted,
              textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 20,
            }}>
              Par rôle
            </div>
            <PieChart data={pieData} />
          </div>
          <div style={{ padding: '28px 24px' }}>
            <div style={{
              fontSize: 10, fontWeight: 600, color: C.textMuted,
              textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 20,
            }}>
              Par statut
            </div>
            <PieChart data={statutData} />
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Modal confirmation ───────────────────────────────────────────────────────
function ConfirmModal({ message, onConfirm, onCancel, danger = false }: {
  message: string; onConfirm: () => void; onCancel: () => void; danger?: boolean
}) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      backgroundColor: 'rgba(0,0,0,0.35)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
    }}>
      <div style={{
        backgroundColor: C.surface, borderRadius: 10,
        padding: '24px 24px 20px', maxWidth: 380, width: '100%',
        boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
        border: `0.5px solid ${C.border}`,
      }}>
        <div style={{
          width: 40, height: 40, borderRadius: 8, marginBottom: 14,
          backgroundColor: danger ? C.redBg : C.accentLight,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <svg width="18" height="18" fill="none" stroke={danger ? C.red : C.navy} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
              d={danger
                ? "M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
                : "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              }
            />
          </svg>
        </div>
        <p style={{ fontSize: 13, color: C.textPrimary, margin: '0 0 18px 0', lineHeight: 1.6 }}>
          {message}
        </p>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button onClick={onCancel} style={{
            padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 500,
            backgroundColor: C.headerBg, color: C.textMuted,
            border: `0.5px solid ${C.border}`, cursor: 'pointer', fontFamily: 'inherit',
          }}>
            Annuler
          </button>
          <button onClick={onConfirm} style={{
            padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 500,
            backgroundColor: danger ? C.red : C.navy, color: '#fff',
            border: 'none', cursor: 'pointer', fontFamily: 'inherit',
          }}>
            Confirmer
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── UserRow (desktop) ────────────────────────────────────────────────────────
function UserRow({ user, isLast, onValider, onRejeter, onToggle }: {
  user: User
  isLast: boolean
  onValider: () => void
  onRejeter: () => void
  onToggle: () => void
}) {
  const [hov, setHov] = useState(false)

  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr auto auto auto',
        alignItems: 'center',
        padding: '11px 20px',
        borderBottom: isLast ? 'none' : `0.5px solid ${C.borderLight}`,
        backgroundColor: hov ? C.surfaceHov : C.surface,
        transition: 'background-color 0.1s',
        gap: 12,
      }}
    >
      {/* Utilisateur */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
        <div style={{
          width: 34, height: 34, borderRadius: 8, flexShrink: 0,
          backgroundColor: user.role === 'ADMIN' ? '#e0d4f5' : user.role === 'PROF' ? C.accentLight : C.headerBg,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          opacity: user.statut === 'REJETE' ? 0.5 : 1,
        }}>
          <span style={{
            fontSize: 12, fontWeight: 500,
            color: user.role === 'ADMIN' ? '#5b2d8e' : user.role === 'PROF' ? C.navy : C.textMuted,
          }}>
            {user.nom.charAt(0).toUpperCase()}
          </span>
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{
            fontSize: 13, fontWeight: 500, color: user.statut === 'REJETE' ? C.textHint : C.textPrimary,
            textDecoration: user.statut === 'REJETE' ? 'line-through' : 'none',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {user.nom}
          </div>
          <div style={{
            fontSize: 11, color: C.textMuted, marginTop: 1,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {user.email}
          </div>
        </div>
      </div>

      {/* Email (colonne séparée sur desktop) */}
      <div style={{
        fontSize: 12, color: C.textMuted,
        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
      }}>
        {user.email}
      </div>

      {/* Rôle */}
      <RoleBadge role={user.role} />

      {/* Statut */}
      <StatutBadge statut={user.statut} />

      {/* Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {user.statut === 'EN_ATTENTE' && (
          <>
            <ActionButton
              label="Valider"
              color={C.green}
              bg={C.greenBg}
              border={C.greenBorder}
              icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />}
              onClick={onValider}
              visible={hov}
            />
            <ActionButton
              label="Rejeter"
              color={C.red}
              bg={C.redBg}
              border={C.redBorder}
              icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />}
              onClick={onRejeter}
              visible={hov}
            />
          </>
        )}
        {user.role !== 'ADMIN' && user.statut !== 'EN_ATTENTE' && (
          <ActionButton
            label={user.statut === 'ACTIF' ? 'Désactiver' : 'Réactiver'}
            color={user.statut === 'ACTIF' ? C.red : C.green}
            bg={user.statut === 'ACTIF' ? C.redBg : C.greenBg}
            border={user.statut === 'ACTIF' ? C.redBorder : C.greenBorder}
            icon={user.statut === 'ACTIF'
              ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                  d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
              : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            }
            onClick={onToggle}
            visible={hov}
          />
        )}
      </div>
    </div>
  )
}

// ─── ActionButton ─────────────────────────────────────────────────────────────
function ActionButton({ label, color, bg, border, icon, onClick, visible }: {
  label: string; color: string; bg: string; border: string
  icon: React.ReactNode; onClick: () => void; visible: boolean
}) {
  return (
    <button onClick={onClick} style={{
      display: 'flex', alignItems: 'center', gap: 5,
      padding: '5px 10px', borderRadius: 6, fontSize: 12, fontWeight: 500,
      backgroundColor: bg, color,
      border: `0.5px solid ${border}`,
      cursor: 'pointer', fontFamily: 'inherit',
      opacity: visible ? 1 : 0,
      transition: 'opacity 0.15s',
    }}>
      <svg width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        {icon}
      </svg>
      {label}
    </button>
  )
}

// ─── Page principale ──────────────────────────────────────────────────────────
export default function AdminPage() {
  const { isMobile, isTablet } = useBreakpoint()
  const [tab, setTab]         = useState<Tab>('tous')
  const [users, setUsers]     = useState<User[]>([])
  const [pending, setPending] = useState<User[]>([])
  const [search, setSearch]   = useState('')
  const [loading, setLoading] = useState(true)
  const [showStats, setShowStats] = useState(false)
  const [toast, setToast]     = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const [confirm, setConfirm] = useState<{ msg: string; action: () => void; danger?: boolean } | null>(null)

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const loadData = async () => {
    setLoading(true)
    try {
      const [allUsers, pendingProfs] = await Promise.all([
        authApi.getAllUsers(),
        authApi.getProfsEnAttente(),
      ])
      setUsers(allUsers)
      setPending(pendingProfs)
    } catch {
      showToast('Erreur lors du chargement', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [])

  const handleValider = (id: number) => {
    setConfirm({
      msg: 'Valider ce compte professeur ? Il pourra se connecter immédiatement.',
      action: async () => {
        try {
          await authApi.validerProf(id)
          showToast('Compte validé — un email a été envoyé au professeur')
          loadData()
        } catch { showToast('Erreur lors de la validation', 'error') }
        setConfirm(null)
      },
    })
  }

  const handleRejeter = (id: number) => {
    setConfirm({
      msg: 'Rejeter ce compte professeur ? Il sera informé par email.',
      danger: true,
      action: async () => {
        try {
          await authApi.rejeterProf(id)
          showToast('Compte rejeté')
          loadData()
        } catch { showToast('Erreur lors du rejet', 'error') }
        setConfirm(null)
      },
    })
  }

  const handleToggleStatut = (u: User) => {
    const activer = u.statut === 'REJETE'
    setConfirm({
      msg: activer
        ? `Réactiver le compte de ${u.nom} ? Il pourra se reconnecter.`
        : `Désactiver le compte de ${u.nom} ? Il ne pourra plus se connecter.`,
      danger: !activer,
      action: async () => {
        try {
          await authApi.changerStatut(u.id, activer ? 'ACTIF' : 'REJETE')
          showToast(activer ? 'Compte réactivé' : 'Compte désactivé')
          loadData()
        } catch { showToast('Erreur', 'error') }
        setConfirm(null)
      },
    })
  }

  const filteredUsers = users.filter(u =>
    u.nom.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.role.toLowerCase().includes(search.toLowerCase())
  )

  const displayList = tab === 'tous' ? filteredUsers : pending

  const stats = [
    { label: 'Total',      value: users.length,                                    },
    { label: 'Professeurs', value: users.filter(u => u.role === 'PROF').length,    },
    { label: 'Étudiants',  value: users.filter(u => u.role === 'ETUDIANT').length,  },
    { label: 'En attente', value: pending.length,                                  icon: '' },
  ]

  const mainMarginLeft = isMobile ? 0 : isTablet ? 72 : 240
  const mainPadding    = isMobile ? '16px 12px' : isTablet ? '20px 18px' : '24px 28px'

  return (
    <div style={{
      backgroundColor: C.bg,
      minHeight: '100vh',
      fontFamily: 'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    }}>
      <Sidebar role="ADMIN" />

      <main style={{
        marginLeft: mainMarginLeft,
        minHeight: '100vh',
        padding: mainPadding,
        boxSizing: 'border-box',
        width: isMobile ? '100%' : `calc(100% - ${mainMarginLeft}px)`,
      }}>

        {/* ── Toast ────────────────────────────────────────────────────────── */}
        {toast && (
          <div style={{
            marginBottom: 14, padding: '9px 14px', borderRadius: 8,
            fontSize: 13, display: 'flex', alignItems: 'center', gap: 8,
            backgroundColor: toast.type === 'success' ? C.greenBg : C.redBg,
            border: `0.5px solid ${toast.type === 'success' ? C.greenBorder : C.redBorder}`,
            color: toast.type === 'success' ? C.green : C.red,
          }}>
            <div style={{
              width: 6, height: 6, borderRadius: '50%', flexShrink: 0,
              backgroundColor: toast.type === 'success' ? '#2e8b57' : '#dc2626',
            }} />
            {toast.msg}
          </div>
        )}

        {/* ── Page header ──────────────────────────────────────────────────── */}
        <div style={{
          display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', marginBottom: 24, gap: 10,
        }}>
          <div>
            <div style={{ fontSize: 12, color: C.textMuted, marginBottom: 4 }}>
              Gestion
            </div>
            <h1 style={{
              fontSize: isMobile ? 17 : 20,
              fontWeight: 600, color: C.navy, margin: 0,
            }}>
              Administration
            </h1>
          </div>

          {/* Bouton stats */}
          <button onClick={() => setShowStats(true)} style={{
            display: 'inline-flex', alignItems: 'center', gap: 7,
            padding: '9px 18px', borderRadius: 8,
            backgroundColor: C.navy, color: '#fff',
            border: 'none', cursor: 'pointer',
            fontSize: 13, fontWeight: 500, fontFamily: 'inherit',
          }}>
            <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
            </svg>
            {!isMobile && 'Statistiques'}
          </button>
        </div>

        {/* ── Stats cards ──────────────────────────────────────────────────── */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)',
          gap: 12, marginBottom: 20,
        }}>
          {stats.map(s => (
            <div key={s.label} style={{
              ...card,
              padding: isMobile ? '12px 14px' : '14px 18px',
              display: 'flex', alignItems: 'center', gap: 12,
            }}>
              <div style={{
                width: 34, height: 34, borderRadius: 8, flexShrink: 0,
                backgroundColor: C.headerBg,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 16,
              }}>
                {s.icon}
              </div>
              <div>
                <div style={{ fontSize: 18, fontWeight: 600, color: C.navy }}>
                  {s.value}
                </div>
                <div style={{ fontSize: 11, color: C.textMuted, marginTop: 1 }}>
                  {s.label}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ── Table card ───────────────────────────────────────────────────── */}
        <div style={card}>

          {/* Toolbar */}
          <div style={{
            padding: isMobile ? '10px 14px' : '10px 20px',
            backgroundColor: C.headerBg,
            borderBottom: `0.5px solid ${C.border}`,
            display: 'flex', alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap', gap: 10,
          }}>
            {/* Onglets */}
            <div style={{ display: 'flex', gap: 4 }}>
              {([
                { key: 'tous' as Tab,       label: isMobile ? 'Tous' : 'Tous les utilisateurs', count: users.length },
                { key: 'en_attente' as Tab,  label: isMobile ? 'Attente' : 'En attente',         count: pending.length },
              ]).map(t => (
                <button key={t.key} onClick={() => setTab(t.key)} style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '6px 12px', borderRadius: 7, fontSize: 12, fontWeight: 500,
                  backgroundColor: tab === t.key ? C.accentLight : 'transparent',
                  color: tab === t.key ? C.navy : C.textMuted,
                  border: tab === t.key ? `0.5px solid ${C.navy}30` : '0.5px solid transparent',
                  cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s',
                }}>
                  {t.label}
                  {t.count > 0 && (
                    <span style={{
                      padding: '1px 6px', borderRadius: 10, fontSize: 10, fontWeight: 600,
                      backgroundColor: tab === t.key ? C.navy : C.border,
                      color: tab === t.key ? '#fff' : C.textMuted,
                    }}>
                      {t.count}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Recherche */}
            {tab === 'tous' && (
              <div style={{ position: 'relative' }}>
                <svg width="13" height="13" fill="none" stroke={C.textHint} viewBox="0 0 24 24"
                  style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Rechercher…"
                  style={{
                    padding: '7px 10px 7px 28px', borderRadius: 8, fontSize: 12,
                    border: `1px solid ${C.border}`, outline: 'none',
                    color: C.textPrimary, backgroundColor: C.surfaceHov,
                    width: isMobile ? 130 : 180, fontFamily: 'inherit',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
            )}
          </div>

          {/* En-tête colonnes (desktop) */}
          {!isMobile && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr auto auto auto',
              padding: '8px 20px',
              backgroundColor: C.headerBg,
              borderBottom: `0.5px solid ${C.border}`,
              gap: 12,
            }}>
              {['Utilisateur', 'Email', 'Rôle', 'Statut', 'Actions'].map(h => (
                <span key={h} style={{
                  fontSize: 10, fontWeight: 600, color: C.textMuted,
                  textTransform: 'uppercase', letterSpacing: '0.05em',
                }}>
                  {h}
                </span>
              ))}
            </div>
          )}

          {/* Contenu */}
          {loading ? (
            <div style={{ padding: 48, textAlign: 'center', color: C.textMuted, fontSize: 13 }}>
              Chargement…
            </div>
          ) : displayList.length === 0 ? (
            <div style={{ padding: '36px 20px', textAlign: 'center' }}>
              <div style={{
                width: 44, height: 44, borderRadius: 10,
                backgroundColor: C.accentLight,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 12px',
              }}>
                <svg width="19" height="19" fill="none" stroke={C.navy} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <div style={{ fontSize: 13, color: C.textMuted, fontWeight: 500 }}>
                {tab === 'en_attente' ? 'Aucun prof en attente' : 'Aucun utilisateur trouvé'}
              </div>
            </div>
          ) : isMobile ? (
            /* ── Vue mobile : cards ── */
            <div>
              {displayList.map((u, i) => (
                <div key={u.id} style={{
                  padding: '12px 14px',
                  borderBottom: i < displayList.length - 1 ? `0.5px solid ${C.borderLight}` : 'none',
                }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
                      <div style={{
                        width: 34, height: 34, borderRadius: 8, flexShrink: 0,
                        backgroundColor: u.role === 'ADMIN' ? '#e0d4f5' : u.role === 'PROF' ? C.accentLight : C.headerBg,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        opacity: u.statut === 'REJETE' ? 0.5 : 1,
                      }}>
                        <span style={{
                          fontSize: 12, fontWeight: 500,
                          color: u.role === 'ADMIN' ? '#5b2d8e' : u.role === 'PROF' ? C.navy : C.textMuted,
                        }}>
                          {u.nom.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{
                          fontSize: 13, fontWeight: 500,
                          color: u.statut === 'REJETE' ? C.textHint : C.textPrimary,
                          textDecoration: u.statut === 'REJETE' ? 'line-through' : 'none',
                          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        }}>
                          {u.nom}
                        </div>
                        <div style={{
                          fontSize: 11, color: C.textMuted, marginTop: 1,
                          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        }}>
                          {u.email}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4, flexShrink: 0 }}>
                      <RoleBadge role={u.role} />
                      <StatutBadge statut={u.statut} />
                    </div>
                  </div>

                  {/* Actions mobile */}
                  <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
                    {u.statut === 'EN_ATTENTE' && (
                      <>
                        <button onClick={() => handleValider(u.id)} style={{
                          display: 'flex', alignItems: 'center', gap: 4,
                          padding: '5px 10px', borderRadius: 6, fontSize: 12, fontWeight: 500,
                          backgroundColor: C.greenBg, color: C.green,
                          border: `0.5px solid ${C.greenBorder}`, cursor: 'pointer', fontFamily: 'inherit',
                        }}>
                          <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                          </svg>
                          Valider
                        </button>
                        <button onClick={() => handleRejeter(u.id)} style={{
                          display: 'flex', alignItems: 'center', gap: 4,
                          padding: '5px 10px', borderRadius: 6, fontSize: 12, fontWeight: 500,
                          backgroundColor: C.redBg, color: C.red,
                          border: `0.5px solid ${C.redBorder}`, cursor: 'pointer', fontFamily: 'inherit',
                        }}>
                          <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                          Rejeter
                        </button>
                      </>
                    )}
                    {u.role !== 'ADMIN' && u.statut !== 'EN_ATTENTE' && (
                      <button onClick={() => handleToggleStatut(u)} style={{
                        display: 'flex', alignItems: 'center', gap: 4,
                        padding: '5px 10px', borderRadius: 6, fontSize: 12, fontWeight: 500,
                        backgroundColor: u.statut === 'ACTIF' ? C.redBg : C.greenBg,
                        color: u.statut === 'ACTIF' ? C.red : C.green,
                        border: `0.5px solid ${u.statut === 'ACTIF' ? C.redBorder : C.greenBorder}`,
                        cursor: 'pointer', fontFamily: 'inherit',
                      }}>
                        {u.statut === 'ACTIF' ? 'Désactiver' : 'Réactiver'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* ── Vue desktop : rows ── */
            <div style={{ maxHeight: 500, overflowY: 'auto' }}>
              {displayList.map((u, idx) => (
                <UserRow
                  key={u.id}
                  user={u}
                  isLast={idx === displayList.length - 1}
                  onValider={() => handleValider(u.id)}
                  onRejeter={() => handleRejeter(u.id)}
                  onToggle={() => handleToggleStatut(u)}
                />
              ))}
            </div>
          )}

          {/* Footer */}
          {displayList.length > 0 && (
            <div style={{
              padding: isMobile ? '10px 14px' : '10px 20px',
              borderTop: `0.5px solid ${C.borderLight}`,
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
              <span style={{ fontSize: 11, color: C.textHint }}>
                {displayList.length} utilisateur{displayList.length > 1 ? 's' : ''} affiché{displayList.length > 1 ? 's' : ''}
              </span>
              {!isMobile && (
                <span style={{ fontSize: 11, color: C.textHint }}>
                  Survolez pour les actions
                </span>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Modals */}
      {confirm && (
        <ConfirmModal
          message={confirm.msg}
          danger={confirm.danger}
          onConfirm={confirm.action}
          onCancel={() => setConfirm(null)}
        />
      )}

      {showStats && (
        <StatsModal users={users} onClose={() => setShowStats(false)} />
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}