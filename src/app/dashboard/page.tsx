import { redirect } from 'next/navigation'
import { createServerSupabaseClient } from '@/lib/supabase'
import { getCurrentArticleUsage } from '@/lib/article-quota'
import type { Profile } from '@/types/database'
import DashboardClient from './DashboardClient'

export default async function DashboardPage() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth')

  const [{ data: profile }, { data: articles }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('articles').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
  ])

  const currentProfile = profile as Profile | null
  const initialUsedCount = currentProfile
    ? getCurrentArticleUsage(
        currentProfile.articles_used_this_month,
        currentProfile.articles_reset_at,
      )
    : 0

  return <DashboardClient profile={currentProfile} initialArticles={articles ?? []} initialUsedCount={initialUsedCount} />
}
