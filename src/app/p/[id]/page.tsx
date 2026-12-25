import { notFound } from 'next/navigation'
import { createServerSupabaseClient } from '@/lib/supabase'
import type { Article } from '@/types/database'
import { ARTICLE_TYPE_LABELS } from '@/types/database'
import type { Metadata } from 'next'
import Link from 'next/link'
import { clean } from '@/app/articles/[id]/ArticleView'

const SITE_URL = 'https://forstudents.online'

const PUBLIC_LABELS: Record<string, { abstract: string; conclusion: string; refs: string; words: string; cta: string; ctaSub: string; ctaBtn: string; badge: string }> = {
  ru: { abstract: 'Аннотация', conclusion: 'Заключение', refs: 'Список литературы', words: 'слов', cta: 'Нужна своя академическая статья?', ctaSub: 'Создавайте и редактируйте черновики на 8 языках с помощью ИИ. Проверяйте факты и источники.', ctaBtn: 'Попробовать бесплатно →', badge: 'Создано на ForStudents' },
  kz: { abstract: 'Аңдатпа', conclusion: 'Қорытынды', refs: 'Пайдаланылған әдебиеттер', words: 'сөз', cta: 'Өзіңіздің академиялық мақалаңыз керек пе?', ctaSub: 'ЖИ көмегімен 8 тілде мәтін нобайларын жасап, өңдеңіз. Фактілер мен дереккөздерді тексеріңіз.', ctaBtn: 'Тегін байқап көру →', badge: 'ForStudents-та жасалды' },
  en: { abstract: 'Abstract', conclusion: 'Conclusion', refs: 'References', words: 'words', cta: 'Need your own academic article?', ctaSub: 'Create and revise drafts in 8 languages with AI. Verify facts and sources before use.', ctaBtn: 'Try for free →', badge: 'Created on ForStudents' },
  es: { abstract: 'Resumen', conclusion: 'Conclusión', refs: 'Referencias', words: 'palabras', cta: '¿Necesitas tu propio artículo académico?', ctaSub: 'Crea y revisa borradores en 8 idiomas con IA. Verifica los datos y las fuentes.', ctaBtn: 'Prueba gratis →', badge: 'Creado en ForStudents' },
  pt: { abstract: 'Resumo', conclusion: 'Conclusão', refs: 'Referências', words: 'palavras', cta: 'Precisa do seu próprio artigo acadêmico?', ctaSub: 'Crie e revise rascunhos em 8 idiomas com IA. Verifique os fatos e as fontes.', ctaBtn: 'Experimentar grátis →', badge: 'Criado no ForStudents' },
  ar: { abstract: 'ملخص', conclusion: 'خاتمة', refs: 'المراجع', words: 'كلمة', cta: 'هل تحتاج إلى مقالتك الأكاديمية الخاصة؟', ctaSub: 'أنشئ مسودات وراجعها بثماني لغات بمساعدة الذكاء الاصطناعي. تحقّق من الحقائق والمصادر.', ctaBtn: 'جرّب مجاناً ←', badge: 'تم الإنشاء على ForStudents' },
  fr: { abstract: 'Résumé', conclusion: 'Conclusion', refs: 'Bibliographie', words: 'mots', cta: 'Besoin de votre propre article académique ?', ctaSub: 'Créez et révisez des brouillons en 8 langues avec l’IA. Vérifiez les faits et les sources.', ctaBtn: 'Essayer gratuitement →', badge: 'Créé sur ForStudents' },
  de: { abstract: 'Zusammenfassung', conclusion: 'Schlussfolgerung', refs: 'Literaturverzeichnis', words: 'Wörter', cta: 'Benötigen Sie einen eigenen akademischen Artikel?', ctaSub: 'Erstellen und überarbeiten Sie Entwürfe in 8 Sprachen mit KI. Prüfen Sie Fakten und Quellen.', ctaBtn: 'Kostenlos ausprobieren →', badge: 'Erstellt auf ForStudents' },
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const supabase = await createServerSupabaseClient()

  const { data: article } = await supabase
    .from('articles')
    .select('title, topic, abstract, keywords')
    .eq('id', id)
    .eq('is_public', true)
    .single()

  if (!article) return { title: 'Article not found' }

  const a = article as any
  const description = a.abstract
    ? clean(a.abstract).slice(0, 160)
    : `Академическая статья на тему: ${a.topic || a.title}`

  return {
    title: `${a.title} — ForStudents`,
    description,
    openGraph: {
      title: a.title,
      description,
      type: 'article',
      siteName: 'ForStudents',
      images: [
        {
          url: `${SITE_URL}/api/og?title=${encodeURIComponent(a.title)}`,
          width: 1200,
          height: 630,
          alt: a.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: a.title,
      description,
    },
    keywords: a.keywords?.join(', '),
  }
}

export default async function PublicArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createServerSupabaseClient()

  const { data: article } = await supabase
    .from('articles')
    .select('*')
    .eq('id', id)
    .eq('is_public', true)
    .single()

  if (!article) notFound()

  const a = article as Article
  const articleLang = (a as any).lang || 'ru'
  const L = PUBLIC_LABELS[articleLang] ?? PUBLIC_LABELS.ru
  const articleUrl = `${SITE_URL}/p/${a.id}`
  const isRtl = articleLang === 'ar'

  const LOCALE_MAP: Record<string, string> = { ru: 'ru-RU', kz: 'kk-KZ', en: 'en-US', es: 'es-ES', pt: 'pt-BR', ar: 'ar-SA', fr: 'fr-FR', de: 'de-DE' }
  const dateLocale = LOCALE_MAP[articleLang] ?? 'ru-RU'

  return (
    <main dir={isRtl ? 'rtl' : 'ltr'} style={{ background: '#f9fafb', minHeight: '100vh', color: '#111', fontFamily: "'Segoe UI', Arial, sans-serif" }}>
      <style>{`
        @media (max-width: 600px) {
          .pub-share-btns { display: none !important; }
          .pub-nav-inner { height: 52px !important; }
        }
      `}</style>
      <nav style={{ background: '#fff', borderBottom: '1px solid #eee', position: 'sticky', top: 0, zIndex: 10 }}>
        <div className="pub-nav-inner" style={{ maxWidth: 780, margin: '0 auto', padding: '0 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 56 }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 6, textDecoration: 'none' }}>
            <div style={{ width: 26, height: 26, background: '#2563eb', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: '#fff', fontWeight: 900, fontSize: 13 }}>F</span>
            </div>
            <span style={{ fontWeight: 800, fontSize: 15, color: '#111' }}>ForStudents</span>
          </Link>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <a className="pub-share-btns"
              href={`https://wa.me/?text=${encodeURIComponent(`${a.title} — ForStudents: ${articleUrl}`)}`}
              target="_blank" rel="noopener noreferrer"
              style={{ padding: '6px 12px', borderRadius: 8, background: '#25D366', color: '#fff', textDecoration: 'none', fontSize: 12, fontWeight: 700 }}>
              WhatsApp
            </a>
            <a className="pub-share-btns"
              href={`https://t.me/share/url?url=${encodeURIComponent(articleUrl)}&text=${encodeURIComponent(a.title)}`}
              target="_blank" rel="noopener noreferrer"
              style={{ padding: '6px 12px', borderRadius: 8, background: '#0088cc', color: '#fff', textDecoration: 'none', fontSize: 12, fontWeight: 700 }}>
              Telegram
            </a>
            <Link href="/auth" style={{ padding: '7px 16px', borderRadius: 8, background: '#2563eb', color: '#fff', textDecoration: 'none', fontSize: 13, fontWeight: 700 }}>
              {L.ctaBtn}
            </Link>
          </div>
        </div>
      </nav>

      <article style={{ maxWidth: 780, margin: '0 auto', padding: '3rem 1.5rem 5rem' }}>
        <header style={{ marginBottom: '2.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', background: '#eff6ff', color: '#2563eb', padding: '3px 10px', borderRadius: 20 }}>
              {ARTICLE_TYPE_LABELS[a.type]}
            </span>
            <span style={{ fontSize: 12, color: '#94a3b8' }}>
              {new Date(a.created_at).toLocaleDateString(dateLocale, { day: 'numeric', month: 'long', year: 'numeric' })}
            </span>
            <span style={{ fontSize: 12, color: '#94a3b8' }}>· {a.word_count} {L.words}</span>
          </div>

          <h1 style={{ fontSize: 'clamp(22px, 3.5vw, 34px)', fontWeight: 900, lineHeight: 1.25, color: '#0f172a', margin: '0 0 14px', letterSpacing: '-0.5px' }}>
            {a.title}
          </h1>

          {a.keywords?.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {a.keywords.map((kw, i) => (
                <span key={i} style={{ fontSize: 12, background: '#f1f5f9', color: '#475569', padding: '3px 10px', borderRadius: 20, border: '1px solid #e2e8f0' }}>{kw}</span>
              ))}
            </div>
          )}
        </header>

        <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '2rem' }}>
          {a.abstract && (
            <section style={{ marginBottom: '2rem' }}>
              <h2 style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b', marginBottom: 12 }}>{L.abstract}</h2>
              <p style={{ fontSize: 15, lineHeight: 1.75, color: '#334155', margin: 0, fontStyle: 'italic', background: '#f8fafc', borderLeft: isRtl ? 'none' : '3px solid #2563eb', borderRight: isRtl ? '3px solid #2563eb' : 'none', padding: '14px 18px', borderRadius: '0 8px 8px 0' }}>
                {clean(a.abstract)}
              </p>
            </section>
          )}

          {Array.isArray(a.content) && a.content.map((section, i) => (
            <section key={i} style={{ marginBottom: '2rem' }}>
              <h2 style={{ fontSize: 19, fontWeight: 800, color: '#0f172a', lineHeight: 1.3, marginBottom: 14 }}>{clean(section.heading)}</h2>
              {clean(section.content).split('\n\n').map((para, j) => (
                <p key={j} style={{ fontSize: 15, lineHeight: 1.8, color: '#334155', margin: '0 0 14px' }}>{para}</p>
              ))}
            </section>
          ))}

          {a.conclusion && (
            <section style={{ marginBottom: '2rem' }}>
              <h2 style={{ fontSize: 19, fontWeight: 800, color: '#0f172a', marginBottom: 14 }}>{L.conclusion}</h2>
              {clean(a.conclusion).split('\n\n').map((para, i) => (
                <p key={i} style={{ fontSize: 15, lineHeight: 1.8, color: '#334155', margin: '0 0 14px' }}>{para}</p>
              ))}
            </section>
          )}

          {a.refs?.length > 0 && (
            <section style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1.5rem', marginTop: '1rem' }}>
              <h2 style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b', marginBottom: 14 }}>{L.refs}</h2>
              <ol style={{ paddingLeft: '1.25rem', margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {a.refs.map((ref: string, i: number) => (
                  <li key={i} style={{ fontSize: 13, lineHeight: 1.6, color: '#475569' }}>{ref}</li>
                ))}
              </ol>
            </section>
          )}
        </div>

        {/* CTA */}
        <div style={{ marginTop: '3rem', padding: '24px', background: '#eff6ff', borderRadius: 14, textAlign: 'center', border: '1px solid #dbeafe' }}>
          <p style={{ fontSize: 16, fontWeight: 700, color: '#1e40af', margin: '0 0 10px' }}>
            {L.cta}
          </p>
          <p style={{ fontSize: 14, color: '#3b82f6', margin: '0 0 16px' }}>
            {L.ctaSub}
          </p>
          <Link href="/auth" style={{ display: 'inline-block', padding: '11px 28px', borderRadius: 9, background: '#2563eb', color: '#fff', fontWeight: 700, textDecoration: 'none', fontSize: 14 }}>
            {L.ctaBtn}
          </Link>
        </div>

        {/* ForStudents badge */}
        <div style={{ marginTop: '2rem', textAlign: 'center' }}>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, textDecoration: 'none', padding: '6px 14px', borderRadius: 100, background: '#f1f5f9', border: '1px solid #e2e8f0' }}>
            <div style={{ width: 18, height: 18, background: '#2563eb', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: '#fff', fontWeight: 900, fontSize: 10 }}>F</span>
            </div>
            <span style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>{L.badge}</span>
          </Link>
        </div>
      </article>
    </main>
  )
}
