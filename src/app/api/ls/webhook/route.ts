// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createHmac } from 'crypto'

function supabaseAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )
}

const VARIANT_TO_PLAN: Record<string, string> = {
  [process.env.LS_VARIANT_BASIC!]:   'basic',
  [process.env.LS_VARIANT_STUDENT!]: 'student',
  [process.env.LS_VARIANT_PRO!]:     'pro',
}

const VALID_PLANS = new Set(['basic', 'student', 'pro'])

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig  = req.headers.get('x-signature') ?? ''

  // Verify HMAC-SHA256 signature
  const digest = createHmac('sha256', process.env.LS_WEBHOOK_SECRET!).update(body).digest('hex')
  if (sig !== digest) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
  }

  const event = JSON.parse(body)
  const eventName: string = event.meta?.event_name
  const attrs          = event.data?.attributes ?? {}
  const customData     = event.meta?.custom_data ?? {}

  const userId     = customData.user_id as string | undefined
  const planFromMeta = customData.plan as string | undefined
  const variantId  = String(attrs.variant_id ?? '')
  const plan       = planFromMeta ?? VARIANT_TO_PLAN[variantId]
  const customerId = String(attrs.customer_id ?? '')
  const subId      = String(event.data?.id ?? '')
  const portalUrl  = attrs.urls?.customer_portal ?? null

  const db = supabaseAdmin()

  // New subscription activated
  if (eventName === 'subscription_created') {
    if (!userId) return NextResponse.json({ ok: true })
    if (!plan || !VALID_PLANS.has(plan)) {
      console.error('LS webhook: unknown plan for variantId', variantId, 'planFromMeta', planFromMeta)
      return NextResponse.json({ error: 'Unknown plan' }, { status: 400 })
    }
    const expires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    const { error } = await db.from('profiles').update({
      plan,
      articles_used_this_month: 0,
      articles_reset_at: new Date().toISOString(),
      plan_expires_at: expires,
    } as any).eq('id', userId)
    if (error) console.error('Webhook update error:', error)
  }

  const userEmail = attrs.user_email as string | undefined

  // Monthly renewal — extend by 30 days and reset counter
  if (eventName === 'subscription_payment_success') {
    if (!userEmail) return NextResponse.json({ ok: true })
    const expires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    await db.from('profiles').update({
      articles_used_this_month: 0,
      articles_reset_at: new Date().toISOString(),
      plan_expires_at: expires,
    } as any).eq('email', userEmail)
  }

  // Plan upgrade/downgrade
  if (eventName === 'subscription_updated') {
    const newPlan = VARIANT_TO_PLAN[variantId]
    if (newPlan && userEmail) {
      const expires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      await db.from('profiles').update({ plan: newPlan, plan_expires_at: expires } as any).eq('email', userEmail)
    }
  }

  // Subscription cancelled or expired — downgrade to free
  if (eventName === 'subscription_cancelled' || eventName === 'subscription_expired') {
    if (!userEmail) return NextResponse.json({ ok: true })
    await db.from('profiles').update({ plan: 'free', plan_expires_at: null } as any).eq('email', userEmail)
  }

  return NextResponse.json({ received: true })
}
