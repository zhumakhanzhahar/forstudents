import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'

type LangCode = 'ru' | 'kz' | 'en' | 'es' | 'pt' | 'ar' | 'fr' | 'de'

const VALID_LANGS: LangCode[] = ['ru', 'kz', 'en', 'es', 'pt', 'ar', 'fr', 'de']

const content: Record<LangCode, {
  dir: 'ltr' | 'rtl'
  meta: { title: string; description: string; keywords: string }
  badge: string
  h1: string
  h1accent: string
  desc: string
  cta: string
  ctaNote: string
  features: { icon: string; t: string; d: string }[]
  bannerT: string
  bannerD: string
  bannerBtn: string
  accentColor: string
}> = {
  ru: {
    dir: 'ltr',
    accentColor: '#2563eb',
    meta: {
      title: 'Генератор академических статей на русском — ForStudents',
      description: 'Пишите курсовые, рефераты и СРС на русском языке за минуты. ИИ генерирует полную статью со структурой и списком литературы.',
      keywords: 'написать статью на русском, курсовая работа, реферат, СРС, ИИ генератор',
    },
    badge: 'Для русскоязычных студентов',
    h1: 'Академические тексты',
    h1accent: 'любой сложности — за секунды',
    desc: 'Генерируй курсовые, рефераты и СРС на русском языке. Структура, список литературы ГОСТ, уникальность — всё включено.',
    cta: 'Начать бесплатно →',
    ctaNote: '3 статьи бесплатно · Без карты',
    features: [
      { icon: '📝', t: 'Любые типы работ', d: 'Курсовая, реферат, эссе, научная статья, СРС' },
      { icon: '📚', t: 'Список литературы ГОСТ', d: 'Реальные источники в правильном формате' },
      { icon: '⚡', t: 'За 5 минут', d: 'Статья на 1500 слов готова мгновенно' },
      { icon: '📄', t: 'PDF и Word', d: 'Скачайте готовую работу в один клик' },
    ],
    bannerT: 'Начните прямо сейчас', bannerD: '3 работы бесплатно. Карта не нужна.', bannerBtn: 'Зарегистрироваться →',
  },
  kz: {
    dir: 'ltr',
    accentColor: '#059669',
    meta: {
      title: 'Қазақша академиялық мақала генераторы — ForStudents',
      description: 'ЖИ көмегімен қазақша СӨЖ, реферат және курстық жұмыстарды минуттарда жазыңыз. Толық құрылым және әдебиет тізімі.',
      keywords: 'қазақша мақала, СӨЖ жазу, курстық жұмыс, реферат, ЖИ генератор',
    },
    badge: 'Қазақстан студенттері үшін',
    h1: 'Кез келген академиялық мәтіндер',
    h1accent: 'бір секундта',
    desc: 'Қазақ тілінде СӨЖ, реферат және курстық жұмыстарды жаса. Құрылым, әдебиет тізімі — бәрі дайын.',
    cta: 'Тегін бастау →',
    ctaNote: '3 мақала тегін · Карта керек емес',
    features: [
      { icon: '📝', t: 'Кез-келген жанр', d: 'СӨЖ, реферат, эссе, ғылыми мақала' },
      { icon: '📚', t: 'Әдебиет тізімі', d: 'ГОСТ/APA форматта нақты дереккөздер' },
      { icon: '⚡', t: '5 минутта', d: '1500 сөздік мақала дереу дайын' },
      { icon: '📄', t: 'PDF және Word', d: 'Бір рет басып жүктеп ал' },
    ],
    bannerT: 'Қазір бастаңыз', bannerD: '3 мақала тегін. Карта керек емес.', bannerBtn: 'Тіркелу →',
  },
  en: {
    dir: 'ltr',
    accentColor: '#2563eb',
    meta: {
      title: 'AI Academic Paper Generator in English — ForStudents',
      description: 'Write essays, research papers, and academic articles in English in minutes. AI generates full structure, bibliography, and content.',
      keywords: 'ai essay generator, academic paper writer, research paper generator, essay writing ai',
    },
    badge: 'For English-speaking students',
    h1: 'Generate academic texts',
    h1accent: 'of any complexity in one second',
    desc: 'Generate essays, research papers, and academic articles in English. Full structure, APA/MLA bibliography, original content — all included.',
    cta: 'Start for free →',
    ctaNote: '3 papers free · No credit card',
    features: [
      { icon: '📝', t: 'Any paper type', d: 'Essay, research paper, comparative analysis, critical review' },
      { icon: '📚', t: 'APA/MLA Bibliography', d: 'Real sources in correct academic format' },
      { icon: '⚡', t: 'In 5 minutes', d: '1500-word paper ready instantly' },
      { icon: '📄', t: 'PDF and Word', d: 'Download your finished paper in one click' },
    ],
    bannerT: 'Start writing now', bannerD: '3 papers free. No card needed.', bannerBtn: 'Sign up →',
  },
  es: {
    dir: 'ltr',
    accentColor: '#dc2626',
    meta: {
      title: 'Generador de artículos académicos en español — ForStudents',
      description: 'Escribe ensayos, trabajos de investigación y artículos académicos en español en minutos. IA genera estructura completa y bibliografía.',
      keywords: 'generador ensayo español, artículo académico IA, trabajo investigación, escritura IA',
    },
    badge: 'Para estudiantes hispanohablantes',
    h1: 'Textos académicos',
    h1accent: 'de toda complejidad en cuestión de segundos',
    desc: 'Genera ensayos, trabajos de investigación y artículos académicos en español. Estructura completa, bibliografía APA/MLA, contenido original.',
    cta: 'Empezar gratis →',
    ctaNote: '3 artículos gratis · Sin tarjeta',
    features: [
      { icon: '📝', t: 'Cualquier tipo', d: 'Ensayo, investigación, análisis comparativo, reseña crítica' },
      { icon: '📚', t: 'Bibliografía APA/MLA', d: 'Fuentes reales en formato académico correcto' },
      { icon: '⚡', t: 'En 5 minutos', d: 'Artículo de 1500 palabras listo al instante' },
      { icon: '📄', t: 'PDF y Word', d: 'Descarga tu trabajo terminado con un clic' },
    ],
    bannerT: 'Empieza ahora', bannerD: '3 artículos gratis. Sin tarjeta.', bannerBtn: 'Registrarse →',
  },
  pt: {
    dir: 'ltr',
    accentColor: '#16a34a',
    meta: {
      title: 'Gerador de artigos acadêmicos em português — ForStudents',
      description: 'Escreva ensaios, artigos de pesquisa e trabalhos acadêmicos em português em minutos. IA gera estrutura completa e referências.',
      keywords: 'gerador ensaio português, artigo acadêmico IA, trabalho pesquisa, escrita IA',
    },
    badge: 'Para estudantes de língua portuguesa',
    h1: 'Textos acadêmicos',
    h1accent: 'de qualquer complexidade — em segundos',
    desc: 'Gere ensaios, artigos de pesquisa e trabalhos acadêmicos em português. Estrutura completa, referências ABNT/APA, conteúdo original.',
    cta: 'Começar grátis →',
    ctaNote: '3 artigos grátis · Sem cartão',
    features: [
      { icon: '📝', t: 'Qualquer tipo', d: 'Ensaio, pesquisa, análise comparativa, resenha crítica' },
      { icon: '📚', t: 'Referências ABNT/APA', d: 'Fontes reais no formato acadêmico correto' },
      { icon: '⚡', t: 'Em 5 minutos', d: 'Artigo de 1500 palavras pronto instantaneamente' },
      { icon: '📄', t: 'PDF e Word', d: 'Baixe seu trabalho com um clique' },
    ],
    bannerT: 'Comece agora', bannerD: '3 artigos grátis. Sem cartão.', bannerBtn: 'Cadastrar →',
  },
  ar: {
    dir: 'rtl',
    accentColor: '#7c3aed',
    meta: {
      title: 'مولّد المقالات الأكاديمية باللغة العربية — ForStudents',
      description: 'اكتب المقالات الأكاديمية والبحوث والمقالات باللغة العربية في دقائق. الذكاء الاصطناعي يولّد الهيكل الكامل والمراجع.',
      keywords: 'مولد مقالات عربية, كتابة أكاديمية, بحث علمي, ذكاء اصطناعي',
    },
    badge: 'للطلاب الناطقين بالعربية',
    h1: 'نصوص أكاديمية',
    h1accent: 'بأي مستوى من التعقيد — في ثوانٍ',
    desc: 'أنشئ مقالات ومذكرات وأبحاثاً أكاديمية باللغة العربية. الهيكل الكامل والمراجع والمحتوى الأصلي — كل شيء مشمول.',
    cta: '← ابدأ مجاناً',
    ctaNote: '3 مقالات مجانية · بدون بطاقة',
    features: [
      { icon: '📝', t: 'أي نوع', d: 'مقالة، بحث، تحليل مقارن، مراجعة نقدية' },
      { icon: '📚', t: 'قائمة المراجع', d: 'مصادر حقيقية بالتنسيق الأكاديمي الصحيح' },
      { icon: '⚡', t: 'في 5 دقائق', d: 'مقالة من 1500 كلمة جاهزة فوراً' },
      { icon: '📄', t: 'PDF و Word', d: 'حمّل عملك الجاهز بنقرة واحدة' },
    ],
    bannerT: 'ابدأ الآن', bannerD: '3 مقالات مجانية. بدون بطاقة.', bannerBtn: '← التسجيل',
  },
  fr: {
    dir: 'ltr',
    accentColor: '#2563eb',
    meta: {
      title: 'Générateur d\'articles académiques en français — ForStudents',
      description: 'Rédigez des essais, des articles de recherche et des travaux académiques en français en quelques minutes. L\'IA génère la structure complète et la bibliographie.',
      keywords: 'générateur essai français, article académique IA, travail recherche, rédaction IA',
    },
    badge: 'Pour les étudiants francophones',
    h1: 'Textes académiques',
    h1accent: 'de toute complexité — en quelques secondes',
    desc: 'Générez des essais, des articles de recherche et des travaux académiques en français. Structure complète, bibliographie APA/MLA, contenu original — tout inclus.',
    cta: 'Commencer gratuitement →',
    ctaNote: '1 article gratuit · Sans carte',
    features: [
      { icon: '📝', t: 'Tout type de travail', d: 'Essai, recherche, analyse comparative, revue critique' },
      { icon: '📚', t: 'Bibliographie APA/MLA', d: 'Sources réelles au format académique correct' },
      { icon: '⚡', t: 'En 5 minutes', d: 'Article de 1500 mots prêt instantanément' },
      { icon: '📄', t: 'PDF et Word', d: 'Téléchargez votre travail en un clic' },
    ],
    bannerT: 'Commencez maintenant', bannerD: '1 article gratuit. Sans carte.', bannerBtn: "S'inscrire →",
  },
  de: {
    dir: 'ltr',
    accentColor: '#1d4ed8',
    meta: {
      title: 'KI-Akademischer Artikelgenerator auf Deutsch — ForStudents',
      description: 'Schreiben Sie Essays, Forschungsarbeiten und akademische Artikel auf Deutsch in Minuten. KI generiert vollständige Struktur und Literaturverzeichnis.',
      keywords: 'KI Essay Generator Deutsch, akademische Arbeit, Forschungsarbeit, KI Schreiben',
    },
    badge: 'Für deutschsprachige Studierende',
    h1: 'Akademische Texte',
    h1accent: 'jeder Komplexität — in Sekunden',
    desc: 'Generieren Sie Essays, Forschungsarbeiten und akademische Artikel auf Deutsch. Vollständige Struktur, APA/MLA-Literaturverzeichnis, origineller Inhalt — alles inklusive.',
    cta: 'Kostenlos starten →',
    ctaNote: '1 Artikel kostenlos · Keine Karte nötig',
    features: [
      { icon: '📝', t: 'Jeder Arbeitstyp', d: 'Essay, Forschungsarbeit, Vergleichsanalyse, kritische Rezension' },
      { icon: '📚', t: 'APA/MLA-Literaturverzeichnis', d: 'Echte Quellen im korrekten akademischen Format' },
      { icon: '⚡', t: 'In 5 Minuten', d: '1500-Wörter-Arbeit sofort fertig' },
      { icon: '📄', t: 'PDF und Word', d: 'Laden Sie Ihre fertige Arbeit mit einem Klick herunter' },
    ],
    bannerT: 'Jetzt beginnen', bannerD: '1 Artikel kostenlos. Keine Karte nötig.', bannerBtn: 'Registrieren →',
  },
}

export async function generateStaticParams() {
  return VALID_LANGS.map(lang => ({ lang }))
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  if (!VALID_LANGS.includes(lang as LangCode)) return { title: 'ForStudents' }
  const p = content[lang as LangCode]
  return {
    title: p.meta.title,
    description: p.meta.description,
    keywords: p.meta.keywords,
    openGraph: {
      title: p.meta.title,
      description: p.meta.description,
      siteName: 'ForStudents',
    },
  }
}

export default async function LangLandingPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!VALID_LANGS.includes(lang as LangCode)) notFound()

  const p = content[lang as LangCode]
  const ac = p.accentColor

  return (
    <main dir={p.dir} style={{ fontFamily: "'Segoe UI', Arial, sans-serif", background: '#f9fafb', color: '#111', minHeight: '100vh' }}>
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 60px', height: 64, background: '#fff', borderBottom: '1px solid #eee', position: 'sticky', top: 0, zIndex: 100 }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
          <div style={{ width: 32, height: 32, background: ac, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: '#fff', fontWeight: 900, fontSize: 16 }}>F</span>
          </div>
          <span style={{ fontWeight: 800, fontSize: 18, color: '#111' }}>ForStudents</span>
        </Link>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link href="/auth" style={{ padding: '8px 18px', borderRadius: 8, border: '1px solid #ddd', color: '#333', textDecoration: 'none', fontSize: 14 }}>
            {lang === 'ar' ? 'تسجيل الدخول' : lang === 'kz' ? 'Кіру' : lang === 'en' ? 'Sign in' : lang === 'es' ? 'Iniciar sesión' : lang === 'pt' ? 'Entrar' : lang === 'fr' ? 'Se connecter' : lang === 'de' ? 'Anmelden' : 'Войти'}
          </Link>
          <Link href="/auth" style={{ padding: '8px 18px', borderRadius: 8, background: ac, color: '#fff', fontWeight: 700, textDecoration: 'none', fontSize: 14 }}>
            {lang === 'ar' ? 'ابدأ مجاناً ←' : lang === 'kz' ? 'Тегін бастау' : lang === 'en' ? 'Start free' : lang === 'es' ? 'Empezar gratis' : lang === 'pt' ? 'Começar grátis' : lang === 'fr' ? 'Commencer gratuitement' : lang === 'de' ? 'Kostenlos starten' : 'Начать бесплатно'}
          </Link>
        </div>
      </nav>

      <section style={{ textAlign: 'center', padding: '80px 60px 60px', background: '#fff', borderBottom: '1px solid #eee' }}>
        <div style={{ display: 'inline-block', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 100, padding: '5px 16px', fontSize: 13, color: ac, marginBottom: 20, fontWeight: 600 }}>
          {p.badge}
        </div>
        <h1 style={{ fontSize: 'clamp(30px, 5vw, 56px)', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-2px', margin: '0 auto 20px', maxWidth: 740, color: '#0f172a' }}>
          {p.h1}<br /><span style={{ color: ac }}>{p.h1accent}</span>
        </h1>
        <p style={{ fontSize: 18, color: '#64748b', maxWidth: 520, margin: '0 auto 36px', lineHeight: 1.7 }}>{p.desc}</p>
        <Link href="/auth" style={{ padding: '15px 32px', borderRadius: 10, background: ac, color: '#fff', fontWeight: 700, fontSize: 16, textDecoration: 'none', display: 'inline-block' }}>
          {p.cta}
        </Link>
        <p style={{ marginTop: 14, fontSize: 13, color: '#94a3b8' }}>{p.ctaNote}</p>
      </section>

      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16, maxWidth: 900, margin: '60px auto', padding: '0 60px' }}>
        {p.features.map((f, i) => (
          <div key={i} style={{ background: '#fff', borderRadius: 14, padding: '24px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: 28, marginBottom: 12 }}>{f.icon}</div>
            <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 8, color: '#0f172a' }}>{f.t}</h3>
            <p style={{ fontSize: 14, color: '#64748b', lineHeight: 1.6, margin: 0 }}>{f.d}</p>
          </div>
        ))}
      </section>

      <section style={{ margin: '60px', background: ac, borderRadius: 20, padding: '56px 72px', textAlign: 'center' }}>
        <h2 style={{ color: '#fff', fontSize: 30, fontWeight: 900, margin: '0 0 12px' }}>{p.bannerT}</h2>
        <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 15, margin: '0 0 28px' }}>{p.bannerD}</p>
        <Link href="/auth" style={{ padding: '16px 40px', borderRadius: 10, background: '#fff', color: ac, fontWeight: 800, fontSize: 16, textDecoration: 'none', display: 'inline-block' }}>
          {p.bannerBtn}
        </Link>
      </section>

      <footer style={{ borderTop: '1px solid #eee', padding: '28px 60px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', flexWrap: 'wrap', gap: 12 }}>
        <Link href="/" style={{ fontWeight: 700, fontSize: 14, color: '#111', textDecoration: 'none' }}>ForStudents</Link>
        <div style={{ display: 'flex', gap: 16, fontSize: 12 }}>
          {VALID_LANGS.filter(l => l !== lang).map(l => (
            <Link key={l} href={`/${l}`} style={{ color: '#64748b', textDecoration: 'none', textTransform: 'uppercase', fontWeight: 600 }}>{l}</Link>
          ))}
        </div>
        <p style={{ color: '#94a3b8', fontSize: 13, margin: 0 }}>© 2026 ForStudents.</p>
      </footer>
    </main>
  )
}
