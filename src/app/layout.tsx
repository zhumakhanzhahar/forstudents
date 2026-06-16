import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import ClientProviders from './ClientProviders'

const inter = Inter({ subsets: ['latin', 'cyrillic'] })

export const metadata: Metadata = {
  title: { default: 'ForStudents — Академические статьи с ИИ', template: '%s | ForStudents' },
  description: 'ForStudents — ИИ-помощник для написания СРС, рефератов и академических текстов. Введите тему — получите готовую статью с аннотацией, разделами и списком литературы за 2 минуты. 8 языков.',
  keywords: [
    // Brand
    'ForStudents', 'forstudents', 'forstudent', 'for student', 'for students',

    // RU — Russian
    'СРС', 'написать СРС', 'СРС онлайн', 'помощь с СРС',
    'реферат', 'написать реферат', 'реферат онлайн', 'реферат с ИИ',
    'курсовая работа', 'написать курсовую',
    'ИИ для студентов', 'нейросеть для студентов', 'искусственный интеллект для студентов',
    'помощник для написания текстов', 'ИИ для написания академических текстов',
    'генератор академических статей', 'академический текст онлайн',
    'написать академическую статью', 'академические тексты ИИ',
    'помощник студента', 'генератор рефератов', 'автоматическое написание статей',

    // KZ — Kazakh
    'ЖИ студенттерге', 'СӨЖ жазу', 'СӨЖ онлайн', 'реферат жазу',
    'курстық жұмыс', 'академиялық мақала жазу', 'жасанды интеллект студенттерге',

    // EN — English
    'AI essay writer', 'AI article generator for students', 'academic writing AI',
    'write essay AI', 'AI research paper writer', 'essay generator',
    'academic text generator', 'AI homework helper', 'student AI writing tool',
    'write academic article online', 'AI for students',

    // ES — Spanish
    'IA para estudiantes', 'escribir ensayo con IA', 'generador de ensayos IA',
    'redacción académica IA', 'escribir trabajo académico', 'asistente de escritura IA',
    'generador de artículos académicos', 'hacer trabajo con IA',

    // PT — Portuguese
    'IA para estudantes', 'escrever redação com IA', 'gerador de redação IA',
    'redação acadêmica IA', 'assistente de escrita IA', 'escrever artigo acadêmico',
    'gerador de artigos acadêmicos', 'fazer trabalho com IA',

    // AR — Arabic
    'كتابة مقالة بالذكاء الاصطناعي', 'ذكاء اصطناعي للطلاب', 'مساعد كتابة أكاديمية',
    'منشئ مقالات أكاديمية', 'كتابة بحث بالذكاء الاصطناعي', 'أداة كتابة للطلاب',

    // FR — French
    'IA pour étudiants', 'rédiger dissertation avec IA', 'générateur de dissertation IA',
    'rédaction académique IA', 'assistant rédaction IA', 'écrire article académique',
    'générateur articles académiques', 'faire devoir avec IA',

    // DE — German
    'KI für Studenten', 'Hausarbeit mit KI schreiben', 'KI Aufsatz Generator',
    'akademisches Schreiben KI', 'Referat Generator KI', 'KI Schreibassistent Student',
    'wissenschaftliche Arbeit KI', 'Aufsatz schreiben KI',
  ].join(', '),
  verification: {
    google: 'hpLEjU2nQ-xlGWs7kd9kbjylx9SJwBWaEJwnQypVJXQ',
  },
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/icon', sizes: '32x32', type: 'image/png' },
    ],
    shortcut: '/favicon.svg',
    apple: '/apple-icon',
  },
  openGraph: {
    title: 'ForStudents — AI Academic Writing for Students',
    description: 'Write essays, research papers & academic articles with AI in 8 languages. СРС, рефераты, ensayos, dissertações, Hausarbeiten — ready in 2 minutes.',
    type: 'website',
    url: 'https://www.forstudents.online',
    locale: 'ru_RU',
    alternateLocale: ['en_US', 'kk_KZ', 'es_ES', 'pt_BR', 'ar_SA', 'fr_FR', 'de_DE'],
  },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
}

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'ForStudents',
    alternateName: [
      'ForStudents.online', 'forstudents', 'forstudent', 'for student', 'for students',
      'ForStudents AI', 'ИИ для студентов', 'СРС помощник',
      'AI para estudiantes', 'IA pour étudiants', 'KI für Studenten',
      'IA para estudantes', 'ذكاء اصطناعي للطلاب', 'ЖИ студенттерге',
    ],
    url: 'https://www.forstudents.online',
    logo: 'https://www.forstudents.online/favicon.svg',
    description: 'AI platform for students — write essays, research papers and academic articles in 8 languages in 2 minutes. ИИ-платформа для написания СРС, рефератов и академических статей.',
    contactPoint: {
      '@type': 'ContactPoint',
      email: 'zhumakhan2323@gmail.com',
      contactType: 'customer support',
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'ForStudents',
    url: 'https://www.forstudents.online',
    description: 'Написание СРС, рефератов и академических статей с помощью ИИ',
    potentialAction: {
      '@type': 'SearchAction',
      target: 'https://www.forstudents.online/dashboard',
      'query-input': 'required name=search_term_string',
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'ForStudents',
    alternateName: ['forstudents', 'forstudent', 'for student'],
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Web',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'KZT',
      description: 'Первая статья бесплатно',
    },
    description: 'AI writing assistant for students in 8 languages. Write essays, research papers, СРС, рефератов, dissertations, Hausarbeiten, dissertations, أبحاث أكاديمية in minutes.',
  },
]

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" style={{ margin: 0, padding: 0, background: '#0f172a' }}>
      <head>
        {jsonLd.map((item, i) => (
          <script
            key={i}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(item) }}
          />
        ))}
      </head>
      <body className={inter.className} style={{ margin: 0, padding: 0 }}>
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  )
}
