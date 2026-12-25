// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const PLAN_MAP: Record<string, string> = {
  [process.env.STRIPE_PRICE_BASIC!]: 'basic',
  [process.env.STRIPE_PRICE_STUDENT!]: 'student',
  [process.env.STRIPE_PRICE_PRO!]: 'pro',
}

function supabaseAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )
}

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')

  const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY)

  let event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET)
  } catch (err: any) {
    console.error('Webhook signature error:', err.message)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  const db = supabaseAdmin()

  // Payment succeeded — activate plan
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object
    const userId = session.metadata?.user_id
    const plan = session.metadata?.plan
    if (userId && plan) {
      let planExpiresAt: string | null = null
      if (session.subscription) {
        try {
          const sub = await stripe.subscriptions.retrieve(session.subscription)
          planExpiresAt = new Date(sub.current_period_end * 1000).toISOString()
        } catch {}
      }
      if (!planExpiresAt) {
        planExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      }
      await db.from('profiles').update({
        plan,
        stripe_customer_id: session.customer,
        stripe_subscription_id: session.subscription,
        articles_used_this_month: 0,
        articles_reset_at: new Date().toISOString(),
        plan_expires_at: planExpiresAt,
      } as any).eq('id', userId)
    }
  }

  // Subscription renewed — reset monthly counter + extend expiry
  if (event.type === 'invoice.payment_succeeded') {
    const invoice = event.data.object
    if (invoice.billing_reason === 'subscription_cycle') {
      const customerId = invoice.customer
      const { data: profile } = await db
        .from('profiles').select('id').eq('stripe_customer_id', customerId).single()
      if (profile) {
        let planExpiresAt: string | null = null
        try {
          const sub = await stripe.subscriptions.retrieve(invoice.subscription)
          planExpiresAt = new Date(sub.current_period_end * 1000).toISOString()
        } catch {}
        await db.from('profiles').update({
          articles_used_this_month: 0,
          articles_reset_at: new Date().toISOString(),
          ...(planExpiresAt ? { plan_expires_at: planExpiresAt } : {}),
        } as any).eq('id', profile.id)
      }
    }
  }

  // Subscription cancelled / payment failed — downgrade to free
  if (event.type === 'customer.subscription.deleted' || event.type === 'invoice.payment_failed') {
    const obj = event.data.object
    const customerId = obj.customer
    const { data: profile } = await db
      .from('profiles').select('id').eq('stripe_customer_id', customerId).single()
    if (profile) {
      await db.from('profiles').update({ plan: 'free', stripe_subscription_id: null, plan_expires_at: null } as any).eq('id', profile.id)
    }
  }

  return NextResponse.json({ received: true })
}
