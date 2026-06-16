'use client'

import { useState, useRef, useEffect } from 'react'
import { useLang } from '@/lib/LanguageContext'
import { LOCALES } from '@/lib/translations'

const DROP_H = LOCALES.length * 44 + 8 // примерная высота списка

export default function LanguageSwitcher({ compact }: { compact?: boolean } = {}) {
  const { locale, setLocale } = useLang()
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState({ top: 0, left: 0, openUp: false })
  const btnRef = useRef<HTMLButtonElement>(null)
  const current = LOCALES.find(l => l.id === locale)!

  const handleOpen = () => {
    if (!open && btnRef.current) {
      const r = btnRef.current.getBoundingClientRect()
      const spaceBelow = window.innerHeight - r.bottom
      const openUp = spaceBelow < DROP_H + 12

      const left = Math.min(
        Math.max(8, r.right - 170),
        window.innerWidth - 178
      )
      const top = openUp
        ? Math.max(8, r.top - DROP_H - 4)
        : r.bottom + 4

      setPos({ top, left, openUp })
    }
    setOpen(o => !o)
  }

  // Закрыть при скролле
  useEffect(() => {
    if (!open) return
    const close = () => setOpen(false)
    window.addEventListener('scroll', close, { passive: true, capture: true })
    return () => window.removeEventListener('scroll', close, { capture: true })
  }, [open])

  return (
    <div style={{ position: 'relative', flexShrink: 0 }}>
      <button
        ref={btnRef}
        onClick={handleOpen}
        style={{
          display: 'flex', alignItems: 'center', gap: compact ? 4 : 5,
          background: compact ? 'rgba(255,255,255,0.15)' : '#f8fafc',
          border: compact ? '1px solid rgba(255,255,255,0.3)' : '1px solid #e2e8f0',
          borderRadius: 8,
          padding: compact ? '6px 8px' : '6px 10px',
          cursor: 'pointer',
          fontSize: 13, fontFamily: 'inherit',
          color: compact ? '#fff' : '#374151',
          fontWeight: 600, whiteSpace: 'nowrap',
        }}
      >
        <img
          src={`https://flagcdn.com/w80/${current.flagCode}.png`}
          width="22" height="16"
          style={{ borderRadius: 2, flexShrink: 0 }}
          alt={current.name}
        />
        {!compact && <span>{current.name}</span>}
        <span style={{ fontSize: 10, color: compact ? 'rgba(255,255,255,0.7)' : '#94a3b8', transition: 'transform 0.15s', display: 'inline-block', transform: open ? 'rotate(180deg)' : 'none' }}>▾</span>
      </button>

      {open && (
        <>
          {/* Backdrop */}
          <div
            onClick={() => setOpen(false)}
            onTouchStart={() => setOpen(false)}
            style={{ position: 'fixed', inset: 0, zIndex: 998, WebkitTapHighlightColor: 'transparent' }}
          />
          {/* Dropdown — fixed, не обрезается parent overflow */}
          <div style={{
            position: 'fixed',
            top: pos.top,
            left: pos.left,
            zIndex: 999,
            background: '#fff',
            border: '1px solid #e2e8f0',
            borderRadius: 12,
            boxShadow: '0 8px 32px rgba(0,0,0,0.14)',
            minWidth: 170,
            maxHeight: '60vh',
            overflowY: 'auto',
            WebkitOverflowScrolling: 'touch',
          }}>
            {LOCALES.map(l => (
              <button
                key={l.id}
                onClick={() => { setLocale(l.id); setOpen(false) }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10, width: '100%',
                  padding: '10px 14px',
                  background: locale === l.id ? '#eff6ff' : 'transparent',
                  border: 'none', borderBottom: '1px solid #f1f5f9',
                  cursor: 'pointer', fontSize: 13,
                  color: locale === l.id ? '#2563eb' : '#374151',
                  fontFamily: 'inherit', fontWeight: locale === l.id ? 700 : 400,
                  textAlign: 'left',
                }}
              >
                <img
                  src={`https://flagcdn.com/w80/${l.flagCode}.png`}
                  width="20" height="15"
                  style={{ borderRadius: 2, flexShrink: 0 }}
                  alt={l.name}
                />
                <span>{l.name}</span>
                {locale === l.id && <span style={{ marginLeft: 'auto', fontSize: 12, color: '#2563eb' }}>✓</span>}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
