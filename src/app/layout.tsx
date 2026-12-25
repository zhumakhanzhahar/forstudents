import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import ClientProviders from './ClientProviders'

const inter = Inter({ subsets: ['latin', 'cyrillic'] })

export const metadata: Metadata = {
  title: { default: 'ForStudents — ИИ-помощник для учебных текстов', template: '%s | ForStudents' },
  description: 'Создавайте и редактируйте черновики учебных текстов с помощью ИИ на 8 языках. Проверяйте факты и источники перед использованием.',
  keywords: ['ForStudents', 'ИИ для студентов', 'СРС', 'реферат', 'академические тексты', 'AI writing assistant'],
  verification: {
    google: 'hpLEjU2nQ-xlGWs7kd9kbjylx9SJwBWaEJwnQypVJXQ',
  },
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/icon', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/favicon.svg',
    apple: '/apple-icon',
  },
  openGraph: {
    title: 'ForStudents — AI Academic Writing for Students',
    description: 'Создавайте черновики учебных текстов с помощью ИИ на 8 языках. Проверяйте факты и источники перед использованием.',
    type: 'website',
    url: 'https://www.forstudents.online',
    locale: 'ru_RU',
    alternateLocale: ['en_US', 'kk_KZ', 'es_ES', 'pt_BR', 'ar_SA', 'fr_FR', 'de_DE'],
  },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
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
    description: 'ИИ-платформа для создания и редактирования черновиков учебных текстов на 8 языках.',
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
    description: 'ИИ-помощник для создания и редактирования черновиков учебных текстов на 8 языках.',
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
