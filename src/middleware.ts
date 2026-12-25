import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'

// Роуты, которые требуют авторизации
const PROTECTED = ['/dashboard', '/settings', '/billing']

// СНГ страны → русский язык по умолчанию
const CIS_COUNTRIES = ['RU', 'KZ', 'BY', 'UA', 'AM', 'AZ', 'GE', 'KG', 'MD', 'TJ', 'TM', 'UZ']

function applyGeoLocale(req: NextRequest, res: NextResponse): void {
  if (req.cookies.get('geo-locale')) return  // уже определено
  const country = req.headers.get('x-vercel-ip-country') ?? ''
  const locale = CIS_COUNTRIES.includes(country) ? 'ru' : 'en'
  res.cookies.set('geo-locale', locale, { maxAge: 60 * 60 * 24 * 60, path: '/', sameSite: 'lax' })
}

// Rate limiting store (resets on cold start)
const rlStore = new Map<string, { count: number; resetAt: number }>()
const RL_WINDOW = 60_000
const RL_MAX = 25

function checkRateLimit(req: NextRequest): boolean {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'anon'
  const key = `rl:${ip}`
  const now = Date.now()
  const entry = rlStore.get(key)
  if (!entry || now > entry.resetAt) {
    rlStore.set(key, { count: 1, resetAt: now + RL_WINDOW })
    return true
  }
  entry.count++
  return entry.count <= RL_MAX
}

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  let user = null
  try {
    const { data } = await supabase.auth.getUser()
    user = data.user
  } catch {
    // Supabase unreachable — treat as unauthenticated
  }
  const path = request.nextUrl.pathname

  // Rate limit AI and promo endpoints
  if (path.startsWith('/api/generate') || path.startsWith('/api/ai-tools') || path.startsWith('/api/regenerate') || path.startsWith('/api/promo')) {
    if (!checkRateLimit(request)) {
      return NextResponse.json({ error: 'Слишком много запросов. Подождите минуту.' }, { status: 429 })
    }
  }

  const isProtected = PROTECTED.some(p => path.startsWith(p))

  if (isProtected && !user) {
    const r = NextResponse.redirect(new URL('/auth', request.url))
    applyGeoLocale(request, r)
    return r
  }

  if (path === '/auth' && user) {
    const r = NextResponse.redirect(new URL('/dashboard', request.url))
    applyGeoLocale(request, r)
    return r
  }

  applyGeoLocale(request, response)
  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)'],
}
