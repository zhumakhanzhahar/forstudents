// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createServerSupabaseClient } from '@/lib/supabase'

type PromoEntry = { type: 'articles' | 'plan'; value: number | string; msg: string }

const PROMO_CODES: Record<string, PromoEntry> = {
  'STUDENT2026': { type: 'articles', value: 10, msg: 'Добавлено 10 бонусных статей!' },
  'NEWUSER':     { type: 'articles', value: 5,  msg: 'Добавлено 5 бонусных статей!' },
  'KAZCOURSE':   { type: 'articles', value: 15, msg: 'Добавлено 15 статей для казахстанских студентов!' },
  'PROMO50':     { type: 'articles', value: 20, msg: 'Добавлено 20 бонусных статей!' },
  'REVIEW2026':  { type: 'articles', value: 5,  msg: 'Спасибо за отзыв! Добавлено 5 бонусных статей.' },
  'CORP2026':    { type: 'plan', value: 'pro',  msg: 'Корпоративный тариф активирован!' },
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const code = String(body?.code ?? '').toUpperCase().trim().slice(0, 50)

    if (!code) return NextResponse.json({ error: 'Промокод не указан' }, { status: 400 })

    const promo = PROMO_CODES[code]
    if (!promo) return NextResponse.json({ error: 'Промокод недействителен или истёк' }, { status: 400 })

    const db = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
    )

    const { data: profile, error: profileError } = await db
      .from('profiles')
      .select('articles_used_this_month, plan')
      .eq('id', user.id)
      .single()
    if (profileError || !profile) return NextResponse.json({ error: 'Profile not found' }, { status: 404 })

    const { error: redemptionError } = await db
      .from('promo_redemptions')
      .insert({ user_id: user.id, code })

    if (redemptionError) {
      if (redemptionError.code === '23505') {
        return NextResponse.json({ error: 'Вы уже использовали этот промокод' }, { status: 400 })
      }
      throw redemptionError
    }

    let updateError: any = null
    if (promo.type === 'articles') {
      const currentUsed = (profile as any).articles_used_this_month ?? 0
      const bonus = promo.value as number
      const newUsed = Math.max(0, currentUsed - bonus)
      const result = await db.from('profiles').update({ articles_used_this_month: newUsed }).eq('id', user.id)
      updateError = result.error
    } else {
      const expires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      const result = await db.from('profiles').update({
        plan: promo.value,
        plan_expires_at: expires,
      }).eq('id', user.id)
      updateError = result.error
    }

    if (updateError) {
      await db.from('promo_redemptions').delete().eq('user_id', user.id).eq('code', code)
      throw updateError
    }

    return NextResponse.json({ success: true, message: promo.msg })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
