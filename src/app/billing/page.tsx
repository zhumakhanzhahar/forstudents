// @ts-nocheck
'use client'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { useLang } from '@/lib/LanguageContext'
import AppNav from '@/components/AppNav'
import { PLAN_LIMITS } from '@/types/database'
import { getCurrentArticleUsage } from '@/lib/article-quota'

export default function BillingPage() {
  const { t, theme, isDark, toggleDark, locale } = useLang()
  const c = theme
  const b = t.billing
  const router = useRouter()
  const supabase = createClient()

  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState<any>(null)
  const [promoCode, setPromoCode] = useState('')
  const [promoLoading, setPromoLoading] = useState(false)
  const [promoMsg, setPromoMsg] = useState('')
  const [portalLoading, setPortalLoading] = useState(false)
  const [portalError, setPortalError] = useState('')

  const openPortal = async () => {
    setPortalLoading(true)
    setPortalError('')
    try {
      const res = await fetch('/api/ls/portal', { method: 'POST' })
      const data = await res.json()
      if (data.url) window.location.href = data.url
      else setPortalError(b.portalError)
    } catch {
      setPortalError(b.connectionError)
    }
    setPortalLoading(false)
  }

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth'); return }
      const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      if (prof) setProfile(prof)
      setLoading(false)
    }
    load()
  }, [])

  const applyPromo = async () => {
    if (!promoCode.trim()) return
    setPromoLoading(true)
    setPromoMsg('')
    const res = await fetch('/api/promo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: promoCode.trim().toUpperCase() }),
    })
    const data = await res.json()
    if (res.ok) {
      setPromoMsg('✓ ' + data.message)
      setPromoCode('')
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).single()
        if (prof) setProfile(prof)
      }
    } else {
      setPromoMsg('✗ ' + (data.error || b.promoInvalid))
    }
    setPromoLoading(false)
  }

  if (loading) return <main style={{ background: c.bg, minHeight: '100vh' }} />

  const plan: string = profile?.plan || 'free'
  const used: number = getCurrentArticleUsage(profile?.articles_used_this_month, profile?.articles_reset_at)
  const limit: number = (PLAN_LIMITS as any)[plan] ?? 3
  const pct = limit === -1 ? 0 : Math.min(100, Math.round((used / limit) * 100))

  const planColors: Record<string, string> = { free: '#64748b', basic: '#0891b2', student: '#2563eb', pro: '#7c3aed', unlimited: '#059669' }
  const planColor = planColors[plan] || '#64748b'

  const inputStyle: React.CSSProperties = {
    padding: '12px 14px', borderRadius: 10, border: `1.5px solid ${c.border}`,
    background: c.inputBg, color: c.text, fontSize: 14, outline: 'none', fontFamily: 'inherit',
  }
  const cardStyle: React.CSSProperties = {
    background: c.card, border: `1px solid ${c.border}`, borderRadius: 16, padding: '22px 26px', marginBottom: 16, boxShadow: `0 1px 4px ${c.shadow}`,
  }

  return (
    <main style={{ fontFamily: "'Segoe UI', Arial, sans-serif", background: c.bg, color: c.text, minHeight: '100vh' }}>
      <style>{`
        @media (max-width: 600px) {
          .billing-plan-header { flex-direction: column !important; align-items: flex-start !important; gap: 12px !important; }
          .billing-plan-buttons { width: 100% !important; }
          .billing-card { padding: 16px !important; }
          .billing-main-card { padding: 16px !important; }
          .billing-promo-row { flex-direction: column !important; }
          .billing-promo-row input, .billing-promo-row button { width: 100% !important; }
          .billing-history-scroll { overflow-x: auto !important; }
          .billing-history-inner { min-width: 440px; }
        }
      `}</style>
      <AppNav />

      <div style={{ maxWidth: 700, margin: '0 auto', padding: '2.5rem 1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 28 }}>
          <div style={{ width: 44, height: 44, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <span style={{ color: '#fff', fontSize: 20 }}>💳</span>
          </div>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 900, color: c.text, margin: 0 }}>{b.title}</h1>
            <p style={{ fontSize: 14, color: c.textMuted, margin: 0 }}>{b.subtitle}</p>
          </div>
        </div>

        {/* Current Plan */}
        <div className="billing-main-card" style={{ background: c.card, border: `2px solid ${planColor}`, borderRadius: 16, padding: '22px 26px', marginBottom: 16, boxShadow: `0 2px 12px ${c.shadow}` }}>
          <div className="billing-plan-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <p style={{ fontSize: 11, color: c.textMuted, margin: '0 0 4px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>{b.currentPlanLabel}</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 22, fontWeight: 900, color: c.text }}>{(b.planNames as any)[plan] || plan}</span>
                <span style={{ fontSize: 11, background: planColor, color: '#fff', padding: '2px 10px', borderRadius: 20, fontWeight: 700 }}>
                  {plan.toUpperCase()}
                </span>
              </div>
            </div>
            <div className="billing-plan-buttons" style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link href="/pricing" style={{ padding: '10px 20px', borderRadius: 10, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', textDecoration: 'none', fontWeight: 700, fontSize: 14, boxShadow: '0 2px 8px rgba(99,102,241,0.3)' }}>
                {b.changePlan}
              </Link>
              {plan !== 'free' && (
                <div>
                  <button onClick={openPortal} disabled={portalLoading} style={{ padding: '10px 18px', borderRadius: 9, background: c.toggleBg, color: c.text, border: `1px solid ${c.border}`, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 700, fontSize: 14 }}>
                    {portalLoading ? '...' : b.manage}
                  </button>
                  {portalError && <p style={{ fontSize: 12, color: c.danger, margin: '6px 0 0' }}>{portalError}</p>}
                </div>
              )}
            </div>
          </div>
          {plan !== 'free' && profile?.plan_expires_at && (() => {
            const expiry = new Date(profile.plan_expires_at)
            const daysRemaining = Math.max(0, Math.ceil((expiry.getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
            const isExpiringSoon = daysRemaining <= 3
            const badgeBg = daysRemaining === 0 ? '#ef4444' : isExpiringSoon ? '#f59e0b' : '#059669'
            return (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, padding: '10px 14px', background: c.toggleBg, borderRadius: 10, border: `1px solid ${isExpiringSoon ? '#ef4444' : c.border}` }}>
                <span style={{ fontSize: 15 }}>📅</span>
                <div style={{ flex: 1 }}>
                  <span style={{ fontSize: 12, color: c.textMuted }}>{b.activeTil} </span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: isExpiringSoon ? '#ef4444' : c.text }}>
                    {expiry.toLocaleDateString(locale === 'kz' ? 'kk-KZ' : locale === 'ar' ? 'ar-SA' : locale === 'de' ? 'de-DE' : locale === 'fr' ? 'fr-FR' : locale === 'es' ? 'es-ES' : locale === 'pt' ? 'pt-BR' : locale === 'en' ? 'en-US' : 'ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </span>
                </div>
                <span style={{ fontSize: 12, fontWeight: 800, background: badgeBg, color: '#fff', padding: '3px 10px', borderRadius: 20, whiteSpace: 'nowrap' }}>
                  {(b.daysLeft as (n: number) => string)(daysRemaining)}
                </span>
                {isExpiringSoon && <span style={{ fontSize: 11, color: '#ef4444', fontWeight: 700 }}>{b.expiresSoon}</span>}
              </div>
            )
          })()}
          {limit !== -1 ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: c.textMuted, marginBottom: 6 }}>
                <span>{b.usedThisMonth}</span>
                <span style={{ fontWeight: 700, color: c.text }}>{used} / {limit} {b.articles}</span>
              </div>
              <div style={{ height: 8, background: c.border, borderRadius: 4, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${pct}%`, background: pct >= 90 ? '#ef4444' : pct >= 70 ? '#f59e0b' : c.primary, borderRadius: 4, transition: 'width 0.3s' }} />
              </div>
              <p style={{ fontSize: 12, color: c.textLight, marginTop: 6 }}>{b.limitResetsMonthly}</p>
            </div>
          ) : (
            <p style={{ fontSize: 13, color: c.success, fontWeight: 600 }}>{b.unlimitedIncluded}</p>
          )}
        </div>

        {/* Promo Code */}
        <div className="billing-card" style={cardStyle}>
          <h2 style={{ fontSize: 15, fontWeight: 800, color: c.text, margin: '0 0 6px' }}>{b.promoTitle}</h2>
          <p style={{ fontSize: 13, color: c.textMuted, margin: '0 0 16px' }}>{b.promoDesc}</p>
          <div className="billing-promo-row" style={{ display: 'flex', gap: 10 }}>
            <input
              value={promoCode}
              onChange={e => setPromoCode(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === 'Enter' && applyPromo()}
              placeholder={b.promoPlaceholder}
              style={{ ...inputStyle, flex: 1 }}
            />
            <button onClick={applyPromo} disabled={promoLoading} style={{ padding: '11px 20px', borderRadius: 9, background: c.primary, color: '#fff', border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 700, fontSize: 14, whiteSpace: 'nowrap' }}>
              {promoLoading ? b.promoApplying : b.promoApply}
            </button>
          </div>
          {promoMsg && (
            <p style={{ fontSize: 13, marginTop: 10, color: promoMsg.startsWith('✓') ? c.success : c.danger, fontWeight: 600 }}>{promoMsg}</p>
          )}
          <p style={{ fontSize: 12, color: c.textLight, marginTop: 8 }}>{b.promoHint}</p>
        </div>

        {/* Kaspi Payment */}
        <div className="billing-card" style={cardStyle}>
          <h2 style={{ fontSize: 15, fontWeight: 800, color: c.text, margin: '0 0 6px' }}>{b.kaspiTitle}</h2>
          <p style={{ fontSize: 13, color: c.textMuted, margin: '0 0 16px' }}>{b.kaspiDesc}</p>
          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ flexShrink: 0, width: 180, overflow: 'hidden', borderRadius: 12, border: `1px solid ${c.border}` }}>
              <img src="/kaspi-qr.png" alt="Kaspi QR" style={{ width: 180, display: 'block' }} />
            </div>
            <div>
              <p style={{ fontSize: 13, color: c.textMuted, margin: '0 0 12px', lineHeight: 1.7 }}>
                {(b.kaspiSteps as string[]).map((step, i) => (
                  <span key={i}>{i + 1}. {step}<br /></span>
                ))}
              </p>
              <Link href="/pricing" style={{ padding: '10px 18px', borderRadius: 9, background: '#f5a623', color: '#fff', textDecoration: 'none', fontWeight: 700, fontSize: 14, display: 'inline-block' }}>
                {b.selectPlan}
              </Link>
            </div>
          </div>
        </div>

        {/* Cashback */}
        <div className="billing-card" style={cardStyle}>
          <h2 style={{ fontSize: 15, fontWeight: 800, color: c.text, margin: '0 0 6px' }}>{b.cashbackTitle}</h2>
          <p style={{ fontSize: 13, color: c.textMuted, margin: '0 0 16px' }}>{b.cashbackDesc}</p>
          <div style={{ background: c.toggleBg, borderRadius: 10, padding: '14px 16px', border: `1px solid ${c.border}` }}>
            <p style={{ fontSize: 13, color: c.text, margin: '0 0 8px', fontWeight: 600 }}>{b.cashbackHow}</p>
            <ol style={{ fontSize: 13, color: c.textMuted, margin: 0, paddingLeft: 18, lineHeight: 1.8 }}>
              {(b.cashbackSteps as string[]).map((step, i) => (
                <li key={i} dangerouslySetInnerHTML={{ __html: step.replace('support@forstudents.online', '<strong>support@forstudents.online</strong>').replace('REVIEW2026', '<strong>REVIEW2026</strong>') }} />
              ))}
            </ol>
          </div>
          <p style={{ fontSize: 12, color: c.textLight, marginTop: 10 }}>{b.cashbackHint}</p>
        </div>

        {/* Payment History */}
        <div className="billing-card" style={{ ...cardStyle, marginBottom: 0 }}>
          <h2 style={{ fontSize: 15, fontWeight: 800, color: c.text, margin: '0 0 16px' }}>{b.historyTitle}</h2>
          {plan !== 'free' && profile?.plan_expires_at ? (() => {
            const expiry = new Date(profile.plan_expires_at)
            const purchased = new Date(expiry.getTime() - 30 * 24 * 60 * 60 * 1000)
            const isActive = expiry > new Date()
            const planColor: Record<string, string> = { basic: '#0891b2', student: '#2563eb', pro: '#7c3aed', unlimited: '#059669' }
            const LOCALE_MAP: Record<string, string> = { kz: 'kk-KZ', ar: 'ar-SA', de: 'de-DE', fr: 'fr-FR', es: 'es-ES', pt: 'pt-BR', en: 'en-US', ru: 'ru-RU' }
            const fmt = (d: Date) => d.toLocaleString(LOCALE_MAP[locale] ?? 'ru-RU', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
            return (
              <div className="billing-history-scroll">
                <div className="billing-history-inner">
                  {/* Table header */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr 1.4fr auto', gap: 8, padding: '6px 12px', borderRadius: 8, background: c.toggleBg, marginBottom: 8 }}>
                    {[b.historyPlanCol, b.historyPurchasedCol, b.historyExpiresCol, b.historyStatusCol].map(col => (
                      <span key={col as string} style={{ fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: c.textMuted }}>{col}</span>
                    ))}
                  </div>
                  {/* Row */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr 1.4fr auto', gap: 8, padding: '12px 12px', borderRadius: 10, border: `1px solid ${c.border}`, alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                      <span style={{ fontSize: 11, background: planColor[plan] || '#64748b', color: '#fff', padding: '2px 9px', borderRadius: 20, fontWeight: 700 }}>{plan.toUpperCase()}</span>
                      <span style={{ fontSize: 13, fontWeight: 700, color: c.text }}>{(b.planNames as any)[plan]}</span>
                    </div>
                    <span style={{ fontSize: 12, color: c.textMuted }}>{fmt(purchased)}</span>
                    <span style={{ fontSize: 12, color: c.textMuted }}>{fmt(expiry)}</span>
                    <span style={{ fontSize: 11, fontWeight: 700, background: isActive ? '#dcfce7' : '#fee2e2', color: isActive ? '#16a34a' : '#dc2626', padding: '3px 10px', borderRadius: 20, whiteSpace: 'nowrap' }}>
                      {isActive ? b.historyStatusActive : b.historyStatusExpired}
                    </span>
                  </div>
                </div>
              </div>
            )
          })() : (
            <div style={{ textAlign: 'center', padding: '30px 0', color: c.textLight }}>
              <p style={{ fontSize: 32, margin: '0 0 8px' }}>🧾</p>
              <p style={{ fontSize: 14, margin: '0 0 8px' }}>{b.historyEmpty}</p>
              <Link href="/pricing" style={{ fontSize: 13, color: c.primary }}>{b.selectPlan}</Link>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
