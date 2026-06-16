'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useEffect } from 'react'
import { useLang } from '@/lib/LanguageContext'
import LanguageSwitcher from './LanguageSwitcher'
import NotificationBell from './NotificationBell'

interface AppNavProps {
  onLogout?: () => void
  rightSlot?: React.ReactNode
}

const NAV_ICONS: Record<string, string> = {
  '/dashboard': '✨',
  '/articles':  '📄',
  '/pricing':   '💳',
  '/billing':   '📊',
  '/settings':  '⚙️',
}

export default function AppNav({ onLogout, rightSlot }: AppNavProps) {
  const { t, theme, isDark, toggleDark } = useLang()
  const c = theme
  const pathname = usePathname()
  const [drawerOpen, setDrawerOpen] = useState(false)

  const links = [
    { href: '/dashboard', label: t.nav.dashboard,  key: 'dashboard' },
    { href: '/articles',  label: t.nav.myArticles, key: 'articles' },
    { href: '/pricing',   label: t.nav.pricing,    key: 'pricing' },
    { href: '/billing',   label: t.nav.billing,    key: 'billing' },
    { href: '/settings',  label: t.nav.settings,   key: 'settings' },
  ]

  const isActive = (href: string) => pathname === href || (href !== '/dashboard' && pathname.startsWith(href))

  // Close drawer on route change
  useEffect(() => { setDrawerOpen(false) }, [pathname])

  // Lock body scroll when drawer open
  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [drawerOpen])

  return (
    <>
      <style>{`
        @media (max-width: 600px) {
          .app-nav-links { display: none !important; }
          .app-nav-inner { padding: 0 12px !important; gap: 6px !important; }
          .app-nav-hamburger { display: flex !important; }
          .app-nav-logout-desktop { display: none !important; }
          .app-nav-desktop-only { display: none !important; }
        }
        .app-nav-link { transition: color 0.15s, background 0.15s; }
        .app-nav-link:hover { color: #2563eb !important; background: rgba(37,99,235,0.06) !important; }
        .drawer-link { transition: background 0.15s; }
        .drawer-link:hover { background: rgba(37,99,235,0.08) !important; }
        @keyframes drawer-in { from { transform: translateX(-100%); } to { transform: translateX(0); } }
        @keyframes backdrop-in { from { opacity: 0; } to { opacity: 1; } }
      `}</style>

      {/* TOP NAV */}
      <nav style={{ background: c.navBg, borderBottom: `1px solid ${c.border}`, position: 'sticky', top: 0, zIndex: 50, boxShadow: `0 1px 0 ${c.border}` }}>
        <div className="app-nav-inner" style={{ maxWidth: 1060, margin: '0 auto', padding: '0 1.5rem', display: 'flex', alignItems: 'center', height: 64, gap: 12 }}>

          {/* Logo */}
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 9, textDecoration: 'none', flexShrink: 0, marginRight: 8 }}>
            <div style={{ width: 33, height: 33, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(99,102,241,0.3)', flexShrink: 0 }}>
              <span style={{ color: '#fff', fontWeight: 900, fontSize: 16 }}>F</span>
            </div>
            <span style={{ fontWeight: 800, fontSize: 18, color: c.text, whiteSpace: 'nowrap' }}>ForStudents</span>
          </Link>

          {/* Desktop nav links */}
          <div className="app-nav-links" style={{ display: 'flex', gap: 2, flex: 1 }}>
            {links.map(({ href, label }) => {
              const active = isActive(href)
              return (
                <Link key={href} href={href} className="app-nav-link" style={{
                  fontSize: 14, fontWeight: active ? 700 : 500, textDecoration: 'none',
                  color: active ? '#2563eb' : c.textMuted,
                  padding: '6px 12px', borderRadius: 8, whiteSpace: 'nowrap',
                  background: active ? (isDark ? 'rgba(37,99,235,0.15)' : '#eff6ff') : 'transparent',
                }}>
                  {label}
                </Link>
              )
            })}
          </div>

          {/* Right side */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
            {rightSlot}
            <NotificationBell />
            <span className="app-nav-desktop-only"><LanguageSwitcher /></span>
            <button onClick={toggleDark} title={isDark ? 'Light' : 'Dark'} className="app-nav-desktop-only"
              style={{ background: 'none', border: `1px solid ${c.border}`, borderRadius: 8, cursor: 'pointer', fontSize: 14, padding: '6px 10px', color: c.textMuted, fontFamily: 'inherit' }}>
              {isDark ? '☀️' : '🌙'}
            </button>
            {onLogout && (
              <button onClick={onLogout} className="app-nav-logout-desktop"
                style={{ background: 'none', border: `1px solid ${c.border}`, borderRadius: 8, cursor: 'pointer', fontSize: 13, color: c.textMuted, padding: '6px 12px', fontFamily: 'inherit', whiteSpace: 'nowrap' }}>
                {t.nav.logout}
              </button>
            )}
            {/* Hamburger — mobile only */}
            <button className="app-nav-hamburger" onClick={() => setDrawerOpen(true)}
              style={{ display: 'none', background: 'none', border: `1px solid ${c.border}`, borderRadius: 10, cursor: 'pointer', padding: '8px 11px', color: c.text, fontFamily: 'inherit', lineHeight: 1, alignItems: 'center', justifyContent: 'center', gap: 4, flexShrink: 0 }}>
              <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span style={{ display: 'block', width: 18, height: 2, background: c.text, borderRadius: 2 }} />
                <span style={{ display: 'block', width: 14, height: 2, background: c.text, borderRadius: 2 }} />
                <span style={{ display: 'block', width: 18, height: 2, background: c.text, borderRadius: 2 }} />
              </span>
            </button>
          </div>
        </div>
      </nav>

      {/* MOBILE LEFT DRAWER */}
      {/* Backdrop */}
      {drawerOpen && (
        <div
          onClick={() => setDrawerOpen(false)}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)',
            zIndex: 200, backdropFilter: 'blur(2px)',
            animation: 'backdrop-in 0.2s ease',
          }}
        />
      )}

      {/* Drawer panel */}
      <div style={{
        position: 'fixed', top: 0, left: 0, bottom: 0, width: 280,
        background: c.navBg, zIndex: 201,
        transform: drawerOpen ? 'translateX(0)' : 'translateX(-100%)',
        transition: 'transform 0.28s cubic-bezier(0.4, 0, 0.2, 1)',
        display: 'flex', flexDirection: 'column',
        boxShadow: drawerOpen ? '6px 0 32px rgba(0,0,0,0.18)' : 'none',
        overflowY: 'auto', overflowX: 'hidden',
      }}>
        {/* Drawer header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 16px 14px', borderBottom: `1px solid ${c.border}`, flexShrink: 0 }}>
          <Link href="/" onClick={() => setDrawerOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: 9, textDecoration: 'none' }}>
            <div style={{ width: 32, height: 32, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <span style={{ color: '#fff', fontWeight: 900, fontSize: 15 }}>F</span>
            </div>
            <span style={{ fontWeight: 800, fontSize: 17, color: c.text }}>ForStudents</span>
          </Link>
          <button onClick={() => setDrawerOpen(false)}
            style={{ background: c.toggleBg, border: `1px solid ${c.border}`, borderRadius: 8, cursor: 'pointer', fontSize: 16, padding: '6px 10px', color: c.textMuted, lineHeight: 1, flexShrink: 0 }}>
            ✕
          </button>
        </div>

        {/* Nav links */}
        <div style={{ flex: 1, padding: '10px 10px 0', overflowY: 'auto' }}>
          {links.map(({ href, label, key }) => {
            const active = isActive(href)
            return (
              <Link key={href} href={href} className="drawer-link"
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '13px 14px', borderRadius: 12, marginBottom: 3,
                  textDecoration: 'none', fontSize: 15, fontWeight: active ? 700 : 500,
                  color: active ? '#2563eb' : c.text,
                  background: active ? (isDark ? 'rgba(37,99,235,0.15)' : '#eff6ff') : 'transparent',
                }}>
                <span style={{ fontSize: 18, flexShrink: 0, width: 26, textAlign: 'center' }}>{NAV_ICONS[href]}</span>
                {label}
                {active && <span style={{ marginLeft: 'auto', width: 6, height: 6, borderRadius: '50%', background: '#2563eb', flexShrink: 0 }} />}
              </Link>
            )
          })}
        </div>

        {/* Bottom section */}
        <div style={{ padding: '12px 10px', borderTop: `1px solid ${c.border}`, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {/* Language + theme row */}
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <div style={{ flex: 1 }}><LanguageSwitcher /></div>
            <button onClick={toggleDark}
              style={{ padding: '10px 12px', borderRadius: 10, background: c.toggleBg, border: `1px solid ${c.border}`, cursor: 'pointer', fontSize: 17, color: c.textMuted, fontFamily: 'inherit', lineHeight: 1, flexShrink: 0 }}>
              {isDark ? '☀️' : '🌙'}
            </button>
          </div>
          {onLogout && (
            <button onClick={() => { onLogout(); setDrawerOpen(false) }}
              style={{ width: '100%', textAlign: 'left', padding: '12px 14px', borderRadius: 10, background: 'none', border: `1px solid ${c.border}`, cursor: 'pointer', fontSize: 14, fontWeight: 600, color: c.textMuted, fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 16 }}>🚪</span>
              {t.nav.logout}
            </button>
          )}
        </div>
      </div>
    </>
  )
}
