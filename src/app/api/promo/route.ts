// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'

type PromoEntry = { type: 'articles' | 'plan'; value: number | string; msg: string }

const PROMO_CODES: Record<string, PromoEntry> = {
  'STUDENT2026': { type: 'articles', value: 10, msg: 'Добавлено 10 бонусных статей!' },
  'NEWUSER': { type: 'articles', value: 5, msg: 'Добавлено 5 бонусных статей!' },
  'KAZCOURSE': { type: 'articles', value: 15, msg: 'Добавлено 15 статей для казахстанских студентов!' },
  'PROMO50': { type: 'articles', value: 20, msg: 'Добавлено 20 бонусных статей!' },
  'REVIEW2026': { type: 'articles', value: 5, msg: 'Спасибо за отзыв! Добавлено 5 бонусных статей.' },
  'CORP2026': { type: 'plan', value: 'pro', msg: 'Корпоративный тариф активирован!' },
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { code } = await req.json()
    const promo = PROMO_CODES[code?.toUpperCase?.()]

    if (!promo) return NextResponse.json({ error: 'Промокод недействителен или истёк' }, { status: 400 })

    const { data: profile } = await supabase
      .from('profiles')
      .select('articles_used_this_month, plan')
      .eq('id', user.id)
      .single()

    if (promo.type === 'articles') {
      const currentUsed = (profile as any)?.articles_used_this_month ?? 0
      const bonus = promo.value as number
      const newUsed = Math.max(0, currentUsed - bonus)
      await supabase.from('profiles').update({ articles_used_this_month: newUsed }).eq('id', user.id)
    } else if (promo.type === 'plan') {
      const expires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      await supabase.from('profiles').update({ plan: promo.value, plan_expires_at: expires }).eq('id', user.id)
    }

    return NextResponse.json({ success: true, message: promo.msg })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
