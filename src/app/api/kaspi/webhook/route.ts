import { NextResponse } from 'next/server'

export async function POST() {
  return NextResponse.json(
    { error: 'Kaspi payment verification is not configured; no subscription was activated.' },
    { status: 503 },
  )
}
