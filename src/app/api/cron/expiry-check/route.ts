// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { timingSafeEqual } from 'crypto'
import { buildExpiryEmail } from '@/lib/email-i18n'

function verifyCronSecret(authHeader: string | null): boolean {
  const secret = process.env.CRON_SECRET
  if (!secret || !authHeader) return false
  const expected = `Bearer ${secret}`
  if (authHeader.length !== expected.length) return false
  return timingSafeEqual(Buffer.from(authHeader), Buffer.from(expected))
}

function supabaseAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )
}

async function sendExpiryWarning(to: string, plan: string, daysLeft: number, locale: string) {
  const key = process.env.RESEND_API_KEY
  if (!key) return
  const { subject, html } = buildExpiryEmail(plan, daysLeft, locale)
  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({ from: 'ForStudents <noreply@forstudents.online>', to: [to], subject, html }),
  })
}

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get('authorization')
  if (!verifyCronSecret(authHeader)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const db = supabaseAdmin()
  const now = new Date()

  const in4Days = new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000).toISOString()
  const tomorrow = new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000).toISOString()

  const { data: expiringUsers } = await db
    .from('profiles')
    .select('id, email, plan, plan_expires_at, locale')
    .in('plan', ['basic', 'student', 'pro'])
    .gt('plan_expires_at', tomorrow)
    .lt('plan_expires_at', in4Days)

  let warned = 0
  for (const user of expiringUsers ?? []) {
    const expiresAt = new Date(user.plan_expires_at)
    const daysLeft = Math.ceil((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    await sendExpiryWarning(user.email, user.plan, daysLeft, user.locale || 'ru')
    warned++
  }

  const { data: expiredUsers } = await db
    .from('profiles')
    .select('id')
    .in('plan', ['basic', 'student', 'pro'])
    .lt('plan_expires_at', now.toISOString())

  let downgraded = 0
  for (const user of expiredUsers ?? []) {
    await db.from('profiles').update({
      plan: 'free',
      stripe_subscription_id: null,
      articles_used_this_month: 9999,
    }).eq('id', user.id)
    downgraded++
  }

  return NextResponse.json({ warned, downgraded, timestamp: now.toISOString() })
}
