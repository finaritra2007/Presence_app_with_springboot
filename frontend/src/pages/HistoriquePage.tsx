import { useState, useEffect, useMemo, useCallback } from 'react'
import { getMesCours } from '../api/cours'
import { getSeancesByCours } from '../api/seance'
import { getPresencesParSeance } from '../api/presence'
import type { Cours } from '../types/cours'
import type { SeanceResponse } from '../types/seance'
import type { PresenceResponse } from '../types/presence'
import Sidebar from '../components/Sidebar'
import { useBreakpoint } from '../hooks/useBreakpoint'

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
  amberBg:     '#fef3e0',
  amber:       '#7a4e00',
} as const

const PAGE_SIZE = 10

const card: React.CSSProperties = {
  backgroundColor: '#ffffff',
  borderRadius: 10,
  border: '0.5px solid #d0d5de',
  overflow: 'hidden',
}

// ─── Toast ────────────────────────────────────────────────────────────────────
type ToastType = 'error' | 'success' | 'info'
interface Toast { id: number; message: string; type: ToastType }

function ToastContainer({ toasts, onRemove }: { toasts: Toast[]; onRemove: (id: number) => void }) {
  return (
    <div style={{
      position: 'fixed', bottom: 20, right: 20,
      display: 'flex', flexDirection: 'column', gap: 8,
      zIndex: 9999, pointerEvents: 'none',
    }}>
      {toasts.map(t => (
        <div
          key={t.id}
          onClick={() => onRemove(t.id)}
          style={{
            pointerEvents: 'all',
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 14px', borderRadius: 9,
            backgroundColor: t.type === 'error' ? C.redBg : t.type === 'success' ? C.greenBg : C.accentLight,
            border: '0.5px solid ' + (t.type === 'error' ? '#f5c0c0' : t.type === 'success' ? '#b0d9c4' : C.border),
            color: t.type === 'error' ? C.red : t.type === 'success' ? C.green : C.navy,
            fontSize: 12, fontWeight: 500,
            boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
            cursor: 'pointer',
            animation: 'slideIn 0.2s ease',
            maxWidth: 320,
          }}
        >
          <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {t.type === 'error'
              ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              : t.type === 'success'
              ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            }
          </svg>
          {t.message}
        </div>
      ))}
    </div>
  )
}

function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([])
  let counter = 0
  const showMsg = useCallback((message: string, type: ToastType = 'info', duration = 4000) => {
    const id = Date.now() + counter++
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), duration)
  }, [])
  const removeToast = useCallback((id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])
  return { toasts, showMsg, removeToast }
}

// ─── Date formatters ──────────────────────────────────────────────────────────
const formatDate = (dateStr: string) =>
  new Date(dateStr).toLocaleDateString('fr-FR', {
    day: '2-digit', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })

const formatDateShort = (dateStr: string) =>
  new Date(dateStr).toLocaleDateString('fr-FR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })

const formatDateMobile = (dateStr: string) =>
  new Date(dateStr).toLocaleDateString('fr-FR', {
    day: '2-digit', month: '2-digit', year: '2-digit',
    hour: '2-digit', minute: '2-digit',
  })

// ─── Lib loaders ──────────────────────────────────────────────────────────────
function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) { resolve(); return }
    const s = document.createElement('script')
    s.src = src; s.onload = () => resolve(); s.onerror = reject
    document.head.appendChild(s)
  })
}

async function ensureLibs() {
  await loadScript('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js')
  await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js')
  await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js')
}

// ─── Export Excel ─────────────────────────────────────────────────────────────
function doExportExcel(seance: SeanceResponse, coursNom: string, presences: PresenceResponse[]) {
  const XLSX = (window as any).XLSX
  const total = seance.nbPresents + seance.nbAbsents
  const taux = total > 0 ? Math.round((seance.nbPresents / total) * 100) + '%' : '—'
  const rows = [
    ['Cours', coursNom], ['Date', formatDateShort(seance.dateHeureDebut)],
    ['Présents', seance.nbPresents], ['Absents', seance.nbAbsents],
    ['Taux de présence', taux], [],
    ['#', 'Nom', 'Email', 'Mode'],
    ...presences.map((p, i) => [i + 1, p.etudiantNom, p.etudiantEmail, p.mode]),
  ]
  const ws = XLSX.utils.aoa_to_sheet(rows)
  ws['!cols'] = [{ wch: 4 }, { wch: 30 }, { wch: 34 }, { wch: 12 }]
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Présences')
  XLSX.writeFile(wb, `presences_${coursNom.replace(/\s+/g, '_')}_${new Date(seance.dateHeureDebut).toISOString().slice(0, 10)}.xlsx`)
}

// ─── Export PDF ───────────────────────────────────────────────────────────────
function doExportPdf(seance: SeanceResponse, coursNom: string, presences: PresenceResponse[]) {
  const { jsPDF } = (window as any).jspdf
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const total = seance.nbPresents + seance.nbAbsents
  const taux = total > 0 ? Math.round((seance.nbPresents / total) * 100) + '%' : '—'
  doc.setFillColor(15, 42, 74); doc.rect(0, 0, 210, 30, 'F')
  doc.setTextColor(255, 255, 255); doc.setFontSize(15); doc.setFont('helvetica', 'bold')
  doc.text('Liste de présences', 14, 13)
  doc.setFontSize(9); doc.setFont('helvetica', 'normal')
  doc.text(`Cours : ${coursNom}`, 14, 21)
  doc.text(`Date : ${formatDateShort(seance.dateHeureDebut)}`, 14, 27)
  doc.setTextColor(30, 45, 61); doc.setFontSize(10)
  doc.text(`Présents : ${seance.nbPresents}   Absents : ${seance.nbAbsents}   Taux : ${taux}`, 14, 38)
  ;(doc as any).autoTable({
    head: [['#', 'Nom', 'Email', 'Mode']],
    body: presences.map((p, i) => [i + 1, p.etudiantNom, p.etudiantEmail, p.mode]),
    startY: 44,
    styles: { fontSize: 9, cellPadding: 3, font: 'helvetica' },
    headStyles: { fillColor: [15, 42, 74], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [242, 244, 248] },
    columnStyles: { 0: { cellWidth: 10, halign: 'center' as const }, 1: { cellWidth: 52 }, 2: { cellWidth: 68 }, 3: { cellWidth: 22, halign: 'center' as const } },
    margin: { left: 14, right: 14 },
  })
  const pageCount = (doc as any).internal.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i); doc.setFontSize(8); doc.setTextColor(154, 165, 180)
    doc.text(`Page ${i}/${pageCount} — PresenceApp`, 14, 292)
    doc.text(new Date().toLocaleDateString('fr-FR'), 196, 292, { align: 'right' as const })
  }
  doc.save(`presences_${coursNom.replace(/\s+/g, '_')}_${new Date(seance.dateHeureDebut).toISOString().slice(0, 10)}.pdf`)
}

// ─── ExportButtons ────────────────────────────────────────────────────────────
function ExportButtons({ seance, coursNom, cachedPresences, showMsg }: {
  seance: SeanceResponse; coursNom: string
  cachedPresences?: PresenceResponse[]
  showMsg: (msg: string, type: ToastType) => void
}) {
  const [loadingXlsx, setLoadingXlsx] = useState(false)
  const [loadingPdf, setLoadingPdf] = useState(false)

  const handle = async (type: 'xlsx' | 'pdf') => {
    type === 'xlsx' ? setLoadingXlsx(true) : setLoadingPdf(true)
    try {
      await ensureLibs()
      const presences = cachedPresences ?? await getPresencesParSeance(seance.id)
      type === 'xlsx' ? doExportExcel(seance, coursNom, presences) : doExportPdf(seance, coursNom, presences)
      showMsg(`Export ${type.toUpperCase()} réussi`, 'success')
    } catch {
      showMsg(`Échec de l'export ${type.toUpperCase()}`, 'error')
    } finally {
      type === 'xlsx' ? setLoadingXlsx(false) : setLoadingPdf(false)
    }
  }

  const btn = (type: 'xlsx' | 'pdf'): React.CSSProperties => ({
    display: 'inline-flex', alignItems: 'center', gap: 5,
    padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 500,
    cursor: 'pointer', fontFamily: 'inherit', border: 'none',
    backgroundColor: type === 'xlsx' ? '#e6f4ec' : C.redBg,
    color: type === 'xlsx' ? C.green : C.red,
    opacity: (type === 'xlsx' ? loadingXlsx : loadingPdf) ? 0.6 : 1,
  })

  const spinner = (color: string) => (
    <div style={{
      width: 10, height: 10, borderRadius: '50%',
      border: `1.5px solid ${color}44`, borderTopColor: color,
      animation: 'spin 0.6s linear infinite',
    }} />
  )

  return (
    <div style={{ display: 'flex', gap: 6 }}>
      <button onClick={e => { e.stopPropagation(); handle('xlsx') }} disabled={loadingXlsx} style={btn('xlsx')} title="Excel">
        {loadingXlsx ? spinner(C.green) : (
          <svg width="11" height="11" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        )}
        Excel
      </button>
      <button onClick={e => { e.stopPropagation(); handle('pdf') }} disabled={loadingPdf} style={btn('pdf')} title="PDF">
        {loadingPdf ? spinner(C.red) : (
          <svg width="11" height="11" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
        )}
        PDF
      </button>
    </div>
  )
}

// ─── CoursItem ────────────────────────────────────────────────────────────────
function CoursItem({ cours, selected, onClick }: {
  cours: Cours; selected: boolean; onClick: () => void
}) {
  const [hov, setHov] = useState(false)
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        width: '100%', display: 'flex', alignItems: 'center',
        gap: 12, padding: '11px 16px', textAlign: 'left',
        background: selected ? C.accentLight : hov ? C.surfaceHov : 'transparent',
        border: 'none',
        borderLeft: selected ? `3px solid ${C.navy}` : '3px solid transparent',
        borderBottom: `0.5px solid ${C.borderLight}`,
        cursor: 'pointer', fontFamily: 'inherit', transition: 'background-color 0.1s',
      }}
    >
      <div style={{
        width: 34, height: 34, borderRadius: 8, flexShrink: 0,
        backgroundColor: selected ? C.navy : C.headerBg,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <svg width="15" height="15" fill="none" stroke={selected ? '#fff' : C.textMuted} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
            d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 13, fontWeight: selected ? 500 : 400,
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
        <svg width="13" height="13" fill="none" stroke={C.navy} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      )}
    </button>
  )
}

// ─── SeanceCard (accordéon) ───────────────────────────────────────────────────
function SeanceCard({ seance, index, coursNom, isMobile, cachedPresences, showMsg }: {
  seance: SeanceResponse; index: number; coursNom: string; isMobile: boolean
  cachedPresences?: PresenceResponse[]
  showMsg: (msg: string, type: ToastType) => void
}) {
  const [expanded, setExpanded] = useState(false)
  const [hov, setHov] = useState(false)

  const total     = seance.nbPresents + seance.nbAbsents
  const taux      = total > 0 ? Math.round((seance.nbPresents / total) * 100) : null
  const tauxColor = taux === null ? C.textHint : taux >= 80 ? C.green : taux >= 60 ? C.amber : C.red
  const tauxBg    = taux === null ? C.headerBg : taux >= 80 ? C.greenBg : taux >= 60 ? C.amberBg : C.redBg

  const hasDetails = taux !== null || seance.rapportIa

  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        ...card,
        backgroundColor: hov ? C.surfaceHov : C.surface,
        transition: 'background-color 0.12s',
      }}
    >
      {/* ── Header compact (toujours visible) ─────────────────────────────── */}
      <div
        onClick={() => hasDetails && setExpanded(e => !e)}
        style={{
          padding: isMobile ? '10px 12px' : '10px 18px',
          display: 'flex',
          alignItems: 'center',
          gap: isMobile ? 8 : 12,
          cursor: hasDetails ? 'pointer' : 'default',
          userSelect: 'none',
        }}
      >
        {/* Numéro */}
        <div style={{
          width: 26, height: 26, borderRadius: 6,
          backgroundColor: C.navy, color: '#fff',
          fontSize: 11, fontWeight: 600,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          {index + 1}
        </div>

        {/* Infos centrales */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Ligne 1 : date + statut */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            flexWrap: 'wrap',
          }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 5,
              fontSize: 12, fontWeight: 500, color: C.textPrimary,
            }}>
              <svg width="12" height="12" fill="none" stroke={C.textMuted} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {isMobile ? formatDateMobile(seance.dateHeureDebut) : formatDate(seance.dateHeureDebut)}
            </div>
            <span style={{
              fontSize: 10, fontWeight: 500,
              color: seance.ouverte ? C.green : C.textMuted,
              backgroundColor: seance.ouverte ? C.greenBg : C.headerBg,
              padding: '1px 7px', borderRadius: 5,
              border: '0.5px solid ' + (seance.ouverte ? '#b0d9c4' : C.borderLight),
            }}>
              {seance.ouverte ? 'En cours' : 'Terminée'}
            </span>
          </div>

          {/* Ligne 2 : compteurs inline */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            marginTop: 4,
          }}>
            {/* Présents */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 4,
              fontSize: 11, color: C.green,
            }}>
              <svg width="11" height="11" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
              <span style={{ fontWeight: 600 }}>{seance.nbPresents}</span>
              {!isMobile && <span style={{ color: C.textHint, fontWeight: 400 }}>présent{seance.nbPresents > 1 ? 's' : ''}</span>}
            </div>

            {/* Absents */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 4,
              fontSize: 11, color: seance.nbAbsents > 0 ? C.red : C.textHint,
            }}>
              <svg width="11" height="11" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
              <span style={{ fontWeight: 600 }}>{seance.nbAbsents}</span>
              {!isMobile && <span style={{ color: C.textHint, fontWeight: 400 }}>absent{seance.nbAbsents > 1 ? 's' : ''}</span>}
            </div>

            {/* Taux mini */}
            {taux !== null && (
              <span style={{
                fontSize: 10, fontWeight: 600,
                color: tauxColor, backgroundColor: tauxBg,
                padding: '1px 7px', borderRadius: 5,
              }}>
                {taux}%
              </span>
            )}

            {/* Badge IA */}
            {seance.rapportIa && (
              <span style={{
                fontSize: 10, fontWeight: 500,
                color: C.navy, backgroundColor: C.accentLight,
                padding: '1px 7px', borderRadius: 5,
                display: 'flex', alignItems: 'center', gap: 3,
              }}>
                <svg width="9" height="9" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                IA
              </span>
            )}
          </div>
        </div>

        {/* Actions droite : export + toggle */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          flexShrink: 0,
        }}>
          {/* Export (séance terminée seulement) */}
          {!seance.ouverte && (
            <ExportButtons
              seance={seance}
              coursNom={coursNom}
              cachedPresences={cachedPresences}
              showMsg={showMsg}
            />
          )}

          {/* Chevron toggle */}
          {hasDetails && (
            <div style={{
              width: 28, height: 28, borderRadius: 7,
              backgroundColor: expanded ? C.navy : C.headerBg,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.15s',
              flexShrink: 0,
            }}>
              <svg
                width="13" height="13" fill="none"
                stroke={expanded ? '#fff' : C.textMuted}
                viewBox="0 0 24 24"
                style={{
                  transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s ease',
                }}
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          )}
        </div>
      </div>

      {/* ── Détails dépliables ─────────────────────────────────────────────── */}
      <div style={{
        maxHeight: expanded ? 600 : 0,
        overflow: 'hidden',
        transition: 'max-height 0.3s ease',
      }}>
        <div style={{
          borderTop: `0.5px solid ${C.borderLight}`,
          padding: isMobile ? '14px 12px' : '16px 18px',
        }}>

          {/* Stats présents / absents */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: isMobile ? 8 : 10,
            marginBottom: taux !== null || seance.rapportIa ? 14 : 0,
          }}>
            <div style={{
              padding: isMobile ? '10px 12px' : '12px 14px',
              borderRadius: 8, backgroundColor: C.greenBg, border: '0.5px solid #b0d9c4',
            }}>
              <div style={{
                fontSize: isMobile ? 20 : 24,
                fontWeight: 600, color: C.green, letterSpacing: '-0.5px',
              }}>
                {seance.nbPresents}
              </div>
              <div style={{
                fontSize: 10, fontWeight: 600, color: C.green,
                textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 3, opacity: 0.7,
              }}>
                Présents
              </div>
            </div>

            <div style={{
              padding: isMobile ? '10px 12px' : '12px 14px',
              borderRadius: 8,
              backgroundColor: seance.nbAbsents > 0 ? C.redBg : C.headerBg,
              border: '0.5px solid ' + (seance.nbAbsents > 0 ? '#f5c0c0' : C.borderLight),
            }}>
              <div style={{
                fontSize: isMobile ? 20 : 24,
                fontWeight: 600,
                color: seance.nbAbsents > 0 ? C.red : C.textHint,
                letterSpacing: '-0.5px',
              }}>
                {seance.nbAbsents}
              </div>
              <div style={{
                fontSize: 10, fontWeight: 600,
                color: seance.nbAbsents > 0 ? C.red : C.textHint,
                textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 3, opacity: 0.7,
              }}>
                Absents
              </div>
            </div>
          </div>

          {/* Barre taux */}
          {taux !== null && (
            <div style={{ marginBottom: seance.rapportIa ? 14 : 0 }}>
              <div style={{
                display: 'flex', justifyContent: 'space-between',
                alignItems: 'center', marginBottom: 6,
              }}>
                <span style={{
                  fontSize: 10, fontWeight: 600, color: C.textMuted,
                  textTransform: 'uppercase', letterSpacing: '0.05em',
                }}>
                  Taux de présence
                </span>
                <span style={{
                  fontSize: 11, fontWeight: 600,
                  color: tauxColor, backgroundColor: tauxBg,
                  padding: '1px 7px', borderRadius: 5,
                }}>
                  {taux}%
                </span>
              </div>
              <div style={{ height: 5, borderRadius: 3, backgroundColor: C.headerBg, overflow: 'hidden' }}>
                <div style={{
                  height: '100%', borderRadius: 3,
                  backgroundColor: taux >= 80 ? '#2e8b57' : taux >= 60 ? '#b45309' : C.red,
                  width: expanded ? taux + '%' : '0%',
                  transition: 'width 0.6s ease 0.1s',
                }} />
              </div>
            </div>
          )}

          {/* Rapport IA */}
          {seance.rapportIa && (
            <div style={{
              padding: '12px 14px', borderRadius: 8,
              backgroundColor: C.accentLight, border: '0.5px solid #d0d5de',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                <div style={{
                  width: 20, height: 20, borderRadius: 5, backgroundColor: C.navy,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <svg width="11" height="11" fill="none" stroke="#fff" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <span style={{
                  fontSize: 10, fontWeight: 600, color: C.navy,
                  textTransform: 'uppercase', letterSpacing: '0.05em',
                }}>
                  Rapport IA
                </span>
              </div>
              <p style={{ fontSize: 12, color: C.textMuted, lineHeight: 1.6, margin: 0 }}>
                {seance.rapportIa}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── PageBtn ──────────────────────────────────────────────────────────────────
function PageBtn({ active, disabled, onClick, children }: {
  active?: boolean; disabled?: boolean; onClick: () => void; children: React.ReactNode
}) {
  const [hov, setHov] = useState(false)
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        minWidth: 30, height: 30, borderRadius: 7,
        border: '0.5px solid ' + (active ? C.navy : C.border),
        backgroundColor: active ? C.navy : (hov && !disabled ? C.surfaceHov : C.surface),
        color: active ? '#fff' : (disabled ? C.textHint : C.textPrimary),
        fontSize: 12, fontWeight: active ? 600 : 400,
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontFamily: 'inherit', padding: '0 8px',
        transition: 'all 0.1s', opacity: disabled ? 0.5 : 1,
      }}
    >
      {children}
    </button>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function HistoriquePage() {
  const [cours, setCours]                 = useState<Cours[]>([])
  const [selectedCours, setSelectedCours] = useState<Cours | null>(null)
  const [seances, setSeances]             = useState<SeanceResponse[]>([])
  const [loading, setLoading]             = useState(false)
  const [sortDir, setSortDir]             = useState<'desc' | 'asc'>('desc')
  const [dateFrom, setDateFrom]           = useState('')
  const [dateTo, setDateTo]               = useState('')
  const [page, setPage]                   = useState(1)
  const [mobileView, setMobileView]       = useState<'cours' | 'seances'>('cours')

  const [presencesCache, setPresencesCache] = useState<Record<number, PresenceResponse[]>>({})
  const [loadingPresences, setLoadingPresences] = useState(false)

  const { isMobile, isTablet } = useBreakpoint()
  const { toasts, showMsg, removeToast } = useToast()

  useEffect(() => {
    getMesCours()
      .then(setCours)
      .catch(() => showMsg('Erreur lors du chargement des cours', 'error'))
  }, [])

  useEffect(() => {
    if (!selectedCours) return
    setLoading(true)
    setPage(1)
    setDateFrom('')
    setDateTo('')
    setPresencesCache({})

    getSeancesByCours(selectedCours.id)
      .then(async (data) => {
        setSeances(data)
        const seancesTerminees = data.filter(s => !s.ouverte)
        if (seancesTerminees.length === 0) return
        setLoadingPresences(true)
        const results = await Promise.allSettled(
          seancesTerminees.map(s => getPresencesParSeance(s.id))
        )
        const cache: Record<number, PresenceResponse[]> = {}
        let errCount = 0
        results.forEach((result, i) => {
          if (result.status === 'fulfilled') {
            cache[seancesTerminees[i].id] = result.value
          } else {
            cache[seancesTerminees[i].id] = []
            errCount++
          }
        })
        setPresencesCache(cache)
        if (errCount > 0) {
          showMsg(`${errCount} séance${errCount > 1 ? 's' : ''} sans données de présence`, 'error')
        }
      })
      .catch(() => showMsg('Erreur lors du chargement des séances', 'error'))
      .finally(() => { setLoading(false); setLoadingPresences(false) })
  }, [selectedCours])

  const filtered = useMemo(() => {
    let list = [...seances]
    if (dateFrom) { const f = new Date(dateFrom); list = list.filter(s => new Date(s.dateHeureDebut) >= f) }
    if (dateTo) { const t = new Date(dateTo); t.setHours(23, 59, 59); list = list.filter(s => new Date(s.dateHeureDebut) <= t) }
    list.sort((a, b) => {
      const d = new Date(a.dateHeureDebut).getTime() - new Date(b.dateHeureDebut).getTime()
      return sortDir === 'desc' ? -d : d
    })
    return list
  }, [seances, sortDir, dateFrom, dateTo])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const hasFiltres = dateFrom || dateTo
  const resetFiltres = () => { setDateFrom(''); setDateTo(''); setPage(1) }

  const pageNums = useMemo(() => {
    const pages: (number | string)[] = []
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i)
    } else {
      pages.push(1)
      if (page > 3) pages.push('…')
      for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pages.push(i)
      if (page < totalPages - 2) pages.push('…')
      pages.push(totalPages)
    }
    return pages
  }, [page, totalPages])

  const handleSelectCours = (c: Cours) => {
    setSelectedCours(c)
    if (isMobile) setMobileView('seances')
  }

  const handleBack = () => {
    setMobileView('cours')
    setSelectedCours(null)
  }

  const mainMarginLeft = isMobile ? 0 : isTablet ? 72 : 240
  const mainPadding    = isMobile ? '16px 12px' : isTablet ? '20px 18px' : '24px 28px'
  const gridLayout     = isMobile ? '1fr' : isTablet ? '200px 1fr' : '260px 1fr'

  const inputDate: React.CSSProperties = {
    padding: '5px 8px', borderRadius: 7, border: '0.5px solid #d0d5de',
    fontSize: 12, color: C.textPrimary, backgroundColor: C.surfaceHov,
    outline: 'none', fontFamily: 'inherit', cursor: 'pointer',
    width: isMobile ? '100%' : 'auto', boxSizing: 'border-box',
  }

  return (
    <div style={{
      backgroundColor: C.bg, minHeight: '100vh',
      fontFamily: 'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    }}>
      <Sidebar role="PROF" />
      <ToastContainer toasts={toasts} onRemove={removeToast} />

      <main style={{
        marginLeft: mainMarginLeft, minHeight: '100vh',
        padding: mainPadding, boxSizing: 'border-box',
        width: isMobile ? '100%' : `calc(100% - ${mainMarginLeft}px)`,
      }}>

        {/* ── Page header ──────────────────────────────────────────────────── */}
        <div style={{ marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
          {isMobile && mobileView === 'seances' && (
            <button onClick={handleBack} style={{
              background: 'none', border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 6,
              color: C.navy, fontSize: 13, fontWeight: 500,
              fontFamily: 'inherit', padding: '4px 0',
            }}>
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Cours
            </button>
          )}
          <div>
            <div style={{ fontSize: 12, color: C.textMuted, marginBottom: 4 }}>Historique</div>
            <h1 style={{ fontSize: isMobile ? 17 : 20, fontWeight: 600, color: C.navy, margin: 0 }}>
              {isMobile && mobileView === 'seances' && selectedCours ? selectedCours.nom : 'Séances passées'}
            </h1>
          </div>
          {loadingPresences && (
            <div style={{
              marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6,
              fontSize: 11, color: C.textMuted,
            }}>
              <div style={{
                width: 12, height: 12, borderRadius: '50%',
                border: '1.5px solid #e0eaf7', borderTopColor: C.navy,
                animation: 'spin 0.7s linear infinite',
              }} />
              {!isMobile && 'Chargement des présences…'}
            </div>
          )}
        </div>

        {/* ── Layout ───────────────────────────────────────────────────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: gridLayout, gap: 16, alignItems: 'start' }}>

          {/* ── Colonne gauche : cours ────────────────────────────────────── */}
          {(!isMobile || mobileView === 'cours') && (
            <div style={card}>
              <div style={{
                padding: '12px 16px', backgroundColor: C.headerBg,
                borderBottom: '0.5px solid #d0d5de',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}>
                <span style={{
                  fontSize: 10, fontWeight: 600, color: C.textMuted,
                  textTransform: 'uppercase', letterSpacing: '0.05em',
                }}>
                  Cours
                </span>
                <span style={{ fontSize: 11, color: C.textHint }}>{cours.length}</span>
              </div>
              {cours.length === 0 ? (
                <div style={{ padding: '32px 16px', textAlign: 'center', fontSize: 13, color: C.textHint }}>
                  Aucun cours
                </div>
              ) : (
                cours.map(c => (
                  <CoursItem
                    key={c.id} cours={c}
                    selected={selectedCours?.id === c.id}
                    onClick={() => handleSelectCours(c)}
                  />
                ))
              )}
            </div>
          )}

          {/* ── Colonne droite : séances ──────────────────────────────────── */}
          {(!isMobile || mobileView === 'seances') && (
            <>
              {!selectedCours ? (
                <div style={{
                  ...card, display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center',
                  padding: '64px 24px', textAlign: 'center',
                  border: '0.5px dashed #d0d5de',
                }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: 10,
                    backgroundColor: C.accentLight,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    marginBottom: 14,
                  }}>
                    <svg width="22" height="22" fill="none" stroke={C.navy} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 500, color: C.textPrimary, marginBottom: 6 }}>
                    Sélectionnez un cours
                  </div>
                  <div style={{ fontSize: 12, color: C.textHint }}>
                    Choisissez un cours pour voir l'historique des séances
                  </div>
                </div>

              ) : loading ? (
                <div style={{
                  ...card, padding: '64px 24px',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14,
                }}>
                  <div style={{
                    width: 26, height: 26, borderRadius: '50%',
                    border: '2.5px solid #e0eaf7', borderTopColor: C.navy,
                    animation: 'spin 0.7s linear infinite',
                  }} />
                  <div style={{ fontSize: 13, color: C.textMuted }}>Chargement des séances…</div>
                </div>

              ) : (
                <div>
                  {/* ── Barre filtres ───────────────────────────────────── */}
                  <div style={{
                    ...card, padding: isMobile ? '10px 12px' : '12px 16px',
                    marginBottom: 14, display: 'flex',
                    alignItems: isMobile ? 'flex-start' : 'center',
                    gap: isMobile ? 8 : 10,
                    flexWrap: 'wrap', flexDirection: isMobile ? 'column' : 'row',
                  }}>
                    <button
                      onClick={() => { setSortDir(d => d === 'desc' ? 'asc' : 'desc'); setPage(1) }}
                      style={{
                        display: 'inline-flex', alignItems: 'center', gap: 6,
                        padding: '6px 12px', borderRadius: 7,
                        backgroundColor: C.navy, color: '#fff',
                        border: 'none', cursor: 'pointer',
                        fontSize: 12, fontWeight: 500, fontFamily: 'inherit',
                        width: isMobile ? '100%' : 'auto',
                        justifyContent: isMobile ? 'center' : 'flex-start',
                      }}
                    >
                      <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {sortDir === 'desc'
                          ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
                          : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h9m5-4v12m0 0l-4-4m4 4l4-4" />
                        }
                      </svg>
                      {sortDir === 'desc' ? 'Plus récent' : 'Plus ancien'}
                    </button>

                    {!isMobile && <div style={{ width: 1, height: 24, backgroundColor: C.borderLight }} />}

                    <div style={{
                      display: 'flex', flexDirection: isMobile ? 'column' : 'row',
                      gap: 8, width: isMobile ? '100%' : 'auto',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: 11, color: C.textMuted, whiteSpace: 'nowrap' }}>Du</span>
                        <input type="date" value={dateFrom}
                          onChange={e => { setDateFrom(e.target.value); setPage(1) }}
                          style={inputDate} />
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: 11, color: C.textMuted, whiteSpace: 'nowrap' }}>Au</span>
                        <input type="date" value={dateTo}
                          onChange={e => { setDateTo(e.target.value); setPage(1) }}
                          style={inputDate} />
                      </div>
                    </div>

                    {hasFiltres && (
                      <button onClick={resetFiltres} style={{
                        display: 'inline-flex', alignItems: 'center', gap: 5,
                        padding: '5px 10px', borderRadius: 7,
                        backgroundColor: C.redBg, color: C.red,
                        border: '0.5px solid #f5c0c0',
                        cursor: 'pointer', fontSize: 11, fontFamily: 'inherit',
                        width: isMobile ? '100%' : 'auto',
                        justifyContent: isMobile ? 'center' : 'flex-start',
                      }}>
                        <svg width="10" height="10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        Réinitialiser
                      </button>
                    )}

                    <div style={{ marginLeft: isMobile ? 0 : 'auto', fontSize: 11, color: C.textHint }}>
                      {filtered.length} séance{filtered.length > 1 ? 's' : ''}
                      {hasFiltres && <span style={{ color: C.amber }}> · filtrées</span>}
                    </div>
                  </div>

                  {/* ── Sous-header ──────────────────────────────────────── */}
                  <div style={{
                    display: 'flex',
                    alignItems: isMobile ? 'flex-start' : 'center',
                    flexDirection: isMobile ? 'column' : 'row',
                    justifyContent: 'space-between',
                    marginBottom: 12, gap: 8,
                  }}>
                    <div>
                      {!isMobile && (
                        <div style={{ fontSize: 14, fontWeight: 600, color: C.navy }}>
                          {selectedCours.nom}
                        </div>
                      )}
                      <div style={{ fontSize: 11, color: C.textMuted, marginTop: isMobile ? 0 : 2 }}>
                        {seances.length} séance{seances.length > 1 ? 's' : ''} au total
                        {hasFiltres && ' · ' + filtered.length + ' affichée' + (filtered.length > 1 ? 's' : '')}
                      </div>
                    </div>
                    {seances.filter(s => s.ouverte).length > 0 && (
                      <div style={{
                        display: 'inline-flex', alignItems: 'center', gap: 6,
                        padding: '4px 12px', borderRadius: 7,
                        fontSize: 11, fontWeight: 500,
                        backgroundColor: C.greenBg, color: C.green,
                        border: '0.5px solid #b0d9c4',
                        width: isMobile ? '100%' : 'auto', boxSizing: 'border-box',
                      }}>
                        <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#22c55e' }} />
                        {seances.filter(s => s.ouverte).length} en cours
                      </div>
                    )}
                  </div>

                  {/* ── Liste séances ────────────────────────────────────── */}
                  {filtered.length === 0 ? (
                    <div style={{
                      ...card, display: 'flex', flexDirection: 'column',
                      alignItems: 'center', justifyContent: 'center',
                      padding: '48px 24px', textAlign: 'center',
                      border: '0.5px dashed #d0d5de',
                    }}>
                      <div style={{
                        width: 44, height: 44, borderRadius: 10,
                        backgroundColor: C.headerBg,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        marginBottom: 12,
                      }}>
                        <svg width="20" height="20" fill="none" stroke={C.textHint} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div style={{ fontSize: 13, color: C.textMuted, fontWeight: 500 }}>
                        {hasFiltres ? 'Aucune séance dans cette période' : 'Aucune séance pour ce cours'}
                      </div>
                      {hasFiltres && (
                        <button onClick={resetFiltres} style={{
                          marginTop: 10, fontSize: 12, color: C.navy,
                          background: 'none', border: 'none', cursor: 'pointer',
                          textDecoration: 'underline', fontFamily: 'inherit',
                        }}>
                          Effacer les filtres
                        </button>
                      )}
                    </div>
                  ) : (
                    <>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {paginated.map((s, i) => (
                          <SeanceCard
                            key={s.id}
                            seance={s}
                            index={(page - 1) * PAGE_SIZE + i}
                            coursNom={selectedCours.nom}
                            isMobile={isMobile}
                            cachedPresences={presencesCache[s.id]}
                            showMsg={showMsg}
                          />
                        ))}
                      </div>

                      {/* ── Pagination ────────────────────────────────── */}
                      {totalPages > 1 && (
                        <div style={{
                          display: 'flex',
                          flexDirection: isMobile ? 'column' : 'row',
                          alignItems: isMobile ? 'flex-start' : 'center',
                          justifyContent: 'space-between',
                          marginTop: 16, gap: isMobile ? 10 : 0,
                        }}>
                          <div style={{ fontSize: 11, color: C.textHint }}>
                            Page {page} sur {totalPages} · {filtered.length} séance{filtered.length > 1 ? 's' : ''}
                          </div>
                          <div style={{ display: 'flex', gap: 4, alignItems: 'center', flexWrap: 'wrap' }}>
                            <PageBtn disabled={page === 1} onClick={() => setPage(p => p - 1)}>‹</PageBtn>
                            {pageNums.map((p, i) =>
                              typeof p === 'string'
                                ? <span key={'el' + i} style={{ fontSize: 12, color: C.textHint, padding: '0 2px' }}>…</span>
                                : <PageBtn key={p} active={page === p} onClick={() => setPage(p)}>{p}</PageBtn>
                            )}
                            <PageBtn disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>›</PageBtn>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes slideIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  )
}