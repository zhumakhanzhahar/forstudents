import { notFound, redirect } from 'next/navigation'
import { createServerSupabaseClient } from '@/lib/supabase'
import type { Article } from '@/types/database'
import ArticleView from './ArticleView'

export default async function ArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createServerSupabaseClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth')

  const [{ data: article }, { data: profile }] = await Promise.all([
    supabase.from('articles').select('*').eq('id', id).eq('user_id', user.id).single(),
    supabase.from('profiles').select('plan, plan_expires_at').eq('id', user.id).single(),
  ])

  if (!article) notFound()

  const p = profile as { plan: string; plan_expires_at: string | null } | null
  const isPlanExpired = !!(p?.plan_expires_at && new Date(p.plan_expires_at) < new Date())
  const userPlan = isPlanExpired ? 'free' : (p?.plan || 'free')

  return <ArticleView article={article as Article} userPlan={userPlan} />
}
