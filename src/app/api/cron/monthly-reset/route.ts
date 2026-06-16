// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

function supabaseAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )
}

async function sendEmail(to: string, name: string, plan: string) {
  const key = process.env.RESEND_API_KEY
  if (!key) return

  const planLabel = plan === 'student' ? 'Студент' : 'Про'
  const limit = plan === 'student' ? '30' : 'безлимит'

  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      from: 'ForStudents <noreply@forstudents.online>',
      to: [to],
      subject: 'ForStudents: лимит статей обновлён 🎉',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 20px;">
          <div style="text-align: center; margin-bottom: 28px;">
            <div style="display: inline-block; width: 44px; height: 44px; background: linear-gradient(135deg,#2563eb,#7c3aed); border-radius: 11px; line-height: 44px; text-align: center; color: #fff; font-weight: 900; font-size: 22px;">F</div>
          </div>
          <h2 style="color: #0f172a; margin-bottom: 10px; text-align: center;">Лимит статей обновлён! 🎉</h2>
          <p style="color: #475569; line-height: 1.7; text-align: center; margin-bottom: 24px;">
            Новый месяц — новые статьи! Ваш тариф <strong>${planLabel}</strong> обновлён.<br>
            Доступно: <strong>${limit} статей</strong> в этом месяце.
          </p>
          <div style="background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 12px; padding: 20px 24px; margin-bottom: 24px; text-align: center;">
            <p style="margin: 0; color: #0369a1; font-size: 15px; font-weight: 600;">Готовы к новым работам?</p>
            <p style="margin: 6px 0 0; color: #0369a1; font-size: 13px;">Создавайте статьи, рефераты и СРС прямо сейчас</p>
          </div>
          <div style="text-align: center;">
            <a href="https://forstudents.online/dashboard" style="display: inline-block; padding: 14px 32px; background: linear-gradient(135deg,#2563eb,#7c3aed); color: #fff; text-decoration: none; border-radius: 10px; font-weight: 700; font-size: 15px;">
              Создать статью →
            </a>
          </div>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 28px 0;">
          <p style="color: #94a3b8; font-size: 12px; text-align: center;">
            ForStudents · <a href="https://forstudents.online/settings" style="color: #94a3b8;">Отписаться от уведомлений</a>
          </p>
        </div>`,
    }),
  })
}

export async function GET(req: NextRequest) {
  // Verify cron secret to prevent unauthorized calls
  const authHeader = req.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const db = supabaseAdmin()
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()

  // Get all paid users who haven't been reset this month
  const { data: users, error } = await db
    .from('profiles')
    .select('id, email, full_name, plan, articles_reset_at')
    .in('plan', ['student', 'pro'])

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  if (!users?.length) return NextResponse.json({ reset: 0 })

  let resetCount = 0
  for (const user of users) {
    // Skip if already reset this month
    if (user.articles_reset_at && new Date(user.articles_reset_at) >= new Date(startOfMonth)) continue

    await db.from('profiles').update({
      articles_used_this_month: 0,
      articles_reset_at: now.toISOString(),
    }).eq('id', user.id)

    await sendEmail(user.email, user.full_name || '', user.plan)
    resetCount++
  }

  return NextResponse.json({ reset: resetCount, timestamp: now.toISOString() })
}
