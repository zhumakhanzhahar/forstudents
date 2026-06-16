// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'

const VARIANT_IDS: Record<string, string> = {
  basic:   process.env.LS_VARIANT_BASIC!,
  student: process.env.LS_VARIANT_STUDENT!,
  pro:     process.env.LS_VARIANT_PRO!,
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { plan } = await req.json()
    const variantId = VARIANT_IDS[plan]
    if (!variantId) return NextResponse.json({ error: 'Invalid plan' }, { status: 400 })

    const res = await fetch('https://api.lemonsqueezy.com/v1/checkouts', {
      method: 'POST',
      headers: {
        'Content-Type':  'application/vnd.api+json',
        'Accept':        'application/vnd.api+json',
        'Authorization': `Bearer ${process.env.LS_API_KEY}`,
      },
      body: JSON.stringify({
        data: {
          type: 'checkouts',
          attributes: {
            checkout_data: {
              email: user.email,
              custom: { user_id: user.id, plan },
            },
            product_options: {
              redirect_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?success=true`,
            },
            checkout_options: { button_color: '#2563eb' },
          },
          relationships: {
            store:   { data: { type: 'stores',   id: process.env.LS_STORE_ID } },
            variant: { data: { type: 'variants', id: variantId } },
          },
        },
      }),
    })

    const data = await res.json()
    const url = data?.data?.attributes?.url
    if (!url) {
      console.error('LS checkout error:', JSON.stringify(data))
      return NextResponse.json({ error: 'Failed to create checkout' }, { status: 500 })
    }

    return NextResponse.json({ url })
  } catch (error: any) {
    console.error('LS checkout error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
