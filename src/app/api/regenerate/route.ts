// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { ANTHROPIC_MODEL } from '@/lib/anthropic'
import { createServerSupabaseClient } from '@/lib/supabase'
import type { ArticleType } from '@/types/database'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

type Lang = 'ru' | 'kz' | 'en' | 'es' | 'pt' | 'ar'

const ORDINALS: Record<number, Record<Lang, string>> = {
  0: { ru: 'первого', kz: 'бірінші', en: 'first' },
  1: { ru: 'второго', kz: 'екінші', en: 'second' },
  2: { ru: 'третьего', kz: 'үшінші', en: 'third' },
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { articleId, sectionIndex, topic, type, lang = 'ru' }: {
      articleId: string
      sectionIndex: number
      topic: string
      type: ArticleType
      lang: Lang
    } = await request.json()

    const ord = ORDINALS[sectionIndex]?.[lang] ?? String(sectionIndex + 1)

    const systemPrompt = lang === 'en'
      ? `You are an academic writer. Rewrite only the ${ord} section of the article with fresh content. Respond in this exact format:
HEADING: Section title
CONTENT: Section text (~350 words, 3 paragraphs)
No extra text. Plain text only, no markdown.`
      : lang === 'kz'
      ? `Сен — академиялық автор. Мақаланың тек ${ord} бөлімін жаңа мазмұнмен қайта жаз. Дәл осы форматта жауап бер:
HEADING: Бөлім атауы
CONTENT: Бөлім мәтіні (~350 сөз, 3 абзац)
Артық мәтін жоқ. Тек қарапайым мәтін, markdown жоқ.`
      : `Ты — академический автор. Перепиши только ${ord} раздел статьи с новым содержанием. Ответь строго в этом формате:
HEADING: Название раздела
CONTENT: Текст раздела (~350 слов, 3 абзаца)
Никаких лишних слов. Чистый текст, без markdown.`

    const userMsg = lang === 'en'
      ? `Article topic: ${topic}`
      : lang === 'kz'
      ? `Мақала тақырыбы: ${topic}`
      : `Тема статьи: ${topic}`

    const message = await anthropic.messages.create({
      model: ANTHROPIC_MODEL,
      max_tokens: 2000,
      system: systemPrompt,
      messages: [{ role: 'user', content: userMsg }],
    })

    const raw = message.content.find(b => b.type === 'text')?.text ?? ''
    const headingMatch = raw.match(/HEADING:\s*([\s\S]*?)(?=\nCONTENT:|$)/)
    const contentMatch = raw.match(/CONTENT:\s*([\s\S]*)$/)
    const heading = headingMatch?.[1]?.trim() ?? ''
    const content = contentMatch?.[1]?.trim() ?? ''

    if (!heading || !content) {
      return NextResponse.json({ error: 'Failed to parse response' }, { status: 500 })
    }

    const { data: article } = await supabase
      .from('articles')
      .select('content')
      .eq('id', articleId)
      .eq('user_id', user.id)
      .single()

    if (!article) return NextResponse.json({ error: 'Article not found' }, { status: 404 })

    const newContent = [...(article.content as any[])]
    newContent[sectionIndex] = { heading, content }

    await supabase
      .from('articles')
      .update({ content: newContent })
      .eq('id', articleId)
      .eq('user_id', user.id)

    return NextResponse.json({ heading, content })
  } catch (error: unknown) {
    console.error('[api/regenerate] Request failed', error)
    const isProviderError = error instanceof Anthropic.APIError
    return NextResponse.json(
      { error: isProviderError ? 'AI_SERVICE_ERROR' : 'REGENERATION_FAILED' },
      { status: isProviderError ? 502 : 500 },
    )
  }
}
