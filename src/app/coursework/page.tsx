import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Генератор курсовой работы — ForStudents',
  description: 'Напиши курсовую работу за 5 минут с помощью ИИ. Структура, список литературы, уникальность. На русском, казахском, английском языках.',
  keywords: 'курсовая работа, генератор курсовой, написать курсовую, ИИ курсовая',
}

const features = [
  { icon: '📚', t: 'Полная структура', d: 'Введение, основная часть, заключение, список литературы — всё генерируется автоматически' },
  { icon: '🌍', t: '8 языков', d: 'RU, KZ, EN, ES, PT, AR, FR, DE' },
  { icon: '⚡', t: '5 минут', d: 'Курсовая до 3100 слов готова за несколько минут' },
  { icon: '📄', t: 'PDF и Word', d: 'Скачайте готовую работу в нужном формате с форматированием ГОСТ' },
  { icon: '🔍', t: 'Список литературы', d: 'Реальные источники в формате ГОСТ/APA автоматически' },
  { icon: '✏️', t: 'Редактирование', d: 'Отредактируйте каждый раздел с помощью ИИ-инструментов' },
]

const steps = [
  { n: '01', t: 'Введите тему', d: 'Напишите тему курсовой работы' },
  { n: '02', t: 'Выберите язык', d: 'Русский, казахский или другой язык' },
  { n: '03', t: 'ИИ пишет', d: 'Платформа генерирует полную курсовую' },
  { n: '04', t: 'Скачайте', d: 'Скачайте в PDF или Word' },
]

export default function CourseworkPage() {
  return (
    <main style={{ fontFamily: "'Segoe UI', Arial, sans-serif", background: '#f9fafb', color: '#111', minHeight: '100vh' }}>
      <style>{`
        @media (max-width: 600px) {
          .cw-nav { padding: 0 16px !important; }
          .cw-nav-links { display: none !important; }
          .cw-hero { padding: 60px 20px 48px !important; }
          .cw-features { padding: 0 16px !important; margin: 40px auto !important; }
          .cw-steps { padding: 48px 16px !important; }
          .cw-cta { margin: 0 16px 48px !important; padding: 40px 24px !important; }
          .cw-footer { padding: 24px 16px !important; flex-direction: column !important; align-items: center !important; text-align: center !important; gap: 10px !important; }
        }
      `}</style>
      <nav className="cw-nav" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 48px', height: 64, background: '#fff', borderBottom: '1px solid #eee', position: 'sticky', top: 0, zIndex: 100 }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
          <div style={{ width: 32, height: 32, background: '#2563eb', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: '#fff', fontWeight: 900, fontSize: 16 }}>F</span>
          </div>
          <span style={{ fontWeight: 800, fontSize: 18, color: '#111' }}>ForStudents</span>
        </Link>
        <div className="cw-nav-links" style={{ display: 'flex', gap: 10 }}>
          <Link href="/auth" style={{ padding: '8px 18px', borderRadius: 8, border: '1px solid #ddd', color: '#333', textDecoration: 'none', fontSize: 14 }}>Войти</Link>
          <Link href="/auth" style={{ padding: '8px 18px', borderRadius: 8, background: '#2563eb', color: '#fff', fontWeight: 700, textDecoration: 'none', fontSize: 14 }}>Начать бесплатно</Link>
        </div>
      </nav>

      <section className="cw-hero" style={{ textAlign: 'center', padding: '80px 48px 60px', background: '#fff', borderBottom: '1px solid #eee' }}>
        <div style={{ display: 'inline-block', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 100, padding: '5px 16px', fontSize: 13, color: '#2563eb', marginBottom: 20, fontWeight: 600 }}>
          Генератор курсовых работ
        </div>
        <h1 style={{ fontSize: 'clamp(28px, 5vw, 58px)', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-2px', margin: '0 auto 20px', maxWidth: 740, color: '#0f172a' }}>
          Курсовая работа<br /><span style={{ color: '#2563eb' }}>за 5 минут с ИИ</span>
        </h1>
        <p style={{ fontSize: 18, color: '#64748b', maxWidth: 520, margin: '0 auto 36px', lineHeight: 1.7 }}>
          Введите тему — ИИ напишет полную курсовую с введением, основной частью, заключением и списком литературы.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/auth" style={{ padding: '15px 32px', borderRadius: 10, background: '#2563eb', color: '#fff', fontWeight: 700, fontSize: 16, textDecoration: 'none' }}>
            Написать курсовую →
          </Link>
          <Link href="/pricing" style={{ padding: '15px 32px', borderRadius: 10, border: '1px solid #ddd', background: '#fff', color: '#333', fontSize: 16, textDecoration: 'none' }}>
            Посмотреть цены
          </Link>
        </div>
        <p style={{ marginTop: 16, fontSize: 13, color: '#94a3b8' }}>3 работы бесплатно · Без кредитной карты</p>
      </section>

      <section className="cw-features" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16, maxWidth: 980, margin: '60px auto', padding: '0 48px' }}>
        {features.map((f, i) => (
          <div key={i} style={{ background: '#fff', borderRadius: 14, padding: '24px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: 28, marginBottom: 12 }}>{f.icon}</div>
            <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 8, color: '#0f172a' }}>{f.t}</h3>
            <p style={{ fontSize: 14, color: '#64748b', lineHeight: 1.6, margin: 0 }}>{f.d}</p>
          </div>
        ))}
      </section>

      <section className="cw-steps" style={{ padding: '60px 48px', background: '#fff', borderTop: '1px solid #eee' }}>
        <h2 style={{ textAlign: 'center', fontSize: 32, fontWeight: 900, color: '#0f172a', marginBottom: 40 }}>Как написать курсовую</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, maxWidth: 860, margin: '0 auto' }}>
          {steps.map((s, i) => (
            <div key={i} style={{ background: '#f9fafb', borderRadius: 14, padding: '24px', border: '1px solid #e2e8f0', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: -8, right: 14, fontSize: 56, fontWeight: 900, color: '#eff6ff', lineHeight: 1 }}>{s.n}</div>
              <div style={{ width: 38, height: 38, background: '#2563eb', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
                <span style={{ color: '#fff', fontWeight: 900, fontSize: 15 }}>{s.n}</span>
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 6, color: '#0f172a' }}>{s.t}</h3>
              <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.6, margin: 0 }}>{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="cw-cta" style={{ margin: '0 48px 80px', background: '#2563eb', borderRadius: 20, padding: '56px 48px', textAlign: 'center' }}>
        <h2 style={{ color: '#fff', fontSize: 30, fontWeight: 900, margin: '0 0 12px' }}>Начните прямо сейчас</h2>
        <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 15, margin: '0 0 28px' }}>3 курсовые работы бесплатно. Карта не нужна.</p>
        <Link href="/auth" style={{ padding: '16px 40px', borderRadius: 10, background: '#fff', color: '#2563eb', fontWeight: 800, fontSize: 16, textDecoration: 'none' }}>
          Написать курсовую →
        </Link>
      </section>

      <footer className="cw-footer" style={{ borderTop: '1px solid #eee', padding: '28px 48px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff' }}>
        <span style={{ fontWeight: 700, fontSize: 14, color: '#111' }}>ForStudents</span>
        <div style={{ display: 'flex', gap: 20, fontSize: 13 }}>
          <Link href="/" style={{ color: '#64748b', textDecoration: 'none' }}>Главная</Link>
          <Link href="/essay" style={{ color: '#64748b', textDecoration: 'none' }}>Эссе</Link>
          <Link href="/pricing" style={{ color: '#64748b', textDecoration: 'none' }}>Цены</Link>
        </div>
        <p style={{ color: '#94a3b8', fontSize: 13, margin: 0 }}>© 2026 ForStudents.</p>
      </footer>
    </main>
  )
}
