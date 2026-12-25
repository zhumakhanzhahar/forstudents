// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server'
import { createHmac } from 'crypto'
import { createServerSupabaseClient } from '@/lib/supabase'

const PLAN_PRICES: Record<string, number> = {
  basic:   2799,
  student: 2799,
  pro:     5499,
}

const PLAN_NAMES: Record<string, string> = {
  basic:   'Базовый',
  student: 'Студент',
  pro:     'Про',
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Return early if Kaspi credentials are not yet configured
    if (!process.env.KASPI_MERCHANT_ID || !process.env.KASPI_API_TOKEN || !process.env.KASPI_API_URL) {
      return NextResponse.json({ notConfigured: true }, { status: 503 })
    }

    const { plan } = await req.json()
    const amount = PLAN_PRICES[plan]
    if (!amount) return NextResponse.json({ error: 'Invalid plan' }, { status: 400 })

    // Signed externalId prevents callers from forging the user or plan in the webhook.
    const secret = process.env.KASPI_WEBHOOK_SECRET
    if (!secret) return NextResponse.json({ error: 'Kaspi webhook is not configured' }, { status: 503 })
    const payload = `${user.id}:${plan}:${Date.now()}`
    const encodedPayload = Buffer.from(payload).toString('base64url')
    const signature = createHmac('sha256', secret).update(encodedPayload).digest('hex')
    const externalId = `${encodedPayload}.${signature}`

    const appUrl = process.env.NEXT_PUBLIC_APP_URL?.replace('http://localhost:3000', 'https://www.forstudents.online') || 'https://www.forstudents.online'

    // ─────────────────────────────────────────────────────────────
    // KASPI PAY API CALL
    // After receiving your Kaspi merchant credentials, verify the
    // exact endpoint URL and request format from your merchant portal.
    // Common Kaspi Pay Online API format:
    // ─────────────────────────────────────────────────────────────
    const res = await fetch(`${process.env.KASPI_API_URL}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.KASPI_API_TOKEN}`,
      },
      body: JSON.stringify({
        merchantId:  process.env.KASPI_MERCHANT_ID,
        externalId,
        amount,
        currency:    'KZT',
        description: `ForStudents — тариф «${PLAN_NAMES[plan]}»`,
        returnUrl:   `${appUrl}/dashboard?success=kaspi`,
        failUrl:     `${appUrl}/pricing?error=kaspi`,
        callbackUrl: `${appUrl}/api/kaspi/webhook`,
      }),
    })

    const data = await res.json()

    // Kaspi API may return paymentUrl or redirectUrl depending on integration type
    const url = data.paymentUrl || data.redirectUrl || data.url
    if (!url) {
      console.error('Kaspi checkout error:', JSON.stringify(data))
      return NextResponse.json({ error: 'Ошибка Kaspi API. Проверьте учётные данные.' }, { status: 500 })
    }

    return NextResponse.json({ url })
  } catch (error: any) {
    console.error('Kaspi checkout error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
