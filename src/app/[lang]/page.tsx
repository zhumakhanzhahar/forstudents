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
      title: 'Генератор академических статей на русском',
      description: 'Создавайте и редактируйте черновики учебных текстов на русском языке с помощью ИИ. Проверяйте факты и источники перед использованием.',
      keywords: 'написать статью на русском, курсовая работа, реферат, СРС, ИИ генератор',
    },
    badge: 'Для русскоязычных студентов',
    h1: 'Академические тексты',
    h1accent: 'с помощью ИИ для уверенного старта',
    desc: 'Создавайте структурированные черновики курсовых, рефератов и СРС на русском языке. Проверяйте факты и источники перед использованием.',
    cta: 'Начать бесплатно →',
    ctaNote: 'Первая статья бесплатно · Без карты',
    features: [
      { icon: '📝', t: 'Любые типы работ', d: 'Курсовая, реферат, эссе, научная статья, СРС' },
      { icon: '📚', t: 'Оформление ссылок', d: 'Форматируйте библиографию по ГОСТ и проверяйте точность источников' },
      { icon: '⚡', t: 'Гибкий объём', d: 'Выбирайте длину черновика под свою задачу' },
      { icon: '📄', t: 'PDF и Word', d: 'Экспортируйте черновик в PDF или DOCX' },
    ],
    bannerT: 'Начните прямо сейчас', bannerD: 'Первая статья бесплатно. Карта не нужна.', bannerBtn: 'Зарегистрироваться →',
  },
  kz: {
    dir: 'ltr',
    accentColor: '#059669',
    meta: {
      title: 'Қазақша академиялық мақала генераторы',
      description: 'ЖИ көмегімен қазақша оқу мәтіндерінің нобайларын жасап, өңдеңіз. Қолданар алдында фактілер мен дереккөздерді тексеріңіз.',
      keywords: 'қазақша мақала, СӨЖ жазу, курстық жұмыс, реферат, ЖИ генератор',
    },
    badge: 'Қазақстан студенттері үшін',
    h1: 'Академиялық мәтін нобайлары',
    h1accent: 'ЖИ көмегімен қазақ тілінде',
    desc: 'Қазақ тілінде СӨЖ және рефераттардың құрылымды нобайларын жасаңыз. Қолданар алдында фактілер мен дереккөздерді тексеріңіз.',
    cta: 'Тегін бастау →',
    ctaNote: 'Бірінші мақала тегін · Карта керек емес',
    features: [
      { icon: '📝', t: 'Кез-келген жанр', d: 'СӨЖ, реферат, эссе, ғылыми мақала' },
      { icon: '📚', t: 'Дереккөздерді рәсімдеу', d: 'ГОСТ/APA пішімін қолданыңыз, дереккөздердің дұрыстығын тексеріңіз' },
      { icon: '⚡', t: 'Икемді көлем', d: 'Тапсырмаңызға сай мәтін ұзындығын таңдаңыз' },
      { icon: '📄', t: 'PDF және Word', d: 'Нобайды PDF немесе DOCX ретінде экспорттаңыз' },
    ],
    bannerT: 'Қазір бастаңыз', bannerD: 'Бірінші мақала тегін. Карта керек емес.', bannerBtn: 'Тіркелу →',
  },
  en: {
    dir: 'ltr',
    accentColor: '#2563eb',
    meta: {
      title: 'AI Academic Paper Generator in English',
      description: 'Create and revise academic drafts in English with AI. Verify facts and sources before using generated content.',
      keywords: 'ai essay generator, academic paper writer, research paper generator, essay writing ai',
    },
    badge: 'For English-speaking students',
    h1: 'Build academic drafts',
    h1accent: 'in English with AI',
    desc: 'Create structured drafts for essays and research papers. Verify facts and sources before using generated content.',
    cta: 'Start for free →',
    ctaNote: 'Your first article is free · No credit card',
    features: [
      { icon: '📝', t: 'Any paper type', d: 'Essay, research paper, comparative analysis, critical review' },
      { icon: '📚', t: 'Reference formatting', d: 'Format citations in APA/MLA and verify that sources are accurate' },
      { icon: '⚡', t: 'Flexible length', d: 'Choose a word count for your assignment' },
      { icon: '📄', t: 'PDF and Word', d: 'Export your draft as PDF or DOCX' },
    ],
    bannerT: 'Start writing now', bannerD: 'Your first article is free. No card needed.', bannerBtn: 'Sign up →',
  },
  es: {
    dir: 'ltr',
    accentColor: '#dc2626',
    meta: {
      title: 'Generador de artículos académicos en español',
      description: 'Crea y revisa borradores académicos en español con IA. Verifica los datos y las fuentes antes de usar el contenido generado.',
      keywords: 'generador ensayo español, artículo académico IA, trabajo investigación, escritura IA',
    },
    badge: 'Para estudiantes hispanohablantes',
    h1: 'Textos académicos',
    h1accent: 'con IA para empezar',
    desc: 'Crea borradores estructurados para ensayos y trabajos de investigación. Verifica los datos y las fuentes antes de usarlos.',
    cta: 'Empezar gratis →',
    ctaNote: 'Tu primer artículo es gratis · Sin tarjeta',
    features: [
      { icon: '📝', t: 'Cualquier tipo', d: 'Ensayo, investigación, análisis comparativo, reseña crítica' },
      { icon: '📚', t: 'Formato de referencias', d: 'Da formato a citas en APA/MLA y verifica la precisión de las fuentes' },
      { icon: '⚡', t: 'Longitud flexible', d: 'Elige el número de palabras para tu tarea' },
      { icon: '📄', t: 'PDF y Word', d: 'Exporta tu borrador en PDF o DOCX' },
    ],
    bannerT: 'Empieza ahora', bannerD: 'Tu primer artículo es gratis. Sin tarjeta.', bannerBtn: 'Registrarse →',
  },
  pt: {
    dir: 'ltr',
    accentColor: '#16a34a',
    meta: {
      title: 'Gerador de artigos acadêmicos em português',
      description: 'Crie e revise rascunhos acadêmicos em português com IA. Verifique fatos e fontes antes de usar o conteúdo gerado.',
      keywords: 'gerador ensaio português, artigo acadêmico IA, trabalho pesquisa, escrita IA',
    },
    badge: 'Para estudantes de língua portuguesa',
    h1: 'Textos acadêmicos',
    h1accent: 'com IA para começar',
    desc: 'Crie rascunhos estruturados para ensaios e pesquisas. Verifique fatos e fontes antes de usar o conteúdo gerado.',
    cta: 'Começar grátis →',
    ctaNote: 'Seu primeiro artigo é grátis · Sem cartão',
    features: [
      { icon: '📝', t: 'Qualquer tipo', d: 'Ensaio, pesquisa, análise comparativa, resenha crítica' },
      { icon: '📚', t: 'Formatação de referências', d: 'Formate citações em ABNT/APA e verifique a precisão das fontes' },
      { icon: '⚡', t: 'Tamanho flexível', d: 'Escolha o número de palavras para sua tarefa' },
      { icon: '📄', t: 'PDF e Word', d: 'Exporte seu rascunho em PDF ou DOCX' },
    ],
    bannerT: 'Comece agora', bannerD: 'Seu primeiro artigo é grátis. Sem cartão.', bannerBtn: 'Cadastrar →',
  },
  ar: {
    dir: 'rtl',
    accentColor: '#7c3aed',
    meta: {
      title: 'مولّد المقالات الأكاديمية باللغة العربية',
      description: 'أنشئ مسودات أكاديمية باللغة العربية بمساعدة الذكاء الاصطناعي. تحقّق من الحقائق والمصادر قبل استخدام المحتوى.',
      keywords: 'مولد مقالات عربية, كتابة أكاديمية, بحث علمي, ذكاء اصطناعي',
    },
    badge: 'للطلاب الناطقين بالعربية',
    h1: 'نصوص أكاديمية',
    h1accent: 'بمساعدة الذكاء الاصطناعي',
    desc: 'أنشئ مسودات منظمة للمقالات والأبحاث. تحقّق من الحقائق والمصادر قبل استخدام المحتوى.',
    cta: '← ابدأ مجاناً',
    ctaNote: 'المقالة الأولى مجانية · بدون بطاقة',
    features: [
      { icon: '📝', t: 'أي نوع', d: 'مقالة، بحث، تحليل مقارن، مراجعة نقدية' },
      { icon: '📚', t: 'تنسيق المراجع', d: 'نسّق الاستشهادات وتحقّق من دقة المصادر' },
      { icon: '⚡', t: 'حجم مرن', d: 'اختر عدد الكلمات المناسب لمهمتك' },
      { icon: '📄', t: 'PDF و Word', d: 'صدّر المسودة بصيغة PDF أو DOCX' },
    ],
    bannerT: 'ابدأ الآن', bannerD: 'المقالة الأولى مجانية. بدون بطاقة.', bannerBtn: '← التسجيل',
  },
  fr: {
    dir: 'ltr',
    accentColor: '#2563eb',
    meta: {
      title: 'Générateur d\'articles académiques en français',
      description: 'Créez et révisez des brouillons académiques en français avec l’IA. Vérifiez les faits et les sources avant utilisation.',
      keywords: 'générateur essai français, article académique IA, travail recherche, rédaction IA',
    },
    badge: 'Pour les étudiants francophones',
    h1: 'Textes académiques',
    h1accent: 'avec l’IA pour bien commencer',
    desc: 'Créez des brouillons structurés pour vos essais et recherches. Vérifiez les faits et les sources avant utilisation.',
    cta: 'Commencer gratuitement →',
    ctaNote: '1 article gratuit · Sans carte',
    features: [
      { icon: '📝', t: 'Tout type de travail', d: 'Essai, recherche, analyse comparative, revue critique' },
      { icon: '📚', t: 'Mise en forme des références', d: 'Formatez les citations en APA/MLA et vérifiez l’exactitude des sources' },
      { icon: '⚡', t: 'Longueur flexible', d: 'Choisissez le nombre de mots adapté à votre devoir' },
      { icon: '📄', t: 'PDF et Word', d: 'Exportez votre brouillon en PDF ou DOCX' },
    ],
    bannerT: 'Commencez maintenant', bannerD: '1 article gratuit. Sans carte.', bannerBtn: "S'inscrire →",
  },
  de: {
    dir: 'ltr',
    accentColor: '#1d4ed8',
    meta: {
      title: 'KI-Akademischer Artikelgenerator auf Deutsch',
      description: 'Erstellen und überarbeiten Sie akademische Entwürfe auf Deutsch mit KI. Prüfen Sie Fakten und Quellen vor der Verwendung.',
      keywords: 'KI Essay Generator Deutsch, akademische Arbeit, Forschungsarbeit, KI Schreiben',
    },
    badge: 'Für deutschsprachige Studierende',
    h1: 'Akademische Texte',
    h1accent: 'mit KI als Unterstützung',
    desc: 'Erstellen Sie strukturierte Entwürfe für Essays und Forschungsarbeiten. Prüfen Sie Fakten und Quellen vor der Verwendung.',
    cta: 'Kostenlos starten →',
    ctaNote: '1 Artikel kostenlos · Keine Karte nötig',
    features: [
      { icon: '📝', t: 'Jeder Arbeitstyp', d: 'Essay, Forschungsarbeit, Vergleichsanalyse, kritische Rezension' },
      { icon: '📚', t: 'Quellen formatieren', d: 'Zitate nach APA/MLA formatieren und Quellen auf Richtigkeit prüfen' },
      { icon: '⚡', t: 'Flexible Länge', d: 'Wählen Sie die Wortzahl passend zu Ihrer Aufgabe' },
      { icon: '📄', t: 'PDF und Word', d: 'Exportieren Sie Ihren Entwurf als PDF oder DOCX' },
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
      <style>{`
        @media (max-width: 600px) {
          .lang-nav { padding: 0 16px !important; }
          .lang-nav-links { display: none !important; }
          .lang-hero { padding: 60px 20px 48px !important; }
          .lang-features { padding: 0 16px !important; margin: 40px auto !important; }
          .lang-cta { margin: 0 16px 48px !important; padding: 40px 24px !important; }
          .lang-footer { padding: 24px 16px !important; flex-direction: column !important; align-items: center !important; text-align: center !important; }
          .lang-footer-links { flex-wrap: wrap !important; justify-content: center !important; gap: 6px !important; }
        }
      `}</style>
      <nav className="lang-nav" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 48px', height: 64, background: '#fff', borderBottom: '1px solid #eee', position: 'sticky', top: 0, zIndex: 100 }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
          <div style={{ width: 32, height: 32, background: ac, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: '#fff', fontWeight: 900, fontSize: 16 }}>F</span>
          </div>
          <span style={{ fontWeight: 800, fontSize: 18, color: '#111' }}>ForStudents</span>
        </Link>
        <div className="lang-nav-links" style={{ display: 'flex', gap: 10 }}>
          <Link href="/auth" style={{ padding: '8px 18px', borderRadius: 8, border: '1px solid #ddd', color: '#333', textDecoration: 'none', fontSize: 14 }}>
            {lang === 'ar' ? 'تسجيل الدخول' : lang === 'kz' ? 'Кіру' : lang === 'en' ? 'Sign in' : lang === 'es' ? 'Iniciar sesión' : lang === 'pt' ? 'Entrar' : lang === 'fr' ? 'Se connecter' : lang === 'de' ? 'Anmelden' : 'Войти'}
          </Link>
          <Link href="/auth" style={{ padding: '8px 18px', borderRadius: 8, background: ac, color: '#fff', fontWeight: 700, textDecoration: 'none', fontSize: 14 }}>
            {lang === 'ar' ? 'ابدأ مجاناً ←' : lang === 'kz' ? 'Тегін бастау' : lang === 'en' ? 'Start free' : lang === 'es' ? 'Empezar gratis' : lang === 'pt' ? 'Começar grátis' : lang === 'fr' ? 'Commencer gratuitement' : lang === 'de' ? 'Kostenlos starten' : 'Начать бесплатно'}
          </Link>
        </div>
      </nav>

      <section className="lang-hero" style={{ textAlign: 'center', padding: '80px 48px 60px', background: '#fff', borderBottom: '1px solid #eee' }}>
        <div style={{ display: 'inline-block', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 100, padding: '5px 16px', fontSize: 13, color: ac, marginBottom: 20, fontWeight: 600 }}>
          {p.badge}
        </div>
        <h1 style={{ fontSize: 'clamp(28px, 5vw, 56px)', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-2px', margin: '0 auto 20px', maxWidth: 740, color: '#0f172a' }}>
          {p.h1}<br /><span style={{ color: ac }}>{p.h1accent}</span>
        </h1>
        <p style={{ fontSize: 18, color: '#64748b', maxWidth: 520, margin: '0 auto 36px', lineHeight: 1.7 }}>{p.desc}</p>
        <Link href="/auth" style={{ padding: '15px 32px', borderRadius: 10, background: ac, color: '#fff', fontWeight: 700, fontSize: 16, textDecoration: 'none', display: 'inline-block' }}>
          {p.cta}
        </Link>
        <p style={{ marginTop: 14, fontSize: 13, color: '#94a3b8' }}>{p.ctaNote}</p>
      </section>

      <section className="lang-features" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, maxWidth: 900, margin: '60px auto', padding: '0 48px' }}>
        {p.features.map((f, i) => (
          <div key={i} style={{ background: '#fff', borderRadius: 14, padding: '24px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: 28, marginBottom: 12 }}>{f.icon}</div>
            <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 8, color: '#0f172a' }}>{f.t}</h3>
            <p style={{ fontSize: 14, color: '#64748b', lineHeight: 1.6, margin: 0 }}>{f.d}</p>
          </div>
        ))}
      </section>

      <section className="lang-cta" style={{ margin: '0 48px 80px', background: ac, borderRadius: 20, padding: '56px 48px', textAlign: 'center' }}>
        <h2 style={{ color: '#fff', fontSize: 30, fontWeight: 900, margin: '0 0 12px' }}>{p.bannerT}</h2>
        <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 15, margin: '0 0 28px' }}>{p.bannerD}</p>
        <Link href="/auth" style={{ padding: '16px 40px', borderRadius: 10, background: '#fff', color: ac, fontWeight: 800, fontSize: 16, textDecoration: 'none', display: 'inline-block' }}>
          {p.bannerBtn}
        </Link>
      </section>

      <footer className="lang-footer" style={{ borderTop: '1px solid #eee', padding: '28px 48px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', flexWrap: 'wrap', gap: 12 }}>
        <Link href="/" style={{ fontWeight: 700, fontSize: 14, color: '#111', textDecoration: 'none' }}>ForStudents</Link>
        <div className="lang-footer-links" style={{ display: 'flex', gap: 12, fontSize: 12 }}>
          {VALID_LANGS.filter(l => l !== lang).map(l => (
            <Link key={l} href={`/${l}`} style={{ color: '#64748b', textDecoration: 'none', textTransform: 'uppercase', fontWeight: 600 }}>{l}</Link>
          ))}
        </div>
        <p style={{ color: '#94a3b8', fontSize: 13, margin: 0 }}>© 2026 ForStudents.</p>
      </footer>
    </main>
  )
}
