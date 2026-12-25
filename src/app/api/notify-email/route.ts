// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'

type EmailType = 'limit_warning' | 'limit_zero' | 'new_login' | 'kaspi_activation_failed'

function esc(str: unknown): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .slice(0, 500)
}

async function sendEmail(to: string, subject: string, html: string) {
  const key = process.env.RESEND_API_KEY
  if (!key) return false // Email not configured — skip silently

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      from: 'ForStudents <noreply@forstudents.online>',
      to: [to],
      subject,
      html,
    }),
  })
  return res.ok
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { type, data: ctx = {} } = await req.json() as { type: EmailType; data?: Record<string, any> }

    let subject = ''
    let html = ''

    if (type === 'limit_warning') {
      const remaining = ctx.remaining ?? 1
      subject = `ForStudents: осталось ${remaining} ${remaining === 1 ? 'статья' : 'статьи'}`
      html = `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 20px;">
          <div style="text-align: center; margin-bottom: 24px;">
            <div style="display: inline-block; width: 40px; height: 40px; background: #2563eb; border-radius: 10px; line-height: 40px; text-align: center; color: #fff; font-weight: 900; font-size: 20px;">F</div>
          </div>
          <h2 style="color: #0f172a; margin-bottom: 12px;">Лимит статей заканчивается</h2>
          <p style="color: #475569; line-height: 1.6;">У вас осталось <strong>${remaining}</strong> ${remaining === 1 ? 'статья' : 'статьи'} в этом месяце.</p>
          <p style="color: #475569; line-height: 1.6;">Обновите тариф чтобы продолжить работу без ограничений.</p>
          <a href="https://forstudents.online/pricing" style="display: inline-block; padding: 12px 28px; background: #2563eb; color: #fff; text-decoration: none; border-radius: 9px; font-weight: 700; margin-top: 16px;">Обновить тариф →</a>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 28px 0;">
          <p style="color: #94a3b8; font-size: 12px;">Вы получили это письмо потому что зарегистрированы на ForStudents. <a href="https://forstudents.online/settings" style="color: #94a3b8;">Настройки уведомлений</a></p>
        </div>`
    } else if (type === 'limit_zero') {
      subject = 'ForStudents: лимит статей исчерпан'
      html = `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 20px;">
          <div style="text-align: center; margin-bottom: 24px;">
            <div style="display: inline-block; width: 40px; height: 40px; background: #2563eb; border-radius: 10px; line-height: 40px; text-align: center; color: #fff; font-weight: 900; font-size: 20px;">F</div>
          </div>
          <h2 style="color: #ef4444; margin-bottom: 12px;">Лимит статей исчерпан</h2>
          <p style="color: #475569; line-height: 1.6;">Вы использовали все статьи в этом месяце. Обновите тариф чтобы продолжить генерацию.</p>
          <a href="https://forstudents.online/pricing" style="display: inline-block; padding: 12px 28px; background: #2563eb; color: #fff; text-decoration: none; border-radius: 9px; font-weight: 700; margin-top: 16px;">Выбрать тариф →</a>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 28px 0;">
          <p style="color: #94a3b8; font-size: 12px;">ForStudents · <a href="https://forstudents.online/settings" style="color: #94a3b8;">Настройки</a></p>
        </div>`
    } else if (type === 'new_login') {
      subject = 'ForStudents: вход с нового устройства'
      const device = esc(ctx.ua || 'Неизвестное устройство')
      html = `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 20px;">
          <div style="text-align: center; margin-bottom: 24px;">
            <div style="display: inline-block; width: 40px; height: 40px; background: #2563eb; border-radius: 10px; line-height: 40px; text-align: center; color: #fff; font-weight: 900; font-size: 20px;">F</div>
          </div>
          <h2 style="color: #0f172a; margin-bottom: 12px;">Новый вход в аккаунт</h2>
          <p style="color: #475569; line-height: 1.6;">Выполнен вход в ваш аккаунт ForStudents.</p>
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px; margin: 16px 0;">
            <p style="margin: 0; color: #334155; font-size: 13px;"><strong>Дата:</strong> ${new Date().toLocaleString('ru')}</p>
            <p style="margin: 4px 0 0; color: #64748b; font-size: 12px; word-break: break-all;">${device}</p>
          </div>
          <p style="color: #475569; line-height: 1.6;">Если это были не вы — немедленно смените пароль.</p>
          <a href="https://forstudents.online/settings" style="display: inline-block; padding: 12px 28px; background: #ef4444; color: #fff; text-decoration: none; border-radius: 9px; font-weight: 700; margin-top: 8px;">Сменить пароль →</a>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 28px 0;">
          <p style="color: #94a3b8; font-size: 12px;">ForStudents · <a href="https://forstudents.online/settings" style="color: #94a3b8;">Настройки</a></p>
        </div>`
    } else if (type === 'kaspi_activation_failed') {
      const internalSecret = req.headers.get('x-internal-secret')
      if (internalSecret !== process.env.CRON_SECRET) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
      }
      const uid = esc(ctx.userId)
      const pl = esc(ctx.plan)
      const errMsg = esc(ctx.error)
      subject = '⚠️ ForStudents: Kaspi payment activation failed'
      html = `<div style="font-family:Arial,sans-serif;max-width:520px;padding:24px">
        <h2 style="color:#dc2626">Kaspi payment failed to activate</h2>
        <p>User <strong>${uid}</strong> paid for plan <strong>${pl}</strong> but DB update failed.</p>
        <p style="color:#dc2626">Error: ${errMsg}</p>
        <p>Activate the plan manually in Supabase.</p>
      </div>`
    } else {
      return NextResponse.json({ error: 'Unknown type' }, { status: 400 })
    }

    const sent = await sendEmail(user.email!, subject, html)
    return NextResponse.json({ success: sent, configured: !!process.env.RESEND_API_KEY })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
