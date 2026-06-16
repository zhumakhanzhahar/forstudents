// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'

export async function DELETE(req: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Delete user's articles
    await supabase.from('articles').delete().eq('user_id', user.id)

    // Delete user's profile
    await supabase.from('profiles').delete().eq('id', user.id)

    // Note: actual auth user deletion requires service_role key
    // The user will be signed out by the client after this call

    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
