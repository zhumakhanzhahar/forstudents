import { MetadataRoute } from 'next'

const BASE = 'https://www.forstudents.online'

const SPECIALTIES = [
  'medicine','economics','law','engineering','psychology',
  'history','it','business','pedagogy','ecology',
]

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()

  const specialtyPages: MetadataRoute.Sitemap = SPECIALTIES.map(slug => ({
    url: `${BASE}/for/${slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.8,
  }))

  return [
    { url: BASE,                  lastModified: now, changeFrequency: 'weekly',  priority: 1.0 },
    { url: `${BASE}/pricing`,     lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${BASE}/faq`,         lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE}/auth`,        lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    ...specialtyPages,
  ]
}
