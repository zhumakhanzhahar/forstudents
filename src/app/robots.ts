import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/dashboard', '/settings', '/billing', '/articles/', '/api/generate', '/api/ls/', '/api/stripe/'],
      },
    ],
    sitemap: 'https://www.forstudents.online/sitemap.xml',
    host: 'https://www.forstudents.online',
  }
}
