import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const revalidate = 3600

function supabaseAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )
}

export async function GET() {
  try {
    const db = supabaseAdmin()
    const { count, error } = await db
      .from('articles')
      .select('*', { count: 'exact', head: true })
      .eq('is_public', true)
    if (error) throw error
    return NextResponse.json({ articles: count ?? 0 })
  } catch (error) {
    console.error('[api/stats] Failed to load public article count', error)
    return NextResponse.json({ error: 'STATS_UNAVAILABLE' }, { status: 503 })
  }
}
