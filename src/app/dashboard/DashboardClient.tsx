'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import type { Profile, Article, ArticleType } from '@/types/database'
import { PLAN_LIMITS, PLAN_LABELS, ARTICLE_TYPE_LABELS } from '@/types/database'
import Link from 'next/link'
import { useLang } from '@/lib/LanguageContext'
import AppNav from '@/components/AppNav'

type CitationStyle = 'gost' | 'apa' | 'mla'

interface Props { profile: Profile | null; initialArticles: Article[]; initialUsedCount: number }

export default function DashboardClient({ profile, initialArticles, initialUsedCount }: Props) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const supabase = createClient()
  const { t, theme, isDark, locale } = useLang()
  const [paymentSuccess, setPaymentSuccess] = useState(searchParams.get('success') === 'true')
  const d = t.dashboard
  const c = theme

  const [topic, setTopic] = useState('')
  const [articleType, setArticleType] = useState<ArticleType>('overview')
  const [lang, setLang] = useState<'ru' | 'kz' | 'en' | 'es' | 'pt' | 'ar' | 'fr' | 'de'>('ru')
  const [wordCount, setWordCount] = useState(1500)
  const [citationStyle, setCitationStyle] = useState<CitationStyle>('gost')
  const [specialty, setSpecialty] = useState('')
  const [generating, setGenerating] = useState(false)
  const [articles, setArticles] = useState<Article[]>(initialArticles)
  const [error, setError] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [progressStep, setProgressStep] = useState(0)
  const [progressPct, setProgressPct] = useState(0)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const progressIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const [usedCount, setUsedCount] = useState(initialUsedCount)
  const LOCALE_MAP: Record<string, string> = { kz: 'kk-KZ', ar: 'ar-SA', de: 'de-DE', fr: 'fr-FR', es: 'es-ES', pt: 'pt-BR', en: 'en-US', ru: 'ru-RU' }
  const dateLocale = LOCALE_MAP[locale] ?? 'ru-RU'
  const isPlanExpired = !!(profile?.plan_expires_at && new Date(profile.plan_expires_at) < new Date())
  const effectivePlan = isPlanExpired ? 'free' : (profile?.plan ?? 'free')
  const PLAN_MAX_WORDS: Record<string, number> = { free: 1500, basic: 2500, student: 3100, pro: 3100 }
  const planMaxWords = PLAN_MAX_WORDS[effectivePlan] ?? 1500
  const limit     = PLAN_LIMITS[effectivePlan]
  const used      = usedCount
  const remaining = limit === -1 ? '∞' : Math.max(0, limit - used)
  const isAtLimit = isPlanExpired || (limit !== -1 && used >= limit)

  const steps = d.generatingSteps as unknown as string[]

  useEffect(() => {
    if (generating) {
      setProgressStep(0); setProgressPct(0)
      let currentStep = 0; let pct = 0
      progressIntervalRef.current = setInterval(() => {
        pct += 2
        if (pct >= 100) pct = 100
        if (pct >= (currentStep + 1) * (100 / steps.length) && currentStep < steps.length - 1) currentStep++
        setProgressPct(pct)
        setProgressStep(currentStep)
      }, 600)
    } else {
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current)
      setProgressPct(100)
    }
    return () => { if (progressIntervalRef.current) clearInterval(progressIntervalRef.current) }
  }, [generating])

  useEffect(() => {
    if (!profile?.articles_reset_at) return

    let resetAt = Date.parse(profile.articles_reset_at)
    if (!Number.isFinite(resetAt)) return

    let timer: ReturnType<typeof setTimeout>
    const scheduleReset = () => {
      const delay = resetAt - Date.now()
      if (delay > 0) {
        timer = setTimeout(scheduleReset, delay)
        return
      }

      setUsedCount(0)
      const now = new Date()
      resetAt = Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)
      timer = setTimeout(scheduleReset, resetAt - Date.now())
    }

    scheduleReset()
    return () => clearTimeout(timer)
  }, [profile?.articles_reset_at])

  const handleLogout = async () => { await supabase.auth.signOut(); router.push('/'); router.refresh() }

  const handleGenerate = async () => {
    if (!topic.trim() || generating || isAtLimit) return
    setGenerating(true); setError('')
    try {
      const res = await fetch('/api/generate', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, type: articleType, lang, wordCount, citationStyle, specialty }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(res.status === 429 ? d.limitMsg(data.limit) : d.generationError)
        return
      }
      setUsedCount(data.used)
      setArticles(prev => [data.article, ...prev])
      setTopic('')
      router.push(`/articles/${data.article.id}`)
    } catch {
      setError(d.networkError)
    } finally {
      setGenerating(false)
    }
  }

  const applySuggestion = (s: string) => { setTopic(s); setShowSuggestions(false); textareaRef.current?.focus() }

  const ARTICLE_TYPES = [
    { id: 'overview' as ArticleType, emoji: '📊', ...d.types.overview },
    { id: 'research' as ArticleType, emoji: '🔬', ...d.types.research },
    { id: 'comparative' as ArticleType, emoji: '⚖️', ...d.types.comparative },
    { id: 'critical' as ArticleType, emoji: '💡', ...d.types.critical },
  ]

  const DASH_SPECS = [
    { slug: 'medicine',    icon: '🏥', ru: 'Медицина',   kz: 'Медицина',   en: 'Medicine',     es: 'Medicina',    pt: 'Medicina',    ar: 'الطب',           fr: 'Médecine',    de: 'Medizin' },
    { slug: 'economics',   icon: '📈', ru: 'Экономика',  kz: 'Экономика',  en: 'Economics',    es: 'Economía',    pt: 'Economia',    ar: 'الاقتصاد',       fr: 'Économie',    de: 'Wirtschaft' },
    { slug: 'law',         icon: '⚖️', ru: 'Право',      kz: 'Құқық',      en: 'Law',          es: 'Derecho',     pt: 'Direito',     ar: 'القانون',        fr: 'Droit',       de: 'Recht' },
    { slug: 'engineering', icon: '⚙️', ru: 'Инженерия',  kz: 'Инженерия',  en: 'Engineering',  es: 'Ingeniería',  pt: 'Engenharia',  ar: 'الهندسة',        fr: 'Ingénierie',  de: 'Ingenieurwesen' },
    { slug: 'psychology',  icon: '🧠', ru: 'Психология', kz: 'Психология', en: 'Psychology',   es: 'Psicología',  pt: 'Psicologia',  ar: 'علم النفس',      fr: 'Psychologie', de: 'Psychologie' },
    { slug: 'history',     icon: '📜', ru: 'История',    kz: 'Тарих',      en: 'History',      es: 'Historia',    pt: 'História',    ar: 'التاريخ',        fr: 'Histoire',    de: 'Geschichte' },
    { slug: 'it',          icon: '💻', ru: 'IT',          kz: 'IT',          en: 'IT',           es: 'Informática', pt: 'Informática', ar: 'تقنية المعلومات', fr: 'Informatique', de: 'Informatik' },
    { slug: 'business',    icon: '💼', ru: 'Менеджмент', kz: 'Менеджмент', en: 'Business',     es: 'Negocios',    pt: 'Negócios',    ar: 'إدارة الأعمال',  fr: 'Commerce',    de: 'Management' },
    { slug: 'pedagogy',    icon: '📚', ru: 'Педагогика', kz: 'Педагогика', en: 'Education',    es: 'Pedagogía',   pt: 'Pedagogia',   ar: 'التربية',        fr: 'Pédagogie',   de: 'Pädagogik' },
    { slug: 'ecology',     icon: '🌿', ru: 'Экология',   kz: 'Экология',   en: 'Ecology',      es: 'Ecología',    pt: 'Ecologia',    ar: 'علم البيئة',     fr: 'Écologie',    de: 'Ökologie' },
  ] as const

  const SPEC_UI: Record<string, { label: string; optional: string; general: string }> = {
    ru: { label: 'Специальность', optional: 'необязательно',   general: 'Общая' },
    kz: { label: 'Мамандық',      optional: 'міндетті емес',   general: 'Жалпы' },
    en: { label: 'Specialty',     optional: 'optional',         general: 'General' },
    es: { label: 'Especialidad',  optional: 'opcional',         general: 'General' },
    pt: { label: 'Especialidade', optional: 'opcional',         general: 'Geral' },
    ar: { label: 'التخصص',        optional: 'اختياري',          general: 'عام' },
    fr: { label: 'Spécialité',    optional: 'facultatif',       general: 'Générale' },
    de: { label: 'Fachrichtung',  optional: 'optional',         general: 'Allgemein' },
  }
  const specUI = SPEC_UI[locale] ?? SPEC_UI.en
  const specLabel = specUI.label
  const specOptional = specUI.optional
  const specGeneral = specUI.general

  const TYPE_GRADIENTS: Record<string, string> = {
    overview: 'linear-gradient(135deg,#2563eb,#3b82f6)',
    research: 'linear-gradient(135deg,#7c3aed,#a855f7)',
    comparative: 'linear-gradient(135deg,#0891b2,#06b6d4)',
    critical: 'linear-gradient(135deg,#d97706,#f59e0b)',
  }

  const pillActive: React.CSSProperties = {
    background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff',
    boxShadow: '0 2px 8px rgba(99,102,241,0.3)',
  }

  return (
    <div style={{ minHeight: '100vh', background: c.bg, fontFamily: "'Segoe UI', Arial, sans-serif", color: c.text }}>
      <style>{`
        @media (max-width: 640px) {
          .type-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .dash-counter { display: none !important; }
          .articles-grid { grid-template-columns: 1fr !important; }
          .dash-outer { padding: 1.25rem 0.75rem 3rem !important; }
          .gen-card-header { padding: 1rem 1.25rem !important; }
          .gen-card-inner { padding: 1.25rem 1rem 1.5rem !important; }
          .lang-wc-grid { grid-template-columns: 1fr 1fr !important; gap: 10px !important; }
          .lang-wc-grid > .lang-section { grid-column: 1 / -1; }
          .gen-footer { flex-direction: column-reverse !important; gap: 8px !important; }
          .gen-btn { width: 100% !important; justify-content: center !important; }
          .shortcut-hint { display: none !important; }
          .topic-area { font-size: 16px !important; }
          .lang-pill span.lang-label { display: none !important; }
          .type-desc { display: none !important; }
          .type-btn div:nth-child(2) { font-size: 13px !important; margin-bottom: 0 !important; }
          .spec-chip { font-size: 11px !important; padding: 5px 10px !important; }
        }
        .type-btn { transition: all 0.18s; }
        .type-btn:hover { transform: translateY(-2px); }
        .article-card { transition: transform 0.15s, box-shadow 0.15s; }
        .article-card:hover { transform: translateY(-3px); box-shadow: 0 8px 28px rgba(0,0,0,0.13) !important; }
        .gen-btn { transition: all 0.18s; }
        .gen-btn:not(:disabled):hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(99,102,241,0.45) !important; }
        .lang-pill { transition: all 0.15s; }
        .lang-pill:hover { opacity: 0.9; }
        .topic-area:focus { border-color: #2563eb !important; box-shadow: 0 0 0 3px rgba(37,99,235,0.12) !important; }
        @keyframes progress-shine {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        .progress-bar-inner {
          background: linear-gradient(90deg, #2563eb, #7c3aed, #2563eb);
          background-size: 200% auto;
          animation: progress-shine 2s linear infinite;
        }
      `}</style>

      {/* Plan expired banner */}
      {isPlanExpired && (
        <div style={{ background: 'linear-gradient(135deg,#dc2626,#ef4444)', color: '#fff', padding: '14px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 14, fontWeight: 600, boxShadow: '0 2px 12px rgba(220,38,38,0.3)', gap: 12, flexWrap: 'wrap' }}>
          <span>{d.planExpiredBanner}</span>
          <Link href="/pricing" style={{ background: '#fff', color: '#dc2626', padding: '7px 18px', borderRadius: 8, fontWeight: 700, textDecoration: 'none', fontSize: 13, whiteSpace: 'nowrap' }}>{d.planExpiredRenew}</Link>
        </div>
      )}

      {/* Payment success banner */}
      {paymentSuccess && (
        <div style={{ background: 'linear-gradient(135deg,#059669,#10b981)', color: '#fff', padding: '14px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 14, fontWeight: 600, boxShadow: '0 2px 12px rgba(16,185,129,0.3)' }}>
          <span>{d.paymentSuccess}</span>
          <button onClick={() => setPaymentSuccess(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: 20, lineHeight: 1, opacity: 0.8 }}>×</button>
        </div>
      )}

      <AppNav onLogout={handleLogout} rightSlot={
        <div className="dash-counter" style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: c.textMuted, whiteSpace: 'nowrap', padding: '5px 12px', background: c.toggleBg, borderRadius: 8 }}>
          <span style={{ fontWeight: 700, color: c.text }}>{remaining}</span>
          <span>{d.articlesLeft}</span>
          {profile && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 1 }}>
              <span style={{ fontSize: 11, fontWeight: 700, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', padding: '2px 8px', borderRadius: 20 }}>
                {PLAN_LABELS[profile.plan]}
              </span>
              {(profile.plan === 'basic' || profile.plan === 'student' || profile.plan === 'pro') && profile.plan_expires_at && (
                <span style={{ fontSize: 10, color: c.textLight, lineHeight: 1 }}>
                  {locale === 'kz'
                    ? `${new Date(profile.plan_expires_at).toLocaleDateString(dateLocale, { day: 'numeric', month: 'short' })} ${d.planExpiresUntil}`
                    : `${d.planExpiresUntil} ${new Date(profile.plan_expires_at).toLocaleDateString(dateLocale, { day: 'numeric', month: 'short' })}`}
                </span>
              )}
            </div>
          )}
        </div>
      } />

      <div className="dash-outer" style={{ maxWidth: 1100, margin: '0 auto', padding: '2.5rem 1.5rem 4rem' }}>

        {/* Generator card */}
        <div style={{ background: c.card, border: `1px solid ${c.border}`, borderRadius: 24, marginBottom: '2.5rem', boxShadow: `0 4px 32px ${c.shadow}` }}>

          {/* Card header with gradient accent */}
          <div className="gen-card-header" style={{ background: 'linear-gradient(135deg,#1e3a8a,#312e81,#4c1d95)', padding: '1.5rem 2rem', display: 'flex', alignItems: 'center', gap: 12, borderRadius: '24px 24px 0 0' }}>
            <div style={{ width: 42, height: 42, background: 'rgba(255,255,255,0.15)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0, backdropFilter: 'blur(4px)' }}>
              ✨
            </div>
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 900, margin: 0, color: '#fff' }}>{d.newArticle}</h1>
              <p style={{ margin: 0, fontSize: 13, color: 'rgba(255,255,255,0.65)', marginTop: 2 }}>{d.aiGenSubtitle}</p>
            </div>
          </div>

          <div className="gen-card-inner" style={{ padding: '1.75rem 2rem 2rem', position: 'relative' }}>

            {isAtLimit && (
              <div style={{
                position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                background: isDark ? 'rgba(15,23,42,0.94)' : 'rgba(249,250,251,0.94)',
                zIndex: 10, borderRadius: '0 0 24px 24px',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                padding: '2rem', textAlign: 'center', backdropFilter: 'blur(6px)',
              }}>
                <div style={{ fontSize: 56, marginBottom: 18, lineHeight: 1 }}>{isPlanExpired ? '⏰' : '🔒'}</div>
                <h2 style={{ fontSize: 22, fontWeight: 900, color: c.text, margin: '0 0 12px' }}>
                  {isPlanExpired ? d.planExpiredBanner : d.limitMsg(limit)}
                </h2>
                <p style={{ fontSize: 14, color: c.textMuted, margin: '0 0 28px', maxWidth: 380 }}>
                  {isPlanExpired
                    ? ({ ru: 'Продлите или купите тариф, чтобы продолжить создавать статьи.', kz: 'Мақала жасауды жалғастыру үшін тарифті жаңартыңыз немесе сатып алыңыз.', en: 'Renew or purchase a plan to continue generating articles.', es: 'Renueva o compra un plan para continuar generando artículos.', pt: 'Renove ou compre um plano para continuar gerando artigos.', ar: 'جدّد خطتك أو اشتر خطة جديدة لمواصلة إنشاء المقالات.', fr: 'Renouvelez ou achetez un plan pour continuer à générer des articles.', de: 'Erneuern oder kaufen Sie einen Plan, um Artikel weiterhin zu erstellen.' } as Record<string,string>)[locale] ?? 'Renew or purchase a plan to continue generating articles.'
                    : ({ ru: 'Вы использовали все статьи этого месяца. Обновите тариф, чтобы продолжить.', kz: 'Осы айдың барлық мақалаларын жаздыңыз. Жалғастыру үшін тарифті жаңартыңыз.', en: "You've used all your articles this month. Upgrade to continue.", es: 'Has agotado todos los artículos de este mes. Actualiza tu plan para continuar.', pt: 'Você usou todos os artigos deste mês. Atualize seu plano para continuar.', ar: 'لقد استنفدت جميع مقالاتك هذا الشهر. قم بترقية خطتك للمتابعة.', fr: 'Vous avez utilisé tous vos articles ce mois-ci. Mettez à niveau pour continuer.', de: 'Sie haben alle Artikel dieses Monats verbraucht. Upgraden Sie, um fortzufahren.' } as Record<string,string>)[locale] ?? "You've used all your articles this month. Upgrade to continue."
                  }
                </p>
                <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <Link href="/pricing" style={{
                    display: 'inline-flex', alignItems: 'center', gap: 8, textDecoration: 'none',
                    background: 'linear-gradient(135deg,#2563eb,#7c3aed)',
                    color: '#fff', borderRadius: 13, padding: '13px 30px',
                    fontSize: 15, fontWeight: 800,
                    boxShadow: '0 4px 16px rgba(99,102,241,0.35)',
                  }}>
                    {d.upgradePlan}
                  </Link>
                  <Link href="/billing" style={{
                    display: 'inline-flex', alignItems: 'center', gap: 8, textDecoration: 'none',
                    background: c.card, color: c.text, borderRadius: 13, padding: '13px 24px',
                    fontSize: 14, fontWeight: 700, border: `1.5px solid ${c.border}`,
                  }}>
                    {d.planExpiredRenew}
                  </Link>
                </div>
              </div>
            )}

            {/* Article type */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: c.textMuted, marginBottom: 10 }}>{d.articleType}</label>
              <div className="type-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
                {ARTICLE_TYPES.map(({ id, emoji, label, desc }) => {
                  const selected = articleType === id
                  return (
                    <button key={id} onClick={() => setArticleType(id)} className="type-btn" style={{
                      border: `2px solid ${selected ? 'transparent' : c.border}`,
                      borderRadius: 14, padding: '14px 8px 12px', cursor: 'pointer', textAlign: 'center',
                      background: selected ? TYPE_GRADIENTS[id] : c.inputBg,
                      fontFamily: 'inherit', outline: 'none',
                      boxShadow: selected ? '0 4px 16px rgba(99,102,241,0.25)' : 'none',
                    }}>
                      <div style={{ fontSize: 22, marginBottom: 6, lineHeight: 1 }}>{emoji}</div>
                      <div style={{ fontSize: 15, fontWeight: 800, color: selected ? '#fff' : c.text, marginBottom: 4 }}>{label}</div>
                      <div className="type-desc" style={{ fontSize: 12, fontWeight: 600, color: selected ? 'rgba(255,255,255,0.85)' : c.textMuted, lineHeight: 1.3 }}>{desc}</div>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Specialty */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: c.textMuted, marginBottom: 10 }}>
                {specLabel} <span style={{ fontSize: 10, fontWeight: 500, textTransform: 'none', letterSpacing: 0, color: c.textLight }}>({specOptional})</span>
              </label>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button className="spec-chip" onClick={() => setSpecialty('')} style={{ flexShrink: 0, padding: '6px 14px', borderRadius: 20, border: `1.5px solid ${specialty === '' ? '#2563eb' : c.border}`, background: specialty === '' ? (isDark ? 'rgba(37,99,235,0.2)' : '#eff6ff') : c.inputBg, color: specialty === '' ? '#2563eb' : c.textMuted, fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
                  {specGeneral}
                </button>
                {DASH_SPECS.map((sp) => {
                  const name = (sp as any)[locale] ?? sp.en
                  const { slug, icon } = sp
                  const active = specialty === slug
                  return (
                    <button key={slug} className="spec-chip" onClick={() => setSpecialty(active ? '' : slug)} style={{ flexShrink: 0, padding: '6px 14px', borderRadius: 20, border: `1.5px solid ${active ? '#2563eb' : c.border}`, background: active ? (isDark ? 'rgba(37,99,235,0.2)' : '#eff6ff') : c.inputBg, color: active ? '#2563eb' : c.textMuted, fontSize: 12, fontWeight: active ? 700 : 500, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 5 }}>
                      <span style={{ fontSize: 13 }}>{icon}</span>
                      <span>{name}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Lang / Volume / Citation */}
            <div className="lang-wc-grid" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', gap: 14, marginBottom: '1.5rem' }}>
              <div className="lang-section">
                <label style={{ display: 'block', fontSize: 11, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: c.textMuted, marginBottom: 10 }}>{d.language}</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5, background: c.toggleBg, borderRadius: 11, padding: 4, border: `1px solid ${c.border}` }}>
                  {([
                    { id: 'ru', label: 'RU', flag: 'ru' },
                    { id: 'kz', label: 'KZ', flag: 'kz' },
                    { id: 'en', label: 'EN', flag: 'us' },
                    { id: 'fr', label: 'FR', flag: 'fr' },
                    { id: 'de', label: 'DE', flag: 'de' },
                    { id: 'es', label: 'ES', flag: 'es' },
                    { id: 'pt', label: 'PT', flag: 'pt' },
                    { id: 'ar', label: 'AR', flag: 'sa' },
                  ] as const).map(({ id, label, flag }) => (
                    <button key={id} onClick={() => setLang(id)} className="lang-pill" style={{
                      padding: '7px 4px', borderRadius: 7, border: 'none', cursor: 'pointer',
                      fontSize: 11, fontWeight: 700, fontFamily: 'inherit',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
                      ...(lang === id ? pillActive : { background: 'transparent', color: c.textMuted }),
                    }}>
                      <img src={`https://flagcdn.com/w80/${flag}.png`} width="20" height="15" style={{ borderRadius: 2, flexShrink: 0 }} alt={label} />
                      <span className="lang-label">{label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: c.textMuted, marginBottom: 10 }}>{d.volume}</label>
                <div style={{ display: 'flex', flexDirection: 'column', background: c.toggleBg, borderRadius: 11, padding: 4, gap: 3, border: `1px solid ${c.border}`, height: 'calc(100% - 27px)' }}>
                  {([{ value: 1500, ...d.volumes[0] }, { value: 2500, ...d.volumes[1] }, { value: 3100, ...d.volumes[2] }]).map(({ value, label, sub }) => {
                    const locked = value > planMaxWords
                    return (
                      <button key={value} onClick={() => !locked && setWordCount(value)} style={{
                        flex: 1, padding: '6px 10px', borderRadius: 8, border: 'none',
                        cursor: locked ? 'not-allowed' : 'pointer',
                        fontFamily: 'inherit', textAlign: 'left', position: 'relative',
                        opacity: locked ? 0.4 : 1,
                        ...(wordCount === value && !locked ? pillActive : { background: 'transparent', color: c.textMuted }),
                      }}>
                        <div style={{ fontSize: 12, fontWeight: 700, color: wordCount === value && !locked ? '#fff' : c.text }}>{label}</div>
                        <div style={{ fontSize: 10, color: wordCount === value && !locked ? 'rgba(255,255,255,0.7)' : c.textLight }}>{locked ? '🔒' : sub}</div>
                      </button>
                    )
                  })}
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: c.textMuted, marginBottom: 10 }}>{d.citationStyle}</label>
                <div style={{ display: 'flex', flexDirection: 'column', background: c.toggleBg, borderRadius: 11, padding: 4, gap: 3, border: `1px solid ${c.border}`, height: 'calc(100% - 27px)' }}>
                  {([
                    { id: 'gost' as CitationStyle, name: 'ГОСТ', desc: d.citationDescs.gost },
                    { id: 'apa' as CitationStyle, name: 'APA', desc: d.citationDescs.apa },
                    { id: 'mla' as CitationStyle, name: 'MLA', desc: d.citationDescs.mla },
                  ]).map(s => (
                    <button key={s.id} onClick={() => setCitationStyle(s.id)} style={{
                      flex: 1, padding: '6px 10px', borderRadius: 8, border: 'none', cursor: 'pointer',
                      fontFamily: 'inherit', textAlign: 'left',
                      ...(citationStyle === s.id ? pillActive : { background: 'transparent', color: c.textMuted }),
                    }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: citationStyle === s.id ? '#fff' : c.text }}>{s.name}</div>
                      <div style={{ fontSize: 10, color: citationStyle === s.id ? 'rgba(255,255,255,0.7)' : c.textLight }}>{s.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Topic */}
            <div style={{ marginBottom: '1.5rem', position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: c.textMuted }}>{d.topic}</label>
                <span style={{ fontSize: 11, color: topic.length > 200 ? c.danger : c.textLight }}>{topic.length}/300</span>
              </div>
              <textarea
                ref={textareaRef}
                value={topic}
                onChange={e => setTopic(e.target.value.slice(0, 300))}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                onKeyDown={e => { if (e.key === 'Enter' && e.metaKey) handleGenerate() }}
                placeholder={d.topicPlaceholder}
                rows={4}
                disabled={isAtLimit}
                className="topic-area"
                style={{ width: '100%', border: `1.5px solid ${c.border}`, borderRadius: 12, padding: '14px 16px', fontSize: 14, color: c.text, resize: 'none', fontFamily: 'inherit', background: isAtLimit ? c.toggleBg : c.inputBg, outline: 'none', lineHeight: 1.7, boxSizing: 'border-box', transition: 'border-color 0.15s, box-shadow 0.15s' }}
              />
              {showSuggestions && !topic && !isAtLimit && (
                <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 20, background: c.card, border: `1px solid ${c.border}`, borderRadius: 12, boxShadow: `0 10px 30px ${c.shadow}`, overflow: 'hidden', marginTop: 6, maxHeight: 320, overflowY: 'auto' }}>
                  <div style={{ padding: '10px 16px 7px', fontSize: 10, fontWeight: 800, color: c.textLight, letterSpacing: '0.08em', textTransform: 'uppercase', borderBottom: `1px solid ${c.border}` }}>{d.popularTopics}</div>
                  {(d.topics as unknown as string[]).map((s, i) => (
                    <button key={i} onMouseDown={() => applySuggestion(s)} style={{ display: 'flex', alignItems: 'center', width: '100%', textAlign: 'left', padding: '10px 16px', fontSize: 13, color: c.text, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', borderTop: i > 0 ? `1px solid ${c.border}` : 'none', overflow: 'hidden' }}
                      onMouseEnter={e => (e.currentTarget.style.background = c.toggleBg)}
                      onMouseLeave={e => (e.currentTarget.style.background = 'none')}>
                      <span style={{ marginRight: 8, opacity: 0.5, flexShrink: 0 }}>→</span>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {error && (
              <div style={{ color: c.danger, fontSize: 13, marginBottom: '1.25rem', padding: '12px 16px', background: c.dangerLight, border: `1px solid ${c.danger}`, borderRadius: 10, display: 'flex', gap: 8, alignItems: 'center' }}>
                <span style={{ fontSize: 16, flexShrink: 0 }}>⚠️</span><span>{error}</span>
              </div>
            )}

            <div className="gen-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <span className="shortcut-hint" style={{ fontSize: 12, color: c.textLight }}>{d.shortcut}</span>
              <button onClick={handleGenerate} disabled={!topic.trim() || generating || isAtLimit} className="gen-btn" style={{
                background: !topic.trim() || generating || isAtLimit
                  ? (isDark ? 'rgba(37,99,235,0.3)' : '#bfdbfe')
                  : 'linear-gradient(135deg,#2563eb,#7c3aed)',
                color: !topic.trim() || generating || isAtLimit ? (isDark ? 'rgba(255,255,255,0.4)' : '#93c5fd') : '#fff',
                border: 'none', borderRadius: 13, padding: '14px 34px', fontSize: 15, fontWeight: 800,
                cursor: !topic.trim() || generating || isAtLimit ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'inherit', whiteSpace: 'nowrap',
                boxShadow: !topic.trim() || generating || isAtLimit ? 'none' : '0 4px 16px rgba(99,102,241,0.35)',
                letterSpacing: '0.01em',
              }}>
                {generating ? d.generating : d.generateBtn}
              </button>
            </div>

            {/* Progress bar */}
            {generating && (
              <div style={{ marginTop: '1.5rem', background: c.toggleBg, borderRadius: 12, padding: '14px 16px', border: `1px solid ${c.border}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 13, color: c.text, fontWeight: 600 }}>{steps[progressStep]}</span>
                  <span style={{ fontSize: 12, color: c.textLight, fontWeight: 700 }}>{progressPct}%</span>
                </div>
                <div style={{ height: 7, background: c.border, borderRadius: 4, overflow: 'hidden', marginBottom: 10 }}>
                  <div className="progress-bar-inner" style={{ height: '100%', width: `${progressPct}%`, borderRadius: 4, transition: 'width 0.5s ease' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  {steps.map((_step, i) => (
                    <div key={i} title={_step} style={{
                      width: 8, height: 8, borderRadius: '50%',
                      background: i < progressStep ? '#2563eb' : i === progressStep ? '#7c3aed' : c.border,
                      transition: 'background 0.3s', boxShadow: i === progressStep ? '0 0 6px rgba(124,58,237,0.6)' : 'none',
                    }} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Articles list */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 800, color: c.text, margin: '0 0 2px' }}>{d.myArticlesTitle}</h2>
              <span style={{ fontSize: 13, color: c.textMuted }}>{articles.length} {d.articlesOf}</span>
            </div>
            {articles.length > 0 && (
              <Link href="/articles" style={{ fontSize: 13, color: '#2563eb', textDecoration: 'none', fontWeight: 700, padding: '7px 16px', borderRadius: 9, border: '1px solid #bfdbfe', background: isDark ? 'rgba(37,99,235,0.1)' : '#eff6ff' }}>{d.allArticles} →</Link>
            )}
          </div>
          {articles.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem 2rem', color: c.textLight, fontSize: 14, background: c.card, border: `1px solid ${c.border}`, borderRadius: 20 }}>
              <div style={{ fontSize: 48, marginBottom: 14 }}>📄</div>
              <div style={{ fontWeight: 700, color: c.text, marginBottom: 6, fontSize: 16 }}>{d.noArticles}</div>
              <div style={{ fontSize: 13, color: c.textMuted }}>{d.createFirstHint}</div>
            </div>
          ) : (
            <div className="articles-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
              {articles.slice(0, 6).map(article => (
                <Link key={article.id} href={`/articles/${article.id}`} style={{ textDecoration: 'none' }}>
                  <div className="article-card" style={{ background: c.card, borderRadius: 18, padding: '1.25rem 1.4rem', border: `1px solid ${c.border}`, cursor: 'pointer', boxShadow: `0 2px 8px ${c.shadow}`, height: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                      <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#fff', background: TYPE_GRADIENTS[article.type] || 'linear-gradient(135deg,#2563eb,#7c3aed)', padding: '3px 10px', borderRadius: 20 }}>
                        {ARTICLE_TYPE_LABELS[article.type]}
                      </span>
                      <span style={{ fontSize: 11, color: c.textLight }}>{new Date(article.created_at).toLocaleDateString(dateLocale)}</span>
                    </div>
                    <h3 style={{ fontSize: 14, fontWeight: 700, color: c.text, lineHeight: 1.5, margin: '0 0 auto', paddingBottom: 12, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{article.title}</h3>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: `1px solid ${c.border}`, marginTop: 10 }}>
                      <span style={{ fontSize: 12, color: c.textLight, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <span>📝</span> {article.word_count} {d.words}
                      </span>
                      <span style={{ fontSize: 12, color: '#2563eb', fontWeight: 700 }}>{t.articles.openBtn} →</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
