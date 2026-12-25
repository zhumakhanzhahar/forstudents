import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Генератор эссе — ForStudents',
  description: 'Напиши эссе за 3 минуты с помощью ИИ. Любая тема, любой стиль. На русском, казахском и английском языках.',
  keywords: 'генератор эссе, написать эссе, эссе ИИ, эссе онлайн',
}

export default function EssayPage() {
  return (
    <main style={{ fontFamily: "'Segoe UI', Arial, sans-serif", background: '#f9fafb', color: '#111', minHeight: '100vh' }}>
      <style>{`
        @media (max-width: 600px) {
          .essay-nav { padding: 0 16px !important; }
          .essay-nav-links { display: none !important; }
          .essay-hero { padding: 60px 20px 48px !important; }
          .essay-features { padding: 0 16px !important; margin: 40px auto !important; }
          .essay-cta { margin: 0 16px 48px !important; padding: 40px 24px !important; }
          .essay-footer { padding: 24px 16px !important; flex-direction: column !important; align-items: center !important; text-align: center !important; gap: 10px !important; }
        }
      `}</style>
      <nav className="essay-nav" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 48px', height: 64, background: '#fff', borderBottom: '1px solid #eee', position: 'sticky', top: 0, zIndex: 100 }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
          <div style={{ width: 32, height: 32, background: '#2563eb', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: '#fff', fontWeight: 900, fontSize: 16 }}>F</span>
          </div>
          <span style={{ fontWeight: 800, fontSize: 18, color: '#111' }}>ForStudents</span>
        </Link>
        <div className="essay-nav-links" style={{ display: 'flex', gap: 10 }}>
          <Link href="/auth" style={{ padding: '8px 18px', borderRadius: 8, border: '1px solid #ddd', color: '#333', textDecoration: 'none', fontSize: 14 }}>Войти</Link>
          <Link href="/auth" style={{ padding: '8px 18px', borderRadius: 8, background: '#2563eb', color: '#fff', fontWeight: 700, textDecoration: 'none', fontSize: 14 }}>Начать бесплатно</Link>
        </div>
      </nav>

      <section className="essay-hero" style={{ textAlign: 'center', padding: '80px 48px 60px', background: '#fff', borderBottom: '1px solid #eee' }}>
        <div style={{ display: 'inline-block', background: '#fdf4ff', border: '1px solid #e9d5ff', borderRadius: 100, padding: '5px 16px', fontSize: 13, color: '#7c3aed', marginBottom: 20, fontWeight: 600 }}>
          Генератор эссе
        </div>
        <h1 style={{ fontSize: 'clamp(28px, 5vw, 58px)', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-2px', margin: '0 auto 20px', maxWidth: 700, color: '#0f172a' }}>
          Эссе по любой теме<br /><span style={{ color: '#7c3aed' }}>за 3 минуты</span>
        </h1>
        <p style={{ fontSize: 18, color: '#64748b', maxWidth: 500, margin: '0 auto 36px', lineHeight: 1.7 }}>
          Введите тему — ИИ напишет структурированное эссе с аргументами, примерами и выводами.
        </p>
        <Link href="/auth" style={{ padding: '15px 32px', borderRadius: 10, background: '#7c3aed', color: '#fff', fontWeight: 700, fontSize: 16, textDecoration: 'none' }}>
          Написать эссе →
        </Link>
        <p style={{ marginTop: 16, fontSize: 13, color: '#94a3b8' }}>3 эссе бесплатно · Без кредитной карты</p>
      </section>

      <section className="essay-features" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, maxWidth: 860, margin: '60px auto', padding: '0 48px' }}>
        {[
          { icon: '✍️', t: 'Любой стиль', d: 'Академический, публицистический, критический, сравнительный' },
          { icon: '🌍', t: '8 языков', d: 'RU, KZ, EN, ES, PT, AR, FR, DE' },
          { icon: '⚡', t: '3 минуты', d: 'Эссе на 800–1500 слов готово мгновенно' },
          { icon: '📖', t: 'Список литературы', d: 'Автоматически формируется по теме' },
        ].map((f, i) => (
          <div key={i} style={{ background: '#fff', borderRadius: 14, padding: '24px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: 28, marginBottom: 12 }}>{f.icon}</div>
            <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 8, color: '#0f172a' }}>{f.t}</h3>
            <p style={{ fontSize: 14, color: '#64748b', lineHeight: 1.6, margin: 0 }}>{f.d}</p>
          </div>
        ))}
      </section>

      <section className="essay-cta" style={{ margin: '0 48px 80px', background: '#7c3aed', borderRadius: 20, padding: '56px 48px', textAlign: 'center' }}>
        <h2 style={{ color: '#fff', fontSize: 30, fontWeight: 900, margin: '0 0 12px' }}>Попробуйте прямо сейчас</h2>
        <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 15, margin: '0 0 28px' }}>3 эссе бесплатно. Карта не нужна.</p>
        <Link href="/auth" style={{ padding: '16px 40px', borderRadius: 10, background: '#fff', color: '#7c3aed', fontWeight: 800, fontSize: 16, textDecoration: 'none' }}>
          Написать эссе →
        </Link>
      </section>

      <footer className="essay-footer" style={{ borderTop: '1px solid #eee', padding: '28px 48px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff' }}>
        <span style={{ fontWeight: 700, fontSize: 14, color: '#111' }}>ForStudents</span>
        <div style={{ display: 'flex', gap: 20, fontSize: 13 }}>
          <Link href="/" style={{ color: '#64748b', textDecoration: 'none' }}>Главная</Link>
          <Link href="/coursework" style={{ color: '#64748b', textDecoration: 'none' }}>Курсовая</Link>
          <Link href="/pricing" style={{ color: '#64748b', textDecoration: 'none' }}>Цены</Link>
        </div>
        <p style={{ color: '#94a3b8', fontSize: 13, margin: 0 }}>© 2026 ForStudents.</p>
      </footer>
    </main>
  )
}
