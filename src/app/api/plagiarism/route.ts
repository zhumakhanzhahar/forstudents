// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'

const TEXTRU_KEY = process.env.TEXTRU_API_KEY

async function submitText(text: string): Promise<string | null> {
  const body = new URLSearchParams({ text, userkey: TEXTRU_KEY! })
  const res = await fetch('https://api.text.ru/post', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  })
  const data = await res.json()
  return data.text_uid ?? null
}

async function pollResult(uid: string): Promise<number | null> {
  const body = new URLSearchParams({ uid, userkey: TEXTRU_KEY! })
  const res = await fetch('https://api.text.ru/post', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  })
  const data = await res.json()
  if (data.text_unique !== undefined) return parseFloat(data.text_unique)
  return null
}

// Submit text and poll up to 60s
export async function POST(req: NextRequest) {
  if (!TEXTRU_KEY) {
    return NextResponse.json({ error: 'TEXTRU_API_KEY not configured' }, { status: 503 })
  }

  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { text } = await req.json()
  if (!text?.trim()) return NextResponse.json({ error: 'No text' }, { status: 400 })

  const uid = await submitText(text.slice(0, 10000))
  if (!uid) return NextResponse.json({ error: 'Failed to submit' }, { status: 502 })

  // Poll up to 60 seconds
  for (let i = 0; i < 20; i++) {
    await new Promise(r => setTimeout(r, 3000))
    const score = await pollResult(uid)
    if (score !== null) {
      return NextResponse.json({ unique: Math.round(score) })
    }
  }

  return NextResponse.json({ error: 'Timeout — попробуйте позже' }, { status: 504 })
}
