'use client'
import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase'
import { useLang } from '@/lib/LanguageContext'
import { PLAN_LIMITS } from '@/types/database'
import { getCurrentArticleUsage } from '@/lib/article-quota'
import Link from 'next/link'

type Notif = { id: string; type: 'warn' | 'error' | 'info'; msg: string; link?: string }

const msgs = {
  limitZero: { ru: 'Лимит исчерпан. Обновите тариф.', kz: 'Лимит таусылды.', en: 'Limit reached. Upgrade plan.', es: 'Límite alcanzado. Mejora el plan.', pt: 'Limite atingido. Melhore o plano.', ar: 'تم الوصول للحد. رقّ الخطة.', fr: 'Limite atteinte. Améliorez le plan.', de: 'Limit erreicht. Plan upgraden.' },
  limitLow: (n: number) => ({ ru: `Осталось ${n} стат.`, kz: `${n} мақала қалды`, en: `${n} articles left`, es: `${n} artículos restantes`, pt: `${n} artigos restantes`, ar: `${n} مقالات متبقية`, fr: `${n} articles restants`, de: `${n} Artikel übrig` }),
  tryPro: { ru: 'Попробуйте PRO — без лимитов', kz: 'PRO — шексіз мақалалар', en: 'Try PRO — unlimited articles', es: 'Prueba PRO — sin límites', pt: 'Experimente PRO — sem limites', ar: 'جرّب PRO — مقالات غير محدودة', fr: 'Essayez PRO — articles illimités', de: 'PRO testen — unbegrenzte Artikel' },
  noNotifs: { ru: 'Нет уведомлений', kz: 'Хабарлама жоқ', en: 'No notifications', es: 'Sin notificaciones', pt: 'Sem notificações', ar: 'لا توجد إشعارات', fr: 'Aucune notification', de: 'Keine Benachrichtigungen' },
}

type MsgLocale = keyof typeof msgs.limitZero

function getMsg(map: Record<string, string>, locale: string): string {
  return map[locale as MsgLocale] ?? map['en']
}

export default function NotificationBell() {
  const { theme, locale } = useLang()
  const c = theme

  const [notifications, setNotifications] = useState<Notif[]>([])
  const [readIds, setReadIds] = useState<string[]>([])
  const [open, setOpen] = useState(false)
  const [loaded, setLoaded] = useState(false)

  const wrapperRef = useRef<HTMLDivElement>(null)

  // Fetch user + profile on mount
  useEffect(() => {
    async function load() {
      try {
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const { data: profile } = await supabase
          .from('profiles')
          .select('plan, articles_used_this_month, articles_reset_at')
          .eq('id', user.id)
          .single()

        if (!profile) return

        const plan = (profile as any).plan
        const used = getCurrentArticleUsage(
          (profile as any).articles_used_this_month,
          (profile as any).articles_reset_at,
        )
        const limit = PLAN_LIMITS[plan]

        const notifs: Notif[] = []

        if (limit !== -1) {
          const remaining = limit - used
          if (remaining <= 0) {
            notifs.push({
              id: 'limit-zero',
              type: 'error',
              msg: getMsg(msgs.limitZero, locale),
              link: '/pricing',
            })
          } else if (remaining === 1 || remaining === 2) {
            notifs.push({
              id: 'limit-low',
              type: 'warn',
              msg: getMsg(msgs.limitLow(remaining), locale),
            })
          }
        }

        if (plan === 'free') {
          notifs.push({
            id: 'try-pro',
            type: 'info',
            msg: getMsg(msgs.tryPro, locale),
            link: '/pricing',
          })
        }

        setNotifications(notifs)
      } catch {
        // silently fail — bell is non-critical
      } finally {
        setLoaded(true)
      }
    }
    load()
  }, [locale])

  // Load read ids from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('notif-read')
      if (stored) setReadIds(JSON.parse(stored))
    } catch {
      setReadIds([])
    }
  }, [])

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    if (open) document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  const unreadCount = notifications.filter(n => !readIds.includes(n.id)).length

  function handleOpen() {
    if (!open) {
      // Mark all as read
      const allIds = notifications.map(n => n.id)
      const merged = Array.from(new Set([...readIds, ...allIds]))
      setReadIds(merged)
      try { localStorage.setItem('notif-read', JSON.stringify(merged)) } catch {}
    }
    setOpen(o => !o)
  }

  if (!loaded) return null

  const borderColors: Record<Notif['type'], string> = {
    error: '#ef4444',
    warn: '#f59e0b',
    info: '#3b82f6',
  }

  return (
    <div ref={wrapperRef} style={{ position: 'relative', display: 'inline-block' }}>
      {/* Bell button */}
      <button
        onClick={handleOpen}
        aria-label="Notifications"
        style={{
          position: 'relative',
          background: 'none',
          border: `1px solid ${c.border}`,
          borderRadius: 7,
          padding: '5px 10px',
          cursor: 'pointer',
          fontSize: 15,
          lineHeight: 1,
          color: c.textMuted,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        🔔
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute',
            top: -4,
            right: -4,
            background: '#ef4444',
            color: '#fff',
            fontSize: 10,
            fontWeight: 700,
            borderRadius: '50%',
            width: 16,
            height: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            lineHeight: 1,
            pointerEvents: 'none',
          }}>
            {unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div style={{
          position: 'absolute',
          right: 0,
          top: '100%',
          marginTop: 6,
          width: 280,
          zIndex: 50,
          background: c.card,
          border: `1px solid ${c.border}`,
          borderRadius: 12,
          boxShadow: `0 8px 32px ${c.shadow}`,
          overflow: 'hidden',
        }}>
          {/* Header */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 14px',
            borderBottom: `1px solid ${c.border}`,
          }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: c.text }}>
              {({ ru: 'Уведомления', kz: 'Хабарламалар', en: 'Notifications', es: 'Notificaciones', pt: 'Notificações', ar: 'الإشعارات', fr: 'Notifications', de: 'Benachrichtigungen' } as Record<string, string>)[locale] ?? 'Notifications'}
            </span>
            <button
              onClick={() => setOpen(false)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: c.textMuted,
                fontSize: 14,
                lineHeight: 1,
                padding: '2px 6px',
              }}
            >
              ✕
            </button>
          </div>

          {/* Body */}
          <div style={{ maxHeight: 320, overflowY: 'auto' }}>
            {notifications.length === 0 ? (
              <div style={{ padding: '20px 14px', textAlign: 'center', color: c.textLight, fontSize: 13 }}>
                {getMsg(msgs.noNotifs, locale)}
              </div>
            ) : (
              notifications.map(notif => {
                const rowContent = (
                  <div style={{
                    padding: '11px 14px',
                    borderLeft: `3px solid ${borderColors[notif.type]}`,
                    borderBottom: `1px solid ${c.border}`,
                    fontSize: 13,
                    lineHeight: 1.45,
                    color: c.text,
                    background: c.card,
                    cursor: notif.link ? 'pointer' : 'default',
                    transition: 'background 0.15s',
                  }}>
                    {notif.msg}
                  </div>
                )

                return notif.link ? (
                  <Link key={notif.id} href={notif.link} onClick={() => setOpen(false)} style={{ textDecoration: 'none', display: 'block' }}>
                    {rowContent}
                  </Link>
                ) : (
                  <div key={notif.id}>
                    {rowContent}
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}
