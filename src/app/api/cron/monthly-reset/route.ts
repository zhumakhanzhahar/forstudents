// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { timingSafeEqual } from 'crypto'
import { buildResetEmail } from '@/lib/email-i18n'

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

async function sendEmail(to: string, plan: string, locale: string) {
  const key = process.env.RESEND_API_KEY
  if (!key) return
  const { subject, html } = buildResetEmail(plan, locale)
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
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString()

  const { data: users, error } = await db
    .from('profiles')
    .select('id, email, plan, articles_reset_at, plan_expires_at, locale')
    .in('plan', ['basic', 'student', 'pro'])
    .gt('plan_expires_at', now.toISOString())

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  if (!users?.length) return NextResponse.json({ reset: 0 })

  let resetCount = 0
  for (const user of users) {
    const lastReset = user.articles_reset_at
      ? new Date(user.articles_reset_at)
      : new Date(new Date(user.plan_expires_at).getTime() - 30 * 24 * 60 * 60 * 1000)

    if (lastReset > new Date(thirtyDaysAgo)) continue

    await db.from('profiles').update({
      articles_used_this_month: 0,
      articles_reset_at: now.toISOString(),
    }).eq('id', user.id)

    await sendEmail(user.email, user.plan, user.locale || 'ru')
    resetCount++
  }

  return NextResponse.json({ reset: resetCount, timestamp: now.toISOString() })
}
