// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

function supabaseAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )
}

const VALID_PLANS = new Set(['basic', 'student', 'pro'])

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { status, externalId } = body

    // Only process successful payments
    // Kaspi may send: "COMPLETED", "SUCCESS", "PAID" depending on integration
    const isCompleted = ['COMPLETED', 'SUCCESS', 'PAID'].includes(status?.toUpperCase?.())
    if (!isCompleted) {
      return NextResponse.json({ received: true })
    }

    if (!externalId) {
      return NextResponse.json({ error: 'Missing externalId' }, { status: 400 })
    }

    // Decode externalId: base64url of "userId:plan:timestamp"
    let userId: string
    let plan: string
    try {
      const decoded = Buffer.from(externalId, 'base64url').toString()
      const parts = decoded.split(':')
      userId = parts[0]
      plan = parts[1]
    } catch {
      return NextResponse.json({ error: 'Invalid externalId format' }, { status: 400 })
    }

    if (!userId || !VALID_PLANS.has(plan)) {
      return NextResponse.json({ error: 'Invalid userId or plan' }, { status: 400 })
    }

    const db = supabaseAdmin()
    const expires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()

    const { error } = await db.from('profiles').update({
      plan,
      articles_used_this_month: 0,
      plan_expires_at: expires,
    }).eq('id', userId)

    if (error) {
      console.error('Kaspi webhook DB error:', error)
      try {
        const resendKey = process.env.RESEND_API_KEY
        if (resendKey) {
          await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${resendKey}` },
            body: JSON.stringify({
              from: 'ForStudents <noreply@forstudents.online>',
              to: [process.env.ADMIN_EMAIL || 'zhumakhan2323@gmail.com'],
              subject: '⚠️ Kaspi payment activation failed — manual action required',
              html: `<div style="font-family:Arial,sans-serif;max-width:520px;padding:24px">
                <h2 style="color:#dc2626">Kaspi payment failed to activate</h2>
                <p>A student paid but their plan was NOT updated in the database.</p>
                <table style="border-collapse:collapse;width:100%;font-size:13px">
                  <tr><td style="padding:6px;font-weight:700">User ID</td><td style="padding:6px">${userId}</td></tr>
                  <tr><td style="padding:6px;font-weight:700">Plan</td><td style="padding:6px">${plan}</td></tr>
                  <tr><td style="padding:6px;font-weight:700">ExternalId</td><td style="padding:6px;word-break:break-all">${externalId}</td></tr>
                  <tr><td style="padding:6px;font-weight:700;color:#dc2626">Error</td><td style="padding:6px;color:#dc2626">${error.message}</td></tr>
                </table>
                <p style="margin-top:16px;background:#fef2f2;padding:12px;border-radius:8px"><strong>Action required:</strong> Go to Supabase → profiles → find user <code>${userId}</code> → set plan="${plan}" and plan_expires_at to +30 days from now.</p>
              </div>`,
            }),
          })
        }
      } catch (notifyErr) {
        console.error('Failed to send activation failure alert:', notifyErr)
      }
      return NextResponse.json({ error: 'DB update failed' }, { status: 500 })
    }

    console.log(`Kaspi payment activated: user=${userId} plan=${plan}`)
    return NextResponse.json({ received: true })
  } catch (error: any) {
    console.error('Kaspi webhook error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
