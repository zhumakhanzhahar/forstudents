'use client'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { ARTICLE_TYPE_LABELS } from '@/types/database'
import type { Article } from '@/types/database'
import { useLang } from '@/lib/LanguageContext'
import LanguageSwitcher from '@/components/LanguageSwitcher'
import AppNav from '@/components/AppNav'

type SortKey = 'date' | 'name' | 'words'
type Tab = 'all' | 'trash'

export default function ArticlesPage() {
  const { t, locale, theme, isDark, toggleDark } = useLang()
  const LOCALE_MAP: Record<string, string> = { ru: 'ru-RU', kz: 'kk-KZ', en: 'en-US', es: 'es-ES', pt: 'pt-BR', ar: 'ar-SA', fr: 'fr-FR', de: 'de-DE' }
  const dateLocale = LOCALE_MAP[locale] ?? 'ru-RU'
  const a = t.articles
  const c = theme
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [deleting, setDeleting] = useState<string | null>(null)
  const [filterType, setFilterType] = useState<string>('all')
  const [sortBy, setSortBy] = useState<SortKey>('date')
  const [trashIds, setTrashIds] = useState<Set<string>>(new Set())
  const [tab, setTab] = useState<Tab>('all')
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const [savingRename, setSavingRename] = useState(false)
  const [showScrollTop, setShowScrollTop] = useState(false)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth'); return }
      const { data } = await supabase.from('articles').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
      if (data) setArticles(data as Article[])
      const saved = localStorage.getItem('articles-trash')
      if (saved) { try { setTrashIds(new Set(JSON.parse(saved))) } catch {} }
      setLoading(false)
    }
    load()
    const onScroll = () => setShowScrollTop(window.scrollY > 400)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const moveToTrash = (id: string) => {
    const updated = new Set(trashIds)
    updated.add(id)
    setTrashIds(updated)
    localStorage.setItem('articles-trash', JSON.stringify([...updated]))
  }

  const restoreFromTrash = (id: string) => {
    const updated = new Set(trashIds)
    updated.delete(id)
    setTrashIds(updated)
    localStorage.setItem('articles-trash', JSON.stringify([...updated]))
  }

  const handleDelete = async (id: string) => {
    if (!confirm(a.deleteConfirm)) return
    setDeleting(id)
    await supabase.from('articles').delete().eq('id', id)
    setArticles(prev => prev.filter(x => x.id !== id))
    const updated = new Set(trashIds); updated.delete(id)
    setTrashIds(updated)
    localStorage.setItem('articles-trash', JSON.stringify([...updated]))
    setDeleting(null)
  }

  const startRename = (art: Article) => { setRenamingId(art.id); setRenameValue(art.title) }
  const saveRename = async () => {
    if (!renamingId || !renameValue.trim()) return
    setSavingRename(true)
    const res = await fetch(`/api/articles/${renamingId}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: renameValue.trim() }),
    })
    if (res.ok) setArticles(prev => prev.map(x => x.id === renamingId ? { ...x, title: renameValue.trim() } : x))
    setRenamingId(null); setSavingRename(false)
  }

  const allTypes = Array.from(new Set(articles.map(x => x.type)))

  const base = articles.filter(x => tab === 'trash' ? trashIds.has(x.id) : !trashIds.has(x.id))
  const typed = filterType === 'all' ? base : base.filter(x => x.type === filterType)
  const searched = typed.filter(x => x.title.toLowerCase().includes(search.toLowerCase()))
  const sorted = [...searched].sort((a, b) => {
    if (sortBy === 'name') return a.title.localeCompare(b.title)
    if (sortBy === 'words') return (b.word_count ?? 0) - (a.word_count ?? 0)
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  })

  const inputStyle: React.CSSProperties = {
    padding: '10px 14px', borderRadius: 9, border: `1px solid ${c.border}`,
    background: c.inputBg, color: c.text, fontSize: 14, outline: 'none',
    fontFamily: 'inherit', boxSizing: 'border-box',
  }

  return (
    <main style={{ fontFamily: "'Segoe UI', Arial, sans-serif", background: c.bg, color: c.text, minHeight: '100vh' }}>
      <style>{`
        @keyframes skeleton-pulse { 0%,100%{opacity:0.4} 50%{opacity:0.8} }
        .skeleton { animation:skeleton-pulse 1.4s ease-in-out infinite; }
        .scroll-top-btn { position:fixed; bottom:32px; right:32px; width:48px; height:48px; border-radius:50%; background:linear-gradient(135deg,#2563eb,#7c3aed); border:none; cursor:pointer; display:flex; align-items:center; justify-content:center; box-shadow:0 4px 20px rgba(99,102,241,0.45); transition:opacity 0.3s ease,transform 0.3s ease; z-index:999; }
        .scroll-top-btn:hover { transform:translateY(-3px) scale(1.08); }
        .scroll-top-btn svg { width:20px; height:20px; fill:none; stroke:#fff; stroke-width:2.5; stroke-linecap:round; stroke-linejoin:round; }
        @media (max-width: 600px) {
          .article-row { flex-direction: column !important; align-items: flex-start !important; }
          .article-row-actions { align-self: flex-end !important; }
          .articles-filter-row { flex-direction: column !important; }
          .articles-filter-row select { width: 100% !important; }
        }
      `}</style>
      <AppNav rightSlot={
        <Link href="/dashboard" style={{ padding: '7px 16px', borderRadius: 9, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', fontWeight: 700, fontSize: 13, textDecoration: 'none', whiteSpace: 'nowrap', boxShadow: '0 2px 8px rgba(99,102,241,0.3)' }}>
          + {a.newArticle}
        </Link>
      } />

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '2.5rem 1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24 }}>
          <div style={{ width: 44, height: 44, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <span style={{ color: '#fff', fontSize: 20 }}>📄</span>
          </div>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 900, color: c.text, margin: 0 }}>{a.title}</h1>
            <p style={{ fontSize: 14, color: c.textMuted, margin: 0 }}>{a.subtitle}</p>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 16, background: c.toggleBg, borderRadius: 10, padding: 4, width: 'fit-content' }}>
          {(['all', 'trash'] as Tab[]).map(tabId => (
            <button key={tabId} onClick={() => setTab(tabId)} style={{
              padding: '7px 18px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: 'inherit',
              background: tab === tabId ? c.card : 'transparent',
              color: tab === tabId ? c.primary : c.textMuted,
              boxShadow: tab === tabId ? `0 1px 4px ${c.shadow}` : 'none',
            }}>
              {tabId === 'all' ? a.title : `🗑 ${a.trashTitle}${trashIds.size > 0 ? ` (${trashIds.size})` : ''}`}
            </button>
          ))}
        </div>

        {/* Filters row */}
        <div className="articles-filter-row" style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
          <input type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder={a.searchPlaceholder}
            style={{ ...inputStyle, flex: 1, minWidth: 200 }}
          />
          <select value={filterType} onChange={e => setFilterType(e.target.value)}
            style={{ ...inputStyle, width: 'auto', cursor: 'pointer' }}>
            <option value="all">{a.filterAll}</option>
            {allTypes.map(type => <option key={type} value={type}>{ARTICLE_TYPE_LABELS[type]}</option>)}
          </select>
          <select value={sortBy} onChange={e => setSortBy(e.target.value as SortKey)}
            style={{ ...inputStyle, width: 'auto', cursor: 'pointer' }}>
            <option value="date">{a.sortDate}</option>
            <option value="name">{a.sortName}</option>
            <option value="words">{a.sortWords}</option>
          </select>
        </div>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[1,2,3,4].map(i => (
              <div key={i} style={{ background: c.card, border: `1px solid ${c.border}`, borderRadius: 12, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="skeleton" style={{ width: 38, height: 38, borderRadius: 9, background: c.border, flexShrink: 0 }} />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div className="skeleton" style={{ height: 13, width: `${50 + i * 10}%`, borderRadius: 6, background: c.border }} />
                  <div className="skeleton" style={{ height: 11, width: '35%', borderRadius: 6, background: c.border }} />
                </div>
                <div className="skeleton" style={{ width: 60, height: 28, borderRadius: 8, background: c.border, flexShrink: 0 }} />
              </div>
            ))}
          </div>
        ) : tab === 'trash' && sorted.length === 0 ? (
          <div style={{ background: c.card, border: `1px solid ${c.border}`, borderRadius: 14, padding: '60px', textAlign: 'center', color: c.textLight }}>
            <p style={{ fontSize: 40, margin: '0 0 12px' }}>🗑️</p>
            <p style={{ fontSize: 15, margin: 0 }}>{a.trashEmpty}</p>
          </div>
        ) : sorted.length === 0 ? (
          <div style={{ background: c.card, border: `1px solid ${c.border}`, borderRadius: 14, padding: '60px', textAlign: 'center', color: c.textLight }}>
            <p style={{ fontSize: 40, margin: '0 0 12px' }}>📄</p>
            <p style={{ fontSize: 15, margin: '0 0 20px' }}>{articles.length === 0 ? a.noArticles : a.nothingFound}</p>
            {articles.length === 0 && (
              <Link href="/dashboard" style={{ padding: '11px 24px', borderRadius: 9, background: c.primary, color: '#fff', fontWeight: 700, textDecoration: 'none', fontSize: 14 }}>
                {a.createFirst}
              </Link>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {sorted.map(x => (
              <div key={x.id} className="article-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: c.card, border: `1px solid ${c.border}`, borderRadius: 12, padding: '14px 18px', gap: 10 }}>
                <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 38, height: 38, background: c.badge, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 800, color: c.badgeText, flexShrink: 0, textAlign: 'center', padding: 2 }}>
                    {ARTICLE_TYPE_LABELS[x.type]?.slice(0, 3).toUpperCase() ?? 'ART'}
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    {renamingId === x.id ? (
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <input autoFocus value={renameValue} onChange={e => setRenameValue(e.target.value)}
                          onKeyDown={e => { if (e.key === 'Enter') saveRename(); if (e.key === 'Escape') setRenamingId(null) }}
                          style={{ flex: 1, fontSize: 14, fontWeight: 600, padding: '5px 10px', borderRadius: 7, border: `2px solid ${c.primary}`, background: c.inputBg, color: c.text, fontFamily: 'inherit', outline: 'none' }} />
                        <button onClick={saveRename} disabled={savingRename}
                          style={{ padding: '5px 12px', borderRadius: 7, border: 'none', background: c.primary, color: '#fff', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>
                          {savingRename ? '...' : '✓'}
                        </button>
                        <button onClick={() => setRenamingId(null)}
                          style={{ padding: '5px 8px', borderRadius: 7, border: `1px solid ${c.border}`, background: c.card, color: c.textMuted, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>
                          ✕
                        </button>
                      </div>
                    ) : (
                      <Link href={`/articles/${x.id}`} style={{ textDecoration: 'none' }}>
                        <p style={{ fontSize: 14, fontWeight: 600, margin: '0 0 3px', color: c.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{x.title}</p>
                        <p style={{ fontSize: 12, color: c.textLight, margin: 0 }}>
                          {x.word_count} {a.words} · {new Date(x.created_at).toLocaleDateString(dateLocale)} · {ARTICLE_TYPE_LABELS[x.type]}
                        </p>
                      </Link>
                    )}
                  </div>
                </div>

                <div className="article-row-actions" style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                  {tab === 'trash' ? (
                    <>
                      <button onClick={() => restoreFromTrash(x.id)}
                        style={{ padding: '7px 14px', borderRadius: 8, border: `1px solid ${c.border}`, background: c.successLight, color: c.success, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>
                        {a.restoreBtn}
                      </button>
                      <button onClick={() => handleDelete(x.id)} disabled={deleting === x.id}
                        style={{ padding: '7px 13px', borderRadius: 8, border: `1px solid ${c.dangerLight}`, background: c.dangerLight, color: c.danger, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>
                        {deleting === x.id ? '...' : a.deleteForever}
                      </button>
                    </>
                  ) : (
                    <>
                      {renamingId !== x.id && (
                        <button onClick={() => startRename(x)}
                          style={{ padding: '7px 12px', borderRadius: 8, border: `1px solid ${c.border}`, background: c.card, color: c.textMuted, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}
                          title={a.renameLabel}>
                          ✏️
                        </button>
                      )}
                      <Link href={`/articles/${x.id}`}
                        style={{ padding: '7px 14px', borderRadius: 8, background: c.badge, color: c.badgeText, textDecoration: 'none', fontSize: 13, fontWeight: 700 }}>
                        {a.openBtn}
                      </Link>
                      <button onClick={() => moveToTrash(x.id)}
                        style={{ padding: '7px 12px', borderRadius: 8, border: `1px solid ${c.border}`, background: c.card, color: c.textMuted, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>
                        🗑
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <button className="scroll-top-btn" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        style={{ opacity: showScrollTop ? 1 : 0, pointerEvents: showScrollTop ? 'auto' : 'none', transform: showScrollTop ? 'translateY(0)' : 'translateY(12px)' }}
        aria-label="Scroll to top">
        <svg viewBox="0 0 24 24"><polyline points="18 15 12 9 6 15" /></svg>
      </button>
    </main>
  )
}
