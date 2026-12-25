import { NextRequest, NextResponse } from 'next/server'
import { timingSafeEqual } from 'crypto'
import { Resend } from 'resend'

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

const TEMPLATES: Record<string, (data: any) => { subject: string; html: string }> = {
  signup: (d) => ({
    subject: 'Подтвердите email — ForStudents',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;background:#f8fafc;border-radius:12px">
        <h2 style="color:#1e293b;margin:0 0 16px">Добро пожаловать в ForStudents! 🎓</h2>
        <p style="color:#475569;margin:0 0 24px">Подтвердите ваш email чтобы начать пользоваться сервисом.</p>
        <a href="${escapeHtml(d.confirmation_url)}" style="display:inline-block;background:linear-gradient(135deg,#2563eb,#7c3aed);color:#fff;text-decoration:none;padding:14px 28px;border-radius:8px;font-weight:700;font-size:15px">Подтвердить email →</a>
        <p style="color:#94a3b8;font-size:12px;margin:24px 0 0">Если вы не регистрировались — просто проигнорируйте это письмо.</p>
      </div>
    `,
  }),
  recovery: (d) => ({
    subject: 'Сброс пароля — ForStudents',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;background:#f8fafc;border-radius:12px">
        <h2 style="color:#1e293b;margin:0 0 16px">Сброс пароля</h2>
        <p style="color:#475569;margin:0 0 24px">Нажмите кнопку ниже чтобы установить новый пароль.</p>
        <a href="${escapeHtml(d.confirmation_url)}" style="display:inline-block;background:linear-gradient(135deg,#2563eb,#7c3aed);color:#fff;text-decoration:none;padding:14px 28px;border-radius:8px;font-weight:700;font-size:15px">Сбросить пароль →</a>
        <p style="color:#94a3b8;font-size:12px;margin:24px 0 0">Ссылка действует 1 час. Если вы не запрашивали сброс — проигнорируйте.</p>
      </div>
    `,
  }),
  email_change: (d) => ({
    subject: 'Подтвердите новый email — ForStudents',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;background:#f8fafc;border-radius:12px">
        <h2 style="color:#1e293b;margin:0 0 16px">Смена email</h2>
        <p style="color:#475569;margin:0 0 24px">Подтвердите новый email адрес.</p>
        <a href="${escapeHtml(d.confirmation_url)}" style="display:inline-block;background:linear-gradient(135deg,#2563eb,#7c3aed);color:#fff;text-decoration:none;padding:14px 28px;border-radius:8px;font-weight:700;font-size:15px">Подтвердить →</a>
      </div>
    `,
  }),
}

export async function POST(req: NextRequest) {
  try {
    const hookSecret = process.env.SUPABASE_EMAIL_HOOK_SECRET
    if (!hookSecret) return NextResponse.json({ error: 'Email hook is not configured' }, { status: 503 })

    const authorization = req.headers.get('authorization') ?? ''
    const supplied = authorization.startsWith('Bearer ') ? authorization.slice(7) : ''
    const suppliedBuffer = Buffer.from(supplied)
    const secretBuffer = Buffer.from(hookSecret)
    if (suppliedBuffer.length !== secretBuffer.length || !timingSafeEqual(suppliedBuffer, secretBuffer)) {
      return NextResponse.json({ error: 'Invalid authorization' }, { status: 401 })
    }
    const resend = new Resend(process.env.RESEND_API_KEY)
    const payload = await req.json()
    const { user, email_data } = payload
    const type = email_data?.email_action_type || 'signup'
    const template = TEMPLATES[type] || TEMPLATES.signup
    const { subject, html } = template(email_data)

    const { error } = await resend.emails.send({
      from: 'ForStudents <noreply@forstudents.online>',
      to: user.email,
      subject,
      html,
    })

    if (error) console.error('Resend error:', error)

    // Always return 200 — never block signup due to email failure
    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error('Email hook error:', err)
    return NextResponse.json({ success: true })
  }
}
