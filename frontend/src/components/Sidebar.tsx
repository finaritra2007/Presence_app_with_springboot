import { useState, useEffect, useRef } from 'react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useBreakpoint } from '../hooks/useBreakpoint'

// ─── Design tokens (navy palette) ────────────────────────────────────────────
const C = {
  navy:        '#0f2a4a',
  navyLight:   '#1a3d61',
  navyDark:    '#0a1e36',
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
  red:         '#8b2020',
  redBg:       '#fde8e8',
} as const

interface SidebarProps {
  role: 'PROF' | 'ETUDIANT' | 'ADMIN'
}

// ─── Nav config ───────────────────────────────────────────────────────────────
const navProf = [
  {
    label: 'Tableau de bord', path: '/dashboard',
    icon: (
      <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
          d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
  },
  {
    label: 'Mes cours', path: '/cours',
    icon: (
      <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
          d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
  },
  {
    label: 'Étudiants', path: '/etudiants',
    icon: (
      <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
  {
    label: 'Demandes', path: '/demandes',
    icon: (
      <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
          d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
      </svg>
    ),
  },
  {
    label: 'Historique', path: '/historique',
    icon: (
      <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    ),
  },
]

const navEtudiant = [
  {
    label: 'Tableau de bord', path: '/dashboard',
    icon: (
      <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
          d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
  },
  {
    label: 'Mes présences', path: '/presences',
    icon: (
      <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
      </svg>
    ),
  },
  {
    label: 'Mes cours', path: '/mes-cours',
    icon: (
      <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
          d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
  },
  {
    label: 'Cours disponibles', path: '/cours-disponibles',
    icon: (
      <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    ),
  },
]

const navAdmin = [
  {
    label: 'Tableau de bord', path: '/dashboard',
    icon: (
      <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
          d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
  },
  {
    label: 'Utilisateurs', path: '/admin/users',
    icon: (
      <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
]

const settingsIcon = (
  <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
      d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
)

// ─── NavItem component ────────────────────────────────────────────────────────
function SidebarNavItem({ item, collapsed, onClick }: {
  item: { label: string; path: string; icon: React.ReactNode }
  collapsed: boolean
  onClick?: () => void
}) {
  const location = useLocation()
  const isActive = location.pathname === item.path
  const [hov, setHov] = useState(false)

  return (
    <NavLink
      to={item.path}
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: collapsed ? 0 : 10,
        justifyContent: collapsed ? 'center' : 'flex-start',
        padding: collapsed ? '10px' : '9px 12px',
        borderRadius: 8,
        fontSize: 13,
        fontWeight: isActive ? 500 : 400,
        color: isActive ? '#fff' : hov ? C.textPrimary : C.textMuted,
        backgroundColor: isActive ? C.navy : hov ? C.surfaceHov : 'transparent',
        border: 'none',
        textDecoration: 'none',
        transition: 'all 0.15s',
        fontFamily: 'inherit',
        position: 'relative',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
      }}
      title={collapsed ? item.label : undefined}
    >
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        width: 20, height: 20, flexShrink: 0,
      }}>
        {item.icon}
      </div>
      {!collapsed && item.label}

      {/* Active indicator */}
      {isActive && !collapsed && (
        <div style={{
          position: 'absolute',
          right: 10,
          width: 5, height: 5,
          borderRadius: '50%',
          backgroundColor: C.accent,
        }} />
      )}
    </NavLink>
  )
}

// ─── Tooltip for collapsed mode ───────────────────────────────────────────────
function CollapsedNavItem({ item, onClick }: {
  item: { label: string; path: string; icon: React.ReactNode }
  onClick?: () => void
}) {
  const location = useLocation()
  const isActive = location.pathname === item.path
  const [hov, setHov] = useState(false)

  return (
    <NavLink
      to={item.path}
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 40, height: 40,
        borderRadius: 8,
        color: isActive ? '#fff' : hov ? C.textPrimary : C.textMuted,
        backgroundColor: isActive ? C.navy : hov ? C.surfaceHov : 'transparent',
        textDecoration: 'none',
        transition: 'all 0.15s',
        position: 'relative',
        margin: '0 auto',
      }}
      title={item.label}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {item.icon}
      </div>

      {/* Tooltip */}
      {hov && (
        <div style={{
          position: 'absolute',
          left: '100%',
          marginLeft: 8,
          padding: '5px 10px',
          borderRadius: 6,
          backgroundColor: C.navy,
          color: '#fff',
          fontSize: 11,
          fontWeight: 500,
          whiteSpace: 'nowrap',
          pointerEvents: 'none',
          zIndex: 50,
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        }}>
          {item.label}
          {/* Arrow */}
          <div style={{
            position: 'absolute',
            left: -4,
            top: '50%',
            transform: 'translateY(-50%) rotate(45deg)',
            width: 8, height: 8,
            backgroundColor: C.navy,
          }} />
        </div>
      )}

      {/* Active dot */}
      {isActive && (
        <div style={{
          position: 'absolute',
          bottom: 2,
          width: 4, height: 4,
          borderRadius: '50%',
          backgroundColor: C.accent,
        }} />
      )}
    </NavLink>
  )
}

// ─── Main Sidebar ─────────────────────────────────────────────────────────────
export default function Sidebar({ role }: SidebarProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { isMobile, isTablet } = useBreakpoint()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [logoutHov, setLogoutHov] = useState(false)
  const drawerRef = useRef<HTMLDivElement>(null)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleNavigate = () => {
    setMobileOpen(false)
  }

  // Close drawer on route change
  const location = useLocation()
  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  // Close drawer on escape key
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  const navItems = role === 'PROF' ? navProf : role === 'ETUDIANT' ? navEtudiant : navAdmin
  const espaceLabel = role === 'PROF' ? 'Professeur' : role === 'ETUDIANT' ? 'Étudiant' : 'Administration'

  const settingsItem = { label: 'Paramètres', path: '/settings', icon: settingsIcon }

  // ── Desktop full sidebar (>= 1024px) ──────────────────────────────────────
  if (!isMobile && !isTablet) {
    return (
      <aside style={{
        position: 'fixed',
        top: 0, left: 0,
        width: 240, height: '100vh',
        zIndex: 30,
        padding: 10,
        boxSizing: 'border-box',
        fontFamily: 'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      }}>
        <div style={{
          display: 'flex', flexDirection: 'column',
          height: '100%',
          backgroundColor: C.surface,
          borderRadius: 12,
          border: `0.5px solid ${C.border}`,
          overflow: 'hidden',
        }}>

          {/* Logo */}
          <div style={{
            padding: '18px 16px',
            borderBottom: `0.5px solid ${C.borderLight}`,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 36, height: 36, borderRadius: 8,
                backgroundColor: C.navy,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
              }}>
                <svg width="16" height="16" fill="none" stroke="#fff" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: C.navy, letterSpacing: '-0.01em' }}>
                  PresenceApp
                </div>
                <div style={{ fontSize: 10, color: C.textHint, marginTop: 1 }}>
                  {espaceLabel}
                </div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav style={{
            flex: 1,
            padding: '14px 10px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}>
            <div style={{
              fontSize: 10, fontWeight: 600, color: C.textHint,
              textTransform: 'uppercase', letterSpacing: '0.05em',
              padding: '0 12px', marginBottom: 10,
            }}>
              Menu
            </div>

            {navItems.map(item => (
              <SidebarNavItem key={item.path} item={item} collapsed={false} />
            ))}
          </nav>

          {/* Bottom */}
          <div style={{
            padding: '10px 10px 14px',
            borderTop: `0.5px solid ${C.borderLight}`,
          }}>
            {/* Settings */}
            <SidebarNavItem item={settingsItem} collapsed={false} />

            {/* Separator */}
            <div style={{
              height: 1, backgroundColor: C.borderLight,
              margin: '10px 0',
            }} />

            {/* User card */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '8px 10px',
              borderRadius: 8,
            }}>
              <div style={{
                width: 34, height: 34, borderRadius: 8, flexShrink: 0,
                backgroundColor: C.navy,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <span style={{ color: '#fff', fontSize: 12, fontWeight: 500 }}>
                  {user?.nom?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontSize: 12, fontWeight: 500, color: C.textPrimary,
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {user?.nom}
                </div>
                <div style={{
                  fontSize: 10, color: C.textHint, marginTop: 1,
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {user?.email}
                </div>
              </div>
              <button
                onClick={handleLogout}
                onMouseEnter={() => setLogoutHov(true)}
                onMouseLeave={() => setLogoutHov(false)}
                title="Déconnexion"
                style={{
                  background: logoutHov ? C.redBg : 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: logoutHov ? C.red : C.textHint,
                  padding: 6,
                  borderRadius: 6,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.15s',
                  flexShrink: 0,
                }}
              >
                <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </aside>
    )
  }

  // ── Tablet collapsed sidebar (768–1023px) ─────────────────────────────────
  if (isTablet) {
    return (
      <aside style={{
        position: 'fixed',
        top: 0, left: 0,
        width: 72, height: '100vh',
        zIndex: 30,
        padding: 10,
        boxSizing: 'border-box',
        fontFamily: 'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      }}>
        <div style={{
          display: 'flex', flexDirection: 'column',
          alignItems: 'center',
          height: '100%',
          backgroundColor: C.surface,
          borderRadius: 12,
          border: `0.5px solid ${C.border}`,
          overflow: 'hidden',
        }}>

          {/* Logo */}
          <div style={{
            padding: '16px 0',
            borderBottom: `0.5px solid ${C.borderLight}`,
            width: '100%',
            display: 'flex', justifyContent: 'center',
          }}>
            <div style={{
              width: 36, height: 36, borderRadius: 8,
              backgroundColor: C.navy,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <svg width="16" height="16" fill="none" stroke="#fff" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
          </div>

          {/* Nav */}
          <nav style={{
            flex: 1,
            padding: '14px 0',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 4,
            width: '100%',
          }}>
            {navItems.map(item => (
              <CollapsedNavItem key={item.path} item={item} />
            ))}
          </nav>

          {/* Bottom */}
          <div style={{
            padding: '10px 0 14px',
            borderTop: `0.5px solid ${C.borderLight}`,
            width: '100%',
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', gap: 4,
          }}>
            <CollapsedNavItem item={settingsItem} />

            {/* Avatar — clickable logout */}
            <button
              onClick={handleLogout}
              title={`${user?.nom} — Déconnexion`}
              onMouseEnter={() => setLogoutHov(true)}
              onMouseLeave={() => setLogoutHov(false)}
              style={{
                width: 36, height: 36, borderRadius: 8,
                backgroundColor: logoutHov ? C.redBg : C.navy,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: logoutHov ? `1px solid ${C.red}40` : 'none',
                cursor: 'pointer',
                transition: 'all 0.15s',
                marginTop: 4,
              }}
            >
              {logoutHov ? (
                <svg width="14" height="14" fill="none" stroke={C.red} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              ) : (
                <span style={{ color: '#fff', fontSize: 12, fontWeight: 500 }}>
                  {user?.nom?.charAt(0).toUpperCase()}
                </span>
              )}
            </button>
          </div>
        </div>
      </aside>
    )
  }

  // ── Mobile : topbar + drawer ──────────────────────────────────────────────
  return (
    <>
      {/* Topbar */}
      <div style={{
        position: 'sticky',
        top: 0, left: 0, right: 0,
        zIndex: 30,
        margin: '10px 12px 0',
        padding: '10px 14px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        backgroundColor: C.surface,
        borderRadius: 10,
        border: `0.5px solid ${C.border}`,
        fontFamily: 'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Hamburger */}
          <button
            onClick={() => setMobileOpen(true)}
            style={{
              width: 36, height: 36, borderRadius: 8,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              backgroundColor: C.headerBg,
              border: 'none', cursor: 'pointer',
              color: C.textMuted,
            }}
          >
            <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          {/* Logo */}
          <div style={{
            width: 32, height: 32, borderRadius: 7,
            backgroundColor: C.navy,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="14" height="14" fill="none" stroke="#fff" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <span style={{ fontSize: 14, fontWeight: 600, color: C.navy }}>
            PresenceApp
          </span>
        </div>

        {/* Right: avatar + logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 7,
            backgroundColor: C.navy,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <span style={{ color: '#fff', fontSize: 11, fontWeight: 500 }}>
              {user?.nom?.charAt(0).toUpperCase()}
            </span>
          </div>
          <button
            onClick={handleLogout}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: C.textHint, padding: 4,
              display: 'flex', alignItems: 'center',
            }}
          >
            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </div>

      {/* Overlay */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 40,
            backgroundColor: 'rgba(15, 42, 74, 0.2)',
            backdropFilter: 'blur(2px)',
          }}
        />
      )}

      {/* Drawer */}
      <aside
        ref={drawerRef}
        style={{
          position: 'fixed',
          top: 0, left: 0,
          width: 280, maxWidth: '85vw',
          height: '100vh',
          zIndex: 50,
          padding: 10,
          boxSizing: 'border-box',
          transform: mobileOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          fontFamily: 'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        }}
      >
        <div style={{
          display: 'flex', flexDirection: 'column',
          height: '100%',
          backgroundColor: C.surface,
          borderRadius: 12,
          border: `0.5px solid ${C.border}`,
          overflow: 'hidden',
          boxShadow: mobileOpen ? '0 20px 60px rgba(15, 42, 74, 0.2)' : 'none',
        }}>

          {/* Header */}
          <div style={{
            padding: '14px 16px',
            borderBottom: `0.5px solid ${C.borderLight}`,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 36, height: 36, borderRadius: 8,
                backgroundColor: C.navy,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <svg width="16" height="16" fill="none" stroke="#fff" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: C.navy }}>
                  PresenceApp
                </div>
                <div style={{ fontSize: 10, color: C.textHint, marginTop: 1 }}>
                  {espaceLabel}
                </div>
              </div>
            </div>

            {/* Close */}
            <button
              onClick={() => setMobileOpen(false)}
              style={{
                width: 32, height: 32, borderRadius: 7,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                backgroundColor: C.headerBg,
                border: 'none', cursor: 'pointer',
                color: C.textMuted,
              }}
            >
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Nav */}
          <nav style={{
            flex: 1,
            padding: '14px 10px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}>
            <div style={{
              fontSize: 10, fontWeight: 600, color: C.textHint,
              textTransform: 'uppercase', letterSpacing: '0.05em',
              padding: '0 12px', marginBottom: 10,
            }}>
              Menu
            </div>

            {navItems.map(item => (
              <SidebarNavItem
                key={item.path}
                item={item}
                collapsed={false}
                onClick={handleNavigate}
              />
            ))}
          </nav>

          {/* Bottom */}
          <div style={{
            padding: '10px 10px 14px',
            borderTop: `0.5px solid ${C.borderLight}`,
          }}>
            <SidebarNavItem item={settingsItem} collapsed={false} onClick={handleNavigate} />

            <div style={{
              height: 1, backgroundColor: C.borderLight,
              margin: '10px 0',
            }} />

            {/* User card mobile */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '8px 10px',
              borderRadius: 8,
              backgroundColor: C.headerBg,
            }}>
              <div style={{
                width: 34, height: 34, borderRadius: 8, flexShrink: 0,
                backgroundColor: C.navy,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <span style={{ color: '#fff', fontSize: 12, fontWeight: 500 }}>
                  {user?.nom?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontSize: 12, fontWeight: 500, color: C.textPrimary,
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {user?.nom}
                </div>
                <div style={{
                  fontSize: 10, color: C.textHint, marginTop: 1,
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {user?.email}
                </div>
              </div>
              <button
                onClick={handleLogout}
                style={{
                  background: C.redBg,
                  border: 'none',
                  cursor: 'pointer',
                  color: C.red,
                  padding: 6,
                  borderRadius: 6,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}