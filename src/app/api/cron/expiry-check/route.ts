// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

function supabaseAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )
}

async function sendExpiryWarning(to: string, plan: string, daysLeft: number) {
  const key = process.env.RESEND_API_KEY
  if (!key) return

  const planLabel = plan === 'student' ? 'Студент' : 'Про'

  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      from: 'ForStudents <noreply@forstudents.online>',
      to: [to],
      subject: `ForStudents: ваш тариф истекает через ${daysLeft} ${daysLeft === 1 ? 'день' : 'дня'}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 20px;">
          <div style="text-align: center; margin-bottom: 28px;">
            <div style="display: inline-block; width: 44px; height: 44px; background: linear-gradient(135deg,#2563eb,#7c3aed); border-radius: 11px; line-height: 44px; text-align: center; color: #fff; font-weight: 900; font-size: 22px;">F</div>
          </div>
          <h2 style="color: #0f172a; margin-bottom: 10px; text-align: center;">Тариф истекает через ${daysLeft} ${daysLeft === 1 ? 'день' : 'дня'} ⏰</h2>
          <p style="color: #475569; line-height: 1.7; text-align: center; margin-bottom: 24px;">
            Ваш тариф <strong>${planLabel}</strong> заканчивается через <strong>${daysLeft} ${daysLeft === 1 ? 'день' : 'дня'}</strong>.<br>
            Продлите сейчас чтобы не потерять доступ к генерации статей.
          </p>
          <div style="background: #fff7ed; border: 1px solid #fed7aa; border-radius: 12px; padding: 16px 20px; margin-bottom: 24px; text-align: center;">
            <p style="margin: 0; color: #c2410c; font-size: 14px; font-weight: 600;">После истечения тарифа генерация будет недоступна</p>
          </div>
          <div style="text-align: center;">
            <a href="https://forstudents.online/pricing" style="display: inline-block; padding: 14px 32px; background: linear-gradient(135deg,#2563eb,#7c3aed); color: #fff; text-decoration: none; border-radius: 10px; font-weight: 700; font-size: 15px;">
              Продлить тариф →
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
  const authHeader = req.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const db = supabaseAdmin()
  const now = new Date()

  // Find paid users whose plan expires in 1-4 days
  const in4Days = new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000).toISOString()
  const tomorrow = new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000).toISOString()

  const { data: expiringUsers } = await db
    .from('profiles')
    .select('id, email, plan, plan_expires_at')
    .in('plan', ['student', 'pro'])
    .gt('plan_expires_at', tomorrow)
    .lt('plan_expires_at', in4Days)

  let warned = 0
  for (const user of expiringUsers ?? []) {
    const expiresAt = new Date(user.plan_expires_at)
    const daysLeft = Math.ceil((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    await sendExpiryWarning(user.email, user.plan, daysLeft)
    warned++
  }

  // Downgrade users whose plan has already expired
  const { data: expiredUsers } = await db
    .from('profiles')
    .select('id')
    .in('plan', ['student', 'pro'])
    .lt('plan_expires_at', now.toISOString())

  let downgraded = 0
  for (const user of expiredUsers ?? []) {
    await db.from('profiles').update({
      plan: 'free',
      stripe_subscription_id: null,
    }).eq('id', user.id)
    downgraded++
  }

  return NextResponse.json({ warned, downgraded, timestamp: now.toISOString() })
}
