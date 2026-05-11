import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  getMesCours, creerCours, modifierCours,
  supprimerCours, ajouterEtudiant, retirerEtudiant,
  getEtudiants
} from '../api/cours'
import {
  ouvrirSeance, getSeancesOuvertes, cloturerSeance
} from '../api/seance'
import type { Cours } from '../types/cours'
import type { EtudiantDTO } from '../api/cours'
import type { SeanceResponse } from '../types/seance'
import Sidebar from '../components/Sidebar'
import { useBreakpoint } from '../hooks/useBreakpoint'
import StatsModalProf from '../components/StatsModalProf'

// ─── Design tokens ────────────────────────────────────────────────────────────
const C = {
  navy:        '#0f2a4a',
  navyLight:   '#1a3d61',
  navyMid:     '#2a5480',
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
  amber:       '#7a4e00',
  amberBg:     '#fef3e0',
  sidebarText: '#a8c4df',
  sidebarTextActive: '#ffffff',
  sidebarBorder: 'rgba(255,255,255,0.1)',
} as const

// ─── Style helpers ────────────────────────────────────────────────────────────
const card: React.CSSProperties = {
  backgroundColor: C.surface,
  borderRadius: 10,
  border: `0.5px solid ${C.border}`,
  padding: '16px 20px',
}

const pill = (bg: string, color: string): React.CSSProperties => ({
  display: 'inline-flex',
  alignItems: 'center',
  padding: '3px 10px',
  borderRadius: 10,
  fontSize: 11,
  fontWeight: 500,
  backgroundColor: bg,
  color,
})

const iconBox = (bg: string): React.CSSProperties => ({
  width: 36,
  height: 36,
  borderRadius: 8,
  backgroundColor: bg,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
})

const btnPrimary: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  padding: '8px 18px',
  borderRadius: 8,
  backgroundColor: C.navy,
  color: '#fff',
  border: 'none',
  cursor: 'pointer',
  fontSize: 13,
  fontWeight: 500,
  fontFamily: 'inherit',
}

const btnGhost: React.CSSProperties = {
  padding: '8px 18px',
  borderRadius: 8,
  backgroundColor: C.accentLight,
  color: C.navy,
  border: `0.5px solid ${C.border}`,
  cursor: 'pointer',
  fontSize: 13,
  fontWeight: 500,
  fontFamily: 'inherit',
}

const btnDanger: React.CSSProperties = {
  padding: '8px 18px',
  borderRadius: 8,
  backgroundColor: C.redBg,
  color: C.red,
  border: `0.5px solid #f5c0c0`,
  cursor: 'pointer',
  fontSize: 13,
  fontWeight: 500,
  fontFamily: 'inherit',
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

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 11,
  fontWeight: 500,
  color: C.textMuted,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  marginBottom: 6,
}

// ─── MetricCard ───────────────────────────────────────────────────────────────
function MetricCard({ value, label, badge, badgeType }: {
  value: string | number
  label: string
  badge?: string
  badgeType?: 'blue' | 'green' | 'red'
}) {
  const badgeColors = {
    blue:  { bg: C.accentLight, color: C.navy },
    green: { bg: C.greenBg,     color: C.green },
    red:   { bg: C.redBg,       color: C.red },
  }
  const bc = badgeType ? badgeColors[badgeType] : null
  return (
    <div style={card}>
      <div style={{ fontSize: 26, fontWeight: 600, color: C.navy, letterSpacing: '-0.5px' }}>
        {value}
      </div>
      <div style={{ fontSize: 12, color: C.textMuted, marginTop: 4 }}>{label}</div>
      {badge && bc && (
        <div style={{
          marginTop: 10, display: 'inline-block',
          padding: '2px 8px', borderRadius: 4,
          fontSize: 10, fontWeight: 500,
          backgroundColor: bc.bg, color: bc.color,
        }}>
          {badge}
        </div>
      )}
    </div>
  )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      fontSize: 11, fontWeight: 500, color: C.textMuted,
      textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 10,
    }}>
      {children}
    </div>
  )
}

function ActionIconBtn({ onClick, title, hoverBg, hoverColor, children }: {
  onClick: () => void
  title: string
  hoverBg: string
  hoverColor: string
  children: React.ReactNode
}) {
  const [hov, setHov] = useState(false)
  return (
    <button
      onClick={onClick}
      title={title}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        width: 30, height: 30, borderRadius: 7,
        border: 'none', background: 'none',
        cursor: 'pointer', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        color: hov ? hoverColor : C.textHint,
        backgroundColor: hov ? hoverBg : 'transparent',
        transition: 'all 0.12s',
      }}
    >
      {children}
    </button>
  )
}

// ─── EtudiantRow ──────────────────────────────────────────────────────────────
function EtudiantRow({ etudiant, isLast, onRetirer }: {
  etudiant: EtudiantDTO
  isLast: boolean
  onRetirer: () => void
}) {
  const [hov, setHov] = useState(false)
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '11px 24px',
        borderBottom: isLast ? 'none' : `0.5px solid ${C.borderLight}`,
        backgroundColor: hov ? C.surfaceHov : C.surface,
        transition: 'background-color 0.1s',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, flex: 1 }}>
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          backgroundColor: C.navy,
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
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
            fontSize: 11, color: C.textMuted,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {etudiant.email}
          </div>
        </div>
      </div>
      <button
        onClick={onRetirer}
        style={{
          background: 'none', border: 'none', cursor: 'pointer',
          color: hov ? C.red : C.textHint,
          backgroundColor: hov ? C.redBg : 'transparent',
          padding: '5px', borderRadius: 6,
          display: 'flex', alignItems: 'center',
          opacity: hov ? 1 : 0,
          transition: 'opacity 0.15s, color 0.15s',
          flexShrink: 0,
        }}
      >
        <svg width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M13 7a4 4 0 11-8 0 4 4 0 018 0zM9 14a6 6 0 00-6 6v1h12v-1a6 6 0 00-6-6zM21 12h-6"
          />
        </svg>
      </button>
    </div>
  )
}

// ─── CoursCardMobile ──────────────────────────────────────────────────────────
function CoursCardMobile({ cours, seanceActive, onOuvrirSeance, onNavigate, onVoirEtudiants, onEdit, onDelete, loadingSeance }: {
  cours: Cours
  seanceActive?: SeanceResponse
  onOuvrirSeance: () => void
  onNavigate: () => void
  onVoirEtudiants: () => void
  onEdit: () => void
  onDelete: () => void
  loadingSeance: boolean
}) {
  const [hov, setHov] = useState(false)
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        backgroundColor: hov ? C.surfaceHov : C.surface,
        borderRadius: 10,
        border: `0.5px solid ${seanceActive ? '#b0d9c4' : C.border}`,
        padding: '14px 14px',
        transition: 'background-color 0.12s',
        display: 'flex', flexDirection: 'column', gap: 12,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1 }}>
          <div style={{
            ...iconBox(seanceActive ? C.navy : C.accentLight),
            borderRadius: 8, flexShrink: 0,
          }}>
            {seanceActive
              ? <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#22c55e' }} />
              : <svg width="15" height="15" fill="none" stroke={C.navy} viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                  />
                </svg>
            }
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{
              fontSize: 13, fontWeight: 600, color: C.textPrimary,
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
        <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
          <span style={pill(C.amberBg, C.amber)}>{cours.seuilAbsence}%</span>
          {seanceActive
            ? <span style={{ ...pill(C.greenBg, C.green), gap: 4 }}>
                <div style={{ width: 5, height: 5, borderRadius: '50%', backgroundColor: '#22c55e' }} />
                Live
              </span>
            : <span style={pill('#f1f4f8', C.textMuted)}>Inactif</span>
          }
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' as const }}>
        {seanceActive
          ? <button
              onClick={onNavigate}
              style={{ ...btnPrimary, flex: 1, justifyContent: 'center', padding: '7px 12px', fontSize: 12 }}
            >
              Rejoindre
            </button>
          : <button
              onClick={onOuvrirSeance}
              disabled={loadingSeance}
              style={{ ...btnPrimary, flex: 1, justifyContent: 'center', padding: '7px 12px', fontSize: 12, opacity: loadingSeance ? 0.6 : 1 }}
            >
              {loadingSeance
                ? <div style={{ width: 9, height: 9, borderRadius: '50%', border: '1.5px solid rgba(255,255,255,0.35)', borderTopColor: '#fff', animation: 'spin 0.6s linear infinite' }} />
                : <svg width="10" height="10" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
              }
              Séance
            </button>
        }
        <button onClick={onVoirEtudiants} style={{ ...btnGhost, padding: '7px 12px', fontSize: 12 }} title="Étudiants">
          <svg width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
        <button onClick={onEdit} style={{ ...btnGhost, padding: '7px 12px', fontSize: 12 }} title="Modifier">
          <svg width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
        <button onClick={onDelete} style={{ ...btnDanger, padding: '7px 12px', fontSize: 12 }} title="Supprimer">
          <svg width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function DashboardProf() {
  const { user }   = useAuth()
  const navigate   = useNavigate()
  const { isMobile, isTablet } = useBreakpoint()

  const [cours, setCours]                     = useState<Cours[]>([])
  const [seancesOuvertes, setSeancesOuvertes] = useState<SeanceResponse[]>([])
  const [search, setSearch]                   = useState('')
  const [showForm, setShowForm]               = useState(false)
  const [editCours, setEditCours]             = useState<Cours | null>(null)
  const [confirmDelete, setConfirmDelete]     = useState<Cours | null>(null)
  const [selectedCours, setSelectedCours]     = useState<Cours | null>(null)
  const [etudiants, setEtudiants]             = useState<EtudiantDTO[]>([])
  const [showEtudiants, setShowEtudiants]     = useState(false)
  const [nom, setNom]                         = useState('')
  const [description, setDescription]         = useState('')
  const [seuil, setSeuil]                     = useState(30)
  const [emailEtu, setEmailEtu]               = useState('')
  const [loading, setLoading]                 = useState(false)
  const [loadingAjout, setLoadingAjout]       = useState(false)
  const [loadingSeance, setLoadingSeance]     = useState<number | null>(null)
  const [msg, setMsg]                         = useState<{ text: string; type: 'success' | 'error' } | null>(null)
  const [msgEtu, setMsgEtu]                   = useState<{ text: string; type: 'success' | 'error' } | null>(null)
  // ── Stats ──
  const [showStats, setShowStats]                   = useState(false)
  const [etudiantsParCours, setEtudiantsParCours]   = useState<Record<number, number>>({})

  useEffect(() => {
    getMesCours().then(async (list) => {
      setCours(list)
      // Charge le nb d'étudiants pour chaque cours
      const map: Record<number, number> = {}
      await Promise.all(
        list.map(async (c) => {
          try {
            const etds = await getEtudiants(c.id)
            map[c.id] = etds.length
          } catch {
            map[c.id] = 0
          }
        })
      )
      setEtudiantsParCours(map)
    }).catch(console.error)

    getSeancesOuvertes().then(setSeancesOuvertes).catch(console.error)
  }, [])

  const filtered = useMemo(() =>
    cours.filter(c =>
      c.nom.toLowerCase().includes(search.toLowerCase()) ||
      c.description?.toLowerCase().includes(search.toLowerCase())
    ), [cours, search])

  const showMsg = (text: string, type: 'success' | 'error' = 'success') => {
    setMsg({ text, type })
    setTimeout(() => setMsg(null), 3000)
  }

  const openForm = (c?: Cours) => {
    if (c) {
      setEditCours(c); setNom(c.nom)
      setDescription(c.description ?? ''); setSeuil(c.seuilAbsence)
    } else {
      setEditCours(null); setNom(''); setDescription(''); setSeuil(30)
    }
    setShowForm(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (editCours) {
        const updated = await modifierCours(editCours.id, { nom, description, seuilAbsence: seuil })
        setCours(cours.map(c => c.id === updated.id ? updated : c))
        showMsg('Cours modifié avec succès')
      } else {
        const nouveau = await creerCours({ nom, description, seuilAbsence: seuil })
        setCours([...cours, nouveau])
        showMsg('Cours créé avec succès')
      }
      setShowForm(false)
    } catch {
      showMsg("Erreur lors de l'opération", 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirmDelete) return
    try {
      await supprimerCours(confirmDelete.id)
      setCours(cours.filter(c => c.id !== confirmDelete.id))
      setConfirmDelete(null)
      showMsg('Cours supprimé')
    } catch {
      showMsg('Erreur lors de la suppression', 'error')
    }
  }

  const handleOuvrirSeance = async (coursId: number) => {
    setLoadingSeance(coursId)
    try {
      const seance = await ouvrirSeance(coursId)
      setSeancesOuvertes(prev => [...prev, seance])
      navigate(`/seance/${seance.id}`, { state: { seance } })
    } catch {
      showMsg('Erreur ouverture séance', 'error')
      setLoadingSeance(null)
    }
  }

  const handleCloturerRapide = async (seanceId: number) => {
    try {
      await cloturerSeance(seanceId)
      setSeancesOuvertes(prev => prev.filter(s => s.id !== seanceId))
      showMsg('Séance clôturée')
    } catch {
      showMsg('Erreur lors de la clôture', 'error')
    }
  }

  const handleVoirEtudiants = async (c: Cours) => {
    setSelectedCours(c); setMsgEtu(null); setEmailEtu('')
    try {
      const list = await getEtudiants(c.id)
      setEtudiants(list)
      setShowEtudiants(true)
    } catch {
      showMsg('Erreur chargement étudiants', 'error')
    }
  }

  const handleAjouterEtu = async () => {
    if (!selectedCours || !emailEtu.trim()) return
    setLoadingAjout(true); setMsgEtu(null)
    try {
      await ajouterEtudiant(selectedCours.id, emailEtu)
      const list = await getEtudiants(selectedCours.id)
      setEtudiants(list); setEmailEtu('')
      setMsgEtu({ text: 'Étudiant ajouté avec succès', type: 'success' })
      setTimeout(() => setMsgEtu(null), 3000)
    } catch {
      setMsgEtu({ text: 'Étudiant introuvable ou déjà inscrit', type: 'error' })
      setTimeout(() => setMsgEtu(null), 3000)
    } finally {
      setLoadingAjout(false)
    }
  }

  const handleRetirerEtu = async (etudiantId: number) => {
    if (!selectedCours) return
    try {
      await retirerEtudiant(selectedCours.id, etudiantId)
      setEtudiants(etudiants.filter(e => e.id !== etudiantId))
      setMsgEtu({ text: 'Étudiant retiré', type: 'success' })
      setTimeout(() => setMsgEtu(null), 3000)
    } catch {
      setMsgEtu({ text: 'Erreur lors du retrait', type: 'error' })
      setTimeout(() => setMsgEtu(null), 3000)
    }
  }

  const mainMarginLeft = isMobile ? 0 : isTablet ? 72 : 240
  const mainPadding    = isMobile ? '16px 12px' : isTablet ? '20px 18px' : '24px 28px'

  const Overlay = ({ children }: { children: React.ReactNode }) => (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 50,
      backgroundColor: 'rgba(15,42,74,0.45)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: isMobile ? 12 : 16,
      overflowY: 'auto',
    }}>
      {children}
    </div>
  )

  const ModalCard = ({ children, maxWidth = 480 }: { children: React.ReactNode; maxWidth?: number }) => (
    <div style={{
      backgroundColor: C.surface,
      borderRadius: 12,
      width: '100%',
      maxWidth,
      border: `0.5px solid ${C.border}`,
      overflow: 'hidden',
      margin: isMobile ? '0' : undefined,
    }}>
      {children}
    </div>
  )

  const ModalHeader = ({ title, sub, onClose }: { title: string; sub?: string; onClose: () => void }) => (
    <div style={{
      padding: isMobile ? '16px 16px 12px' : '20px 24px 16px',
      borderBottom: `1px solid ${C.borderLight}`,
      display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
    }}>
      <div>
        <div style={{ fontSize: 15, fontWeight: 600, color: C.navy }}>{title}</div>
        {sub && <div style={{ fontSize: 12, color: C.textMuted, marginTop: 3 }}>{sub}</div>}
      </div>
      <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.textHint, display: 'flex', padding: 2 }}>
        <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  )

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

        {/* Toast */}
        {msg && (
          <div style={{
            marginBottom: 14, padding: '9px 14px', borderRadius: 8,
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

        {/* ── Page header ── */}
        <div style={{
          display: 'flex',
          alignItems: isMobile ? 'flex-start' : 'center',
          flexDirection: isMobile ? 'column' : 'row',
          justifyContent: 'space-between',
          marginBottom: 24, gap: isMobile ? 12 : 0,
        }}>
          <div>
            <div style={{ fontSize: 12, color: C.textMuted, marginBottom: 4 }}>
              Bonjour, {user?.nom}
            </div>
            <h1 style={{ fontSize: isMobile ? 17 : 20, fontWeight: 600, color: C.navy, margin: 0 }}>
              Tableau de bord
            </h1>
          </div>

          {/* Boutons header */}
          <div style={{
            display: 'flex', gap: 8,
            width: isMobile ? '100%' : 'auto',
          }}>
            {/* Bouton Statistiques */}
            <button
              onClick={() => setShowStats(true)}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 7,
                padding: '8px 14px', borderRadius: 8,
                fontSize: 13, fontWeight: 500,
                backgroundColor: C.accentLight, color: C.navy,
                border: `0.5px solid ${C.border}`,
                cursor: 'pointer', fontFamily: 'inherit',
                flex: isMobile ? 1 : 'unset',
                justifyContent: isMobile ? 'center' : 'flex-start',
              }}
            >
              <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
              </svg>
              {!isMobile && 'Statistiques'}
            </button>

            {/* Bouton Nouveau cours */}
            <button
              onClick={() => openForm()}
              style={{
                ...btnPrimary,
                flex: isMobile ? 1 : 'unset',
                justifyContent: isMobile ? 'center' : 'flex-start',
              }}
            >
              <svg width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
              Nouveau cours
            </button>
          </div>
        </div>

        {/* ── Metric cards ── */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)',
          gap: isMobile ? 10 : 14,
          marginBottom: 20,
        }}>
          <MetricCard value={cours.length} label="Cours actifs" badge="Ce semestre" badgeType="blue" />
          <MetricCard
            value={`${seancesOuvertes.length}`}
            label="Séances en cours"
            badge={seancesOuvertes.length > 0 ? 'Live' : undefined}
            badgeType="green"
          />
          <MetricCard
            value={cours.length > 0
              ? `${Math.round(cours.reduce((a, c) => a + c.seuilAbsence, 0) / cours.length)}%`
              : '—'
            }
            label="Seuil d'absence moyen"
            badge="Tous les cours"
            badgeType="blue"
          />
        </div>

        {/* ── Séances actives ── */}
        {seancesOuvertes.length > 0 && (
          <div style={{ ...card, marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#22c55e' }} />
              <SectionTitle>Séances en direct</SectionTitle>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {seancesOuvertes.map(s => (
                <div key={s.id} style={{
                  display: 'flex',
                  flexDirection: isMobile ? 'column' : 'row',
                  alignItems: isMobile ? 'flex-start' : 'center',
                  justifyContent: 'space-between',
                  padding: '11px 16px', borderRadius: 8,
                  backgroundColor: C.surfaceHov,
                  border: `0.5px solid ${C.border}`,
                  gap: isMobile ? 10 : 12,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, flex: 1 }}>
                    <div style={{ width: 9, height: 9, borderRadius: '50%', backgroundColor: '#22c55e', flexShrink: 0 }} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{
                        fontSize: 13, fontWeight: 500, color: C.navy,
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                      }}>
                        {s.coursNom}
                      </div>
                      <div style={{ fontSize: 11, color: C.textMuted, marginTop: 1 }}>
                        {s.nbPresents} présents · {s.nbAbsents} absents
                      </div>
                    </div>
                  </div>
                  <div style={{
                    display: 'flex', gap: 8, flexShrink: 0,
                    width: isMobile ? '100%' : 'auto',
                  }}>
                    <button
                      onClick={() => navigate(`/seance/${s.id}`, { state: { seance: s } })}
                      style={{ ...btnPrimary, flex: isMobile ? 1 : 'unset', justifyContent: 'center' }}
                    >
                      Rejoindre
                    </button>
                    <button
                      onClick={() => handleCloturerRapide(s.id)}
                      style={{ ...btnDanger, flex: isMobile ? 1 : 'unset', justifyContent: 'center', display: 'flex' }}
                    >
                      Terminer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Tableau des cours ── */}
        <div style={card}>
          <div style={{
            display: 'flex',
            flexDirection: isMobile ? 'column' : 'row',
            alignItems: isMobile ? 'flex-start' : 'center',
            justifyContent: 'space-between',
            marginBottom: 16, gap: 10,
          }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: C.navy }}>
              Mes cours
              <span style={{ marginLeft: 6, fontSize: 12, fontWeight: 400, color: C.textMuted }}>
                ({cours.length})
              </span>
            </div>
            <div style={{ position: 'relative', width: isMobile ? '100%' : 'auto' }}>
              <svg
                style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                width="13" height="13" fill="none" stroke={C.textHint} viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Rechercher un cours..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ ...inputStyle, paddingLeft: 30, width: isMobile ? '100%' : 210 }}
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div style={{ padding: '36px 20px', textAlign: 'center' }}>
              <div style={{ ...iconBox(C.accentLight), margin: '0 auto 12px', width: 48, height: 48, borderRadius: 12 }}>
                <svg width="22" height="22" fill="none" stroke={C.navy} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <div style={{ fontSize: 13, color: C.textMuted }}>
                {search ? `Aucun résultat pour "${search}"` : 'Aucun cours — créez votre premier cours'}
              </div>
            </div>
          ) : isMobile ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {filtered.map(c => {
                const seanceActive = seancesOuvertes.find(s => s.coursId === c.id)
                return (
                  <CoursCardMobile
                    key={c.id}
                    cours={c}
                    seanceActive={seanceActive}
                    loadingSeance={loadingSeance === c.id}
                    onOuvrirSeance={() => handleOuvrirSeance(c.id)}
                    onNavigate={() => navigate(`/seance/${seanceActive!.id}`, { state: { seance: seanceActive } })}
                    onVoirEtudiants={() => handleVoirEtudiants(c)}
                    onEdit={() => openForm(c)}
                    onDelete={() => setConfirmDelete(c)}
                  />
                )
              })}
            </div>
          ) : (
            <>
              <div style={{
                display: 'grid',
                gridTemplateColumns: isTablet ? '2fr 0.7fr 0.7fr auto' : '2fr 0.7fr 0.7fr 0.9fr auto',
                padding: '8px 14px', marginBottom: 4,
                backgroundColor: C.headerBg, borderRadius: 8,
              }}>
                {(isTablet
                  ? ['Cours', 'Seuil', 'Statut', 'Actions']
                  : ['Cours', 'Seuil', 'Statut', 'Séance', 'Actions']
                ).map(h => (
                  <span key={h} style={{
                    fontSize: 10, fontWeight: 600, color: C.textMuted,
                    textTransform: 'uppercase', letterSpacing: '0.05em',
                  }}>
                    {h}
                  </span>
                ))}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {filtered.map((c, idx) => {
                  const seanceActive = seancesOuvertes.find(s => s.coursId === c.id)
                  return (
                    <div
                      key={c.id}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: isTablet ? '2fr 0.7fr 0.7fr auto' : '2fr 0.7fr 0.7fr 0.9fr auto',
                        alignItems: 'center',
                        padding: '12px 14px',
                        borderBottom: idx < filtered.length - 1 ? `0.5px solid ${C.borderLight}` : 'none',
                        transition: 'background-color 0.12s',
                        cursor: 'default',
                      }}
                      onMouseEnter={e => e.currentTarget.style.backgroundColor = C.surfaceHov}
                      onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      {/* Nom */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                        <div style={{ ...iconBox(seanceActive ? C.navy : C.accentLight), borderRadius: 8 }}>
                          {seanceActive
                            ? <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#22c55e' }} />
                            : <svg width="15" height="15" fill="none" stroke={C.navy} viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                              </svg>
                          }
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{
                            fontSize: 13, fontWeight: 500, color: C.textPrimary,
                            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                          }}>
                            {c.nom}
                          </div>
                          {c.description && (
                            <div style={{
                              fontSize: 11, color: C.textMuted,
                              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: 1,
                            }}>
                              {c.description}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Seuil */}
                      <span style={pill(C.amberBg, C.amber)}>{c.seuilAbsence}%</span>

                      {/* Statut */}
                      {seanceActive
                        ? <span style={{ ...pill(C.greenBg, C.green), gap: 4 }}>
                            <div style={{ width: 5, height: 5, borderRadius: '50%', backgroundColor: '#22c55e' }} />
                            Live
                          </span>
                        : <span style={pill('#f1f4f8', C.textMuted)}>Inactif</span>
                      }

                      {/* Séance */}
                      {!isTablet && (
                        seanceActive
                          ? <button
                              onClick={() => navigate(`/seance/${seanceActive.id}`, { state: { seance: seanceActive } })}
                              style={{ ...btnPrimary, padding: '5px 12px', fontSize: 12 }}
                            >
                              Rejoindre
                            </button>
                          : <button
                              onClick={() => handleOuvrirSeance(c.id)}
                              disabled={loadingSeance === c.id}
                              style={{ ...btnPrimary, padding: '5px 12px', fontSize: 12, opacity: loadingSeance === c.id ? 0.6 : 1 }}
                            >
                              {loadingSeance === c.id
                                ? <div style={{ width: 9, height: 9, borderRadius: '50%', border: '1.5px solid rgba(255,255,255,0.35)', borderTopColor: '#fff', animation: 'spin 0.6s linear infinite' }} />
                                : <svg width="10" height="10" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                              }
                              Séance
                            </button>
                      )}

                      {/* Actions */}
                      <div style={{ display: 'flex', gap: 2 }}>
                        {isTablet && (
                          seanceActive
                            ? <ActionIconBtn
                                onClick={() => navigate(`/seance/${seanceActive.id}`, { state: { seance: seanceActive } })}
                                title="Rejoindre" hoverBg={C.greenBg} hoverColor={C.green}
                              >
                                <svg width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                              </ActionIconBtn>
                            : <ActionIconBtn
                                onClick={() => handleOuvrirSeance(c.id)}
                                title="Ouvrir une séance" hoverBg={C.accentLight} hoverColor={C.navy}
                              >
                                <svg width="13" height="13" fill="currentColor" viewBox="0 0 24 24">
                                  <path d="M8 5v14l11-7z" />
                                </svg>
                              </ActionIconBtn>
                        )}
                        <ActionIconBtn
                          onClick={() => handleVoirEtudiants(c)}
                          title="Gérer les étudiants" hoverBg={C.accentLight} hoverColor={C.navy}
                        >
                          <svg width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                        </ActionIconBtn>
                        <ActionIconBtn
                          onClick={() => openForm(c)}
                          title="Modifier" hoverBg="#e0e7f0" hoverColor={C.navyMid}
                        >
                          <svg width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </ActionIconBtn>
                        <ActionIconBtn
                          onClick={() => setConfirmDelete(c)}
                          title="Supprimer" hoverBg={C.redBg} hoverColor={C.red}
                        >
                          <svg width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </ActionIconBtn>
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          )}

          {filtered.length > 0 && (
            <div style={{
              borderTop: `0.5px solid ${C.borderLight}`,
              marginTop: 4, paddingTop: 12,
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
              <span style={{ fontSize: 11, color: C.textHint }}>
                {filtered.length} cours affiché{filtered.length > 1 ? 's' : ''}
              </span>
            </div>
          )}
        </div>
      </main>

      {/* ══ Modal : Créer / Modifier ══ */}
      {showForm && (
        <Overlay>
          <ModalCard>
            <ModalHeader
              title={editCours ? 'Modifier le cours' : 'Nouveau cours'}
              sub={editCours ? 'Modifiez les informations du cours' : 'Remplissez les informations'}
              onClose={() => setShowForm(false)}
            />
            <form onSubmit={handleSubmit} style={{ padding: isMobile ? '16px' : '20px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={labelStyle}>Nom du cours *</label>
                <input
                  type="text" value={nom} onChange={e => setNom(e.target.value)}
                  placeholder="ex: Algorithmique L2" required autoFocus style={inputStyle}
                  onFocus={e => { e.target.style.borderColor = C.accent; e.target.style.boxShadow = `0 0 0 3px ${C.accentLight}` }}
                  onBlur={e => { e.target.style.borderColor = C.border; e.target.style.boxShadow = 'none' }}
                />
              </div>
              <div>
                <label style={labelStyle}>Description</label>
                <input
                  type="text" value={description} onChange={e => setDescription(e.target.value)}
                  placeholder="Optionnel" style={inputStyle}
                  onFocus={e => { e.target.style.borderColor = C.accent; e.target.style.boxShadow = `0 0 0 3px ${C.accentLight}` }}
                  onBlur={e => { e.target.style.borderColor = C.border; e.target.style.boxShadow = 'none' }}
                />
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <label style={{ ...labelStyle, marginBottom: 0 }}>Seuil d'absence</label>
                  <span style={{ fontSize: 18, fontWeight: 600, color: C.navy }}>{seuil}%</span>
                </div>
                <input
                  type="range" min={0} max={100} step={5} value={seuil}
                  onChange={e => setSeuil(Number(e.target.value))}
                  style={{ width: '100%', accentColor: C.navy, cursor: 'pointer' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: C.textHint, marginTop: 3 }}>
                  <span>0%</span><span>50%</span><span>100%</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
                <button
                  type="submit" disabled={loading}
                  style={{ ...btnPrimary, flex: 1, justifyContent: 'center', padding: '10px', opacity: loading ? 0.7 : 1 }}
                >
                  {loading && (
                    <div style={{ width: 10, height: 10, borderRadius: '50%', border: '1.5px solid rgba(255,255,255,0.35)', borderTopColor: '#fff', animation: 'spin 0.6s linear infinite' }} />
                  )}
                  {editCours ? 'Enregistrer' : 'Créer le cours'}
                </button>
                <button type="button" onClick={() => setShowForm(false)} style={{ ...btnGhost, padding: '10px 20px' }}>
                  Annuler
                </button>
              </div>
            </form>
          </ModalCard>
        </Overlay>
      )}

      {/* ══ Modal : Supprimer ══ */}
      {confirmDelete && (
        <Overlay>
          <ModalCard maxWidth={400}>
            <div style={{ padding: isMobile ? 20 : 28, textAlign: 'center' }}>
              <div style={{ ...iconBox(C.redBg), width: 48, height: 48, borderRadius: 12, margin: '0 auto 14px' }}>
                <svg width="20" height="20" fill="none" stroke={C.red} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </div>
              <div style={{ fontSize: 15, fontWeight: 600, color: C.navy, marginBottom: 8 }}>
                Supprimer ce cours ?
              </div>
              <div style={{ fontSize: 13, color: C.textMuted, lineHeight: 1.6, marginBottom: 22 }}>
                <span style={{ color: C.textPrimary, fontWeight: 500 }}>"{confirmDelete.nom}"</span>{' '}
                et toutes ses séances seront supprimées définitivement.
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  onClick={handleDelete}
                  style={{ ...btnDanger, flex: 1, padding: '9px', justifyContent: 'center', display: 'flex' }}
                >
                  Supprimer
                </button>
                <button onClick={() => setConfirmDelete(null)} style={{ ...btnGhost, flex: 1, padding: '9px' }}>
                  Annuler
                </button>
              </div>
            </div>
          </ModalCard>
        </Overlay>
      )}

      {/* ══ Modal : Étudiants ══ */}
      {showEtudiants && selectedCours && (
        <Overlay>
          <div style={{
            backgroundColor: C.surface, borderRadius: 12, width: '100%', maxWidth: 480,
            border: `0.5px solid ${C.border}`, display: 'flex', flexDirection: 'column',
            maxHeight: isMobile ? '95vh' : '85vh', overflow: 'hidden',
          }}>
            <ModalHeader
              title={selectedCours.nom}
              sub={`${etudiants.length} étudiant${etudiants.length > 1 ? 's' : ''} inscrit${etudiants.length > 1 ? 's' : ''}`}
              onClose={() => { setShowEtudiants(false); setMsgEtu(null); setEmailEtu('') }}
            />
            <div style={{ padding: isMobile ? '12px 16px' : '14px 24px', borderBottom: `0.5px solid ${C.borderLight}` }}>
              <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: 8 }}>
                <input
                  type="email" placeholder="Email de l'étudiant" value={emailEtu}
                  onChange={e => setEmailEtu(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAjouterEtu()}
                  disabled={loadingAjout}
                  style={{ ...inputStyle, flex: 1, width: isMobile ? '100%' : 'auto' }}
                  onFocus={e => { e.target.style.borderColor = C.accent }}
                  onBlur={e => { e.target.style.borderColor = C.border }}
                />
                <button
                  onClick={handleAjouterEtu} disabled={loadingAjout}
                  style={{ ...btnPrimary, opacity: loadingAjout ? 0.6 : 1, minWidth: isMobile ? 'unset' : 80, justifyContent: 'center', width: isMobile ? '100%' : 'auto' }}
                >
                  {loadingAjout
                    ? <div style={{ width: 10, height: 10, borderRadius: '50%', border: '1.5px solid rgba(255,255,255,0.35)', borderTopColor: '#fff', animation: 'spin 0.6s linear infinite' }} />
                    : 'Ajouter'
                  }
                </button>
              </div>
              {msgEtu && (
                <div style={{
                  marginTop: 10, padding: '7px 12px', borderRadius: 7, fontSize: 12,
                  backgroundColor: msgEtu.type === 'success' ? C.greenBg : C.redBg,
                  border: `0.5px solid ${msgEtu.type === 'success' ? '#b0d9c4' : '#f5c0c0'}`,
                  color: msgEtu.type === 'success' ? C.green : C.red,
                }}>
                  {msgEtu.text}
                </div>
              )}
            </div>
            <div style={{ overflowY: 'auto', flex: 1 }}>
              {etudiants.length === 0 ? (
                <div style={{ padding: '36px 20px', textAlign: 'center' }}>
                  <div style={{ ...iconBox(C.accentLight), width: 44, height: 44, borderRadius: 10, margin: '0 auto 12px' }}>
                    <svg width="19" height="19" fill="none" stroke={C.navy} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <div style={{ fontSize: 13, color: C.textMuted, fontWeight: 500 }}>Aucun étudiant inscrit</div>
                  <div style={{ fontSize: 11, color: C.textHint, marginTop: 4 }}>Ajoutez des étudiants via leur email</div>
                </div>
              ) : (
                etudiants.map((e, idx) => (
                  <EtudiantRow
                    key={e.id} etudiant={e}
                    isLast={idx === etudiants.length - 1}
                    onRetirer={() => handleRetirerEtu(e.id)}
                  />
                ))
              )}
            </div>
            <div style={{ padding: isMobile ? '10px 16px' : '10px 24px', borderTop: `0.5px solid ${C.borderLight}` }}>
              <div style={{ fontSize: 11, color: C.textHint, textAlign: 'center' }}>
                {isMobile ? 'Appuyez sur le bouton pour retirer un étudiant' : 'Survolez un étudiant pour le retirer du cours'}
              </div>
            </div>
          </div>
        </Overlay>
      )}

      {/* ══ Modal : Statistiques ══ */}
      {showStats && (
        <StatsModalProf
          cours={cours}
          seancesOuvertes={seancesOuvertes}
          etudiantsParCours={etudiantsParCours}
          onClose={() => setShowStats(false)}
          isMobile={isMobile}
        />
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}