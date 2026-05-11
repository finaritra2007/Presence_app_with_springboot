import { useState } from 'react'
import type { Cours } from '../types/cours'
import type { SeanceResponse } from '../types/seance'

const C = {
  navy:        '#0f2a4a',
  accent:      '#4a9fd4',
  accentLight: '#e0eaf7',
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
  amber:       '#7a4e00',
  amberBg:     '#fef3e0',
  red:         '#8b2020',
  redBg:       '#fde8e8',
} as const

// Palette de couleurs pour les cours
const COLORS = [
  '#4a9fd4', '#22c55e', '#f59e0b', '#8b5cf6',
  '#ef4444', '#06b6d4', '#ec4899', '#14b8a6',
  '#f97316', '#6366f1',
]

// ─── Pie Chart ────────────────────────────────────────────────────────────────
function PieChart({
  data,
  title,
  centerLabel = 'total',
}: {
  data: { label: string; value: number; color: string }[]
  title: string
  centerLabel?: string
}) {
  const [hovered, setHovered] = useState<number | null>(null)
  const total = data.reduce((s, d) => s + d.value, 0)

  return (
    <div style={{
      backgroundColor: C.surface,
      borderRadius: 12,
      border: `0.5px solid ${C.border}`,
      padding: '20px 24px',
      display: 'flex',
      flexDirection: 'column',
      gap: 20,
    }}>
      {/* Titre section */}
      <div style={{
        fontSize: 10, fontWeight: 600, color: C.textMuted,
        textTransform: 'uppercase', letterSpacing: '0.06em',
      }}>
        {title}
      </div>

      {total === 0 ? (
        <div style={{
          textAlign: 'center', color: C.textHint,
          fontSize: 13, padding: '32px 0',
        }}>
          Aucune donnée
        </div>
      ) : (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 24,
        }}>
          {/* SVG Donut */}
          <DonutChart
            data={data}
            total={total}
            hovered={hovered}
            setHovered={setHovered}
            centerLabel={centerLabel}
            size={220}
            radius={90}
            innerRadius={54}
          />

          {/* Légende */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            width: '100%',
          }}>
            {data.map((d, i) => (
              <LegendRow
                key={i}
                item={d}
                index={i}
                total={total}
                hovered={hovered}
                setHovered={setHovered}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Donut SVG ────────────────────────────────────────────────────────────────
function DonutChart({
  data, total, hovered, setHovered,
  centerLabel, size, radius, innerRadius,
}: {
  data: { label: string; value: number; color: string }[]
  total: number
  hovered: number | null
  setHovered: (i: number | null) => void
  centerLabel: string
  size: number
  radius: number
  innerRadius: number
}) {
  const cx = size / 2
  const cy = size / 2
  let cumulative = 0

  const slices = data.map(d => {
    const startAngle = (cumulative / total) * 2 * Math.PI - Math.PI / 2
    cumulative += d.value
    const endAngle = (cumulative / total) * 2 * Math.PI - Math.PI / 2
    const x1  = cx + radius * Math.cos(startAngle)
    const y1  = cy + radius * Math.sin(startAngle)
    const x2  = cx + radius * Math.cos(endAngle)
    const y2  = cy + radius * Math.sin(endAngle)
    const xi1 = cx + innerRadius * Math.cos(startAngle)
    const yi1 = cy + innerRadius * Math.sin(startAngle)
    const xi2 = cx + innerRadius * Math.cos(endAngle)
    const yi2 = cy + innerRadius * Math.sin(endAngle)
    const largeArc = (d.value / total) > 0.5 ? 1 : 0
    const path = [
      `M ${x1} ${y1}`,
      `A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`,
      `L ${xi2} ${yi2}`,
      `A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${xi1} ${yi1}`,
      'Z',
    ].join(' ')
    return { ...d, path }
  })

  const displayValue = hovered !== null ? data[hovered].value : total
  const displayLabel = hovered !== null ? data[hovered].label : centerLabel

  return (
    <svg width={size} height={size} style={{ overflow: 'visible' }}>
      {slices.map((s, i) => (
        <path
          key={i}
          d={s.path}
          fill={s.color}
          stroke="#fff"
          strokeWidth={3}
          opacity={hovered === null || hovered === i ? 1 : 0.35}
          style={{
            cursor: 'pointer',
            transform: hovered === i ? 'scale(1.06)' : 'scale(1)',
            transformOrigin: `${cx}px ${cy}px`,
            transition: 'all 0.2s ease',
            filter: hovered === i ? `drop-shadow(0 4px 8px ${s.color}60)` : 'none',
          }}
          onMouseEnter={() => setHovered(i)}
          onMouseLeave={() => setHovered(null)}
        />
      ))}
      {/* Texte centre */}
      <text
        x={cx} y={cy - 10}
        textAnchor="middle"
        fontSize={26}
        fontWeight={700}
        fill={C.textPrimary}
        style={{ fontFamily: 'inherit' }}
      >
        {displayValue}
      </text>
      <text
        x={cx} y={cy + 12}
        textAnchor="middle"
        fontSize={11}
        fill={C.textMuted}
        style={{ fontFamily: 'inherit' }}
      >
        {displayLabel}
      </text>
    </svg>
  )
}

// ─── Legend Row ───────────────────────────────────────────────────────────────
function LegendRow({
  item, index, total, hovered, setHovered,
}: {
  item: { label: string; value: number; color: string }
  index: number
  total: number
  hovered: number | null
  setHovered: (i: number | null) => void
}) {
  const pct = total > 0 ? Math.round((item.value / total) * 100) : 0

  return (
    <div
      onMouseEnter={() => setHovered(index)}
      onMouseLeave={() => setHovered(null)}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '9px 14px',
        borderRadius: 8,
        backgroundColor: hovered === index ? item.color + '15' : C.headerBg,
        border: `0.5px solid ${hovered === index ? item.color + '60' : C.border}`,
        cursor: 'pointer',
        transition: 'all 0.15s ease',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1 }}>
        <div style={{
          width: 11, height: 11, borderRadius: 3,
          backgroundColor: item.color, flexShrink: 0,
        }} />
        <span style={{
          fontSize: 12, fontWeight: 500, color: C.textPrimary,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>
          {item.label}
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
        {/* Barre mini */}
        <div style={{
          width: 60, height: 5, borderRadius: 99,
          backgroundColor: C.borderLight, overflow: 'hidden',
        }}>
          <div style={{
            height: '100%',
            width: `${pct}%`,
            borderRadius: 99,
            backgroundColor: item.color,
            transition: 'width 0.3s ease',
          }} />
        </div>
        <span style={{ fontSize: 14, fontWeight: 700, color: item.color, minWidth: 24, textAlign: 'right' }}>
          {item.value}
        </span>
        <span style={{
          fontSize: 11, color: C.textMuted,
          minWidth: 30, textAlign: 'right',
        }}>
          {pct}%
        </span>
      </div>
    </div>
  )
}

// ─── Props ────────────────────────────────────────────────────────────────────
interface StatsModalProfProps {
  cours: Cours[]
  seancesOuvertes: SeanceResponse[]
  etudiantsParCours: Record<number, number>
  onClose: () => void
  isMobile?: boolean
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function StatsModalProf({
  cours,
  seancesOuvertes,
  etudiantsParCours,
  onClose,
  isMobile = false,
}: StatsModalProfProps) {

  const totalEtudiants = Object.values(etudiantsParCours).reduce((a, b) => a + b, 0)

  // Pie 1 — Séances
  const seancePieData = [
    {
      label: 'En cours',
      value: seancesOuvertes.length,
      color: '#22c55e',
    },
    {
      label: 'Inactives',
      value: Math.max(cours.length - seancesOuvertes.length, 0),
      color: '#94b8d4',
    },
  ]

  // Pie 2 — Étudiants par cours
  const etudiantsPieData = cours.map((c, i) => ({
    label: c.nom,
    value: etudiantsParCours[c.id] ?? 0,
    color: COLORS[i % COLORS.length],
  }))

  // Métriques
  const metrics = [
    { label: 'Cours',         value: cours.length,            color: C.navy    },
    { label: 'Séances live',  value: seancesOuvertes.length,  color: '#22c55e' },
    { label: 'Étudiants',     value: totalEtudiants,          color: C.accent  },
    {
      label: 'Seuil moy.',
      value: cours.length > 0
        ? `${Math.round(cours.reduce((a, c) => a + c.seuilAbsence, 0) / cours.length)}%`
        : '—',
      color: C.amber,
    },
  ]

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      backgroundColor: 'rgba(15,42,74,0.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: isMobile ? 8 : 24,
      overflowY: 'auto',
    }}>
      <div style={{
        backgroundColor: C.headerBg,
        borderRadius: 16,
        width: '100%',
        maxWidth: 860,
        maxHeight: isMobile ? '98vh' : '92vh',
        overflowY: 'auto',
        border: `0.5px solid ${C.border}`,
        boxShadow: '0 32px 80px rgba(0,0,0,0.22)',
        display: 'flex',
        flexDirection: 'column',
      }}>

        {/* ── Header ─────────────────────────────────────────────────────── */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: isMobile ? '14px 16px' : '20px 28px',
          borderBottom: `0.5px solid ${C.borderLight}`,
          backgroundColor: C.surface,
          borderRadius: '16px 16px 0 0',
          position: 'sticky', top: 0, zIndex: 1,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 38, height: 38, borderRadius: 10,
              backgroundColor: C.accentLight,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <svg width="18" height="18" fill="none" stroke={C.accent} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
              </svg>
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: C.navy }}>
                Statistiques
              </div>
              <div style={{ fontSize: 12, color: C.textMuted, marginTop: 1 }}>
                Vue globale de vos cours et séances
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 32, height: 32, borderRadius: 8,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: C.headerBg, border: `0.5px solid ${C.border}`,
              cursor: 'pointer', color: C.textMuted,
            }}
          >
            <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* ── Métriques ──────────────────────────────────────────────────── */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? 'repeat(2,1fr)' : 'repeat(4,1fr)',
          gap: 12,
          padding: isMobile ? '14px 12px' : '20px 28px',
        }}>
          {metrics.map(m => (
            <div key={m.label} style={{
              backgroundColor: C.surface,
              borderRadius: 10,
              border: `0.5px solid ${C.border}`,
              padding: isMobile ? '12px 14px' : '16px 20px',
            }}>
              <div style={{
                fontSize: 26, fontWeight: 700,
                color: m.color, letterSpacing: '-0.5px',
              }}>
                {m.value}
              </div>
              <div style={{ fontSize: 11, color: C.textMuted, marginTop: 4, fontWeight: 500 }}>
                {m.label}
              </div>
            </div>
          ))}
        </div>

        {/* ── Charts — empilés ───────────────────────────────────────────── */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          padding: isMobile ? '0 12px 16px' : '0 28px 28px',
        }}>

          {/* Pie 1 — Séances statut */}
          <PieChart
            data={seancePieData}
            title="Séances — statut"
            centerLabel="cours"
          />

          {/* Pie 2 — Étudiants par cours */}
          <PieChart
            data={etudiantsPieData}
            title="Étudiants par cours"
            centerLabel="étudiants"
          />

        </div>
      </div>
    </div>
  )
}