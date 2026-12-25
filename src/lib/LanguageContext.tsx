'use client'

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { translations, LOCALES, type Locale } from './translations'
import { createClient } from '@/lib/supabase'

type Translation = (typeof translations)[Locale]

export interface Theme {
  bg: string; card: string; cardHover: string; text: string; textMuted: string
  textLight: string; border: string; navBg: string; inputBg: string
  primary: string; primaryLight: string; primaryText: string; danger: string
  dangerLight: string; success: string; successLight: string
  toggleBg: string; badge: string; badgeText: string; shadow: string
}

const light: Theme = {
  bg: '#f9fafb', card: '#ffffff', cardHover: '#f8fafc', text: '#0f172a',
  textMuted: '#64748b', textLight: '#94a3b8', border: '#e2e8f0',
  navBg: '#ffffff', inputBg: '#ffffff', primary: '#2563eb',
  primaryLight: '#eff6ff', primaryText: '#2563eb', danger: '#dc2626',
  dangerLight: '#fef2f2', success: '#16a34a', successLight: '#f0fdf4',
  toggleBg: '#f1f5f9', badge: '#eff6ff', badgeText: '#2563eb', shadow: 'rgba(0,0,0,0.06)',
}

const dark: Theme = {
  bg: '#0f172a', card: '#1e293b', cardHover: '#263448', text: '#f1f5f9',
  textMuted: '#94a3b8', textLight: '#64748b', border: '#334155',
  navBg: '#1e293b', inputBg: '#1e293b', primary: '#3b82f6',
  primaryLight: '#1e3a5f', primaryText: '#60a5fa', danger: '#f87171',
  dangerLight: '#3b1212', success: '#4ade80', successLight: '#0f2a1a',
  toggleBg: '#1e293b', badge: '#1e3a5f', badgeText: '#60a5fa', shadow: 'rgba(0,0,0,0.3)',
}

interface LangCtx {
  locale: Locale; setLocale: (l: Locale) => void
  t: Translation; isRtl: boolean
  isDark: boolean; toggleDark: () => void; theme: Theme
}

const Ctx = createContext<LangCtx>({
  locale: 'ru', setLocale: () => {}, t: translations.ru as Translation,
  isRtl: false, isDark: false, toggleDark: () => {}, theme: light,
})

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null
  const m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'))
  return m ? decodeURIComponent(m[1]) : null
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const routeLocale = LOCALES.find(l => l.id === pathname.split('/')[1])?.id
  const [locale, setLocaleState] = useState<Locale>(routeLocale ?? 'ru')
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    if (routeLocale) {
      setLocaleState(routeLocale)
      try { localStorage.setItem('ui-locale', routeLocale) } catch {}
      return
    }
    try {
      const savedLang = localStorage.getItem('ui-locale') as Locale | null
      if (savedLang && translations[savedLang]) {
        setLocaleState(savedLang)
      } else {
        const geoLang = readCookie('geo-locale') as Locale | null
        if (geoLang && translations[geoLang]) setLocaleState(geoLang)
      }
      setIsDark(localStorage.getItem('ui-dark') === '1')
    } catch {}
  }, [routeLocale])

  const setLocale = (l: Locale) => {
    setLocaleState(l)
    try { localStorage.setItem('ui-locale', l) } catch {}
    try {
      const supabase = createClient()
      supabase.auth.getUser().then(({ data: { user } }) => {
        // @ts-ignore
        if (user) supabase.from('profiles').update({ locale: l }).eq('id', user.id).then(() => {})
      })
    } catch {}
  }
  const toggleDark = () => setIsDark(prev => {
    try { localStorage.setItem('ui-dark', prev ? '0' : '1') } catch {}
    return !prev
  })

  const isRtl = LOCALES.find(l => l.id === locale)?.rtl ?? false
  const theme = isDark ? dark : light

  useEffect(() => {
    const documentLanguage = locale === 'kz' ? 'kk' : locale
    document.documentElement.lang = documentLanguage
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr'
  }, [locale, isRtl])

  return (
    <Ctx.Provider value={{ locale, setLocale, t: translations[locale] as Translation, isRtl, isDark, toggleDark, theme }}>
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        style={{ color: theme.text, minHeight: '100vh', transition: 'color 0.2s' }}
      >
        {children}
      </div>
    </Ctx.Provider>
  )
}

export function useLang() { return useContext(Ctx) }
