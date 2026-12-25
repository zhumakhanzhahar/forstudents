// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { ANTHROPIC_MODEL } from '@/lib/anthropic'
import { createServerSupabaseClient } from '@/lib/supabase'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

function getLangInstruction(lang: string): string {
  switch (lang) {
    case 'en': return 'Respond in English.'
    case 'kz': return 'Отвечай на казахском языке.'
    case 'es': return 'Responde en español.'
    case 'pt': return 'Responda em português.'
    case 'ar': return 'أجب باللغة العربية.'
    case 'fr': return 'Réponds en français.'
    case 'de': return 'Antworte auf Deutsch.'
    case 'ru':
    default:
      return 'Отвечай на русском языке.'
  }
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const {
      action,
      articleId,
      sectionIndex,
      content,
      heading,
      topic,
      lang = 'ru',
      message,
      chatHistory = [],
    } = body

    // Premium AI tools require student or pro plan
    const PREMIUM_ACTIONS = new Set(['expand', 'shorten', 'academic', 'simpler', 'abstract', 'bibliography', 'antiplag', 'keywords', 'glossary', 'presentation', 'qa', 'improve', 'addstats', 'humanize', 'plan'])
    if (PREMIUM_ACTIONS.has(action)) {
      const { data: profile } = await supabase.from('profiles').select('plan, plan_expires_at').eq('id', user.id).single()
      const isPlanExpired = profile?.plan_expires_at && new Date(profile.plan_expires_at) < new Date()
      const effectivePlan = isPlanExpired ? 'free' : (profile?.plan || 'free')
      if (effectivePlan !== 'student' && effectivePlan !== 'pro') {
        return NextResponse.json({ error: 'AI tools require Student or Pro plan' }, { status: 403 })
      }
    }

    const langInstruction = getLangInstruction(lang)

    // Helper: update a specific section in DB
    async function updateSection(result: string) {
      if (articleId != null && sectionIndex != null) {
        const { data: article } = await supabase
          .from('articles')
          .select('content')
          .eq('id', articleId)
          .eq('user_id', user.id)
          .single()

        if (article) {
          const newContent = [...(article.content as any[])]
          newContent[sectionIndex] = {
            heading: heading || newContent[sectionIndex].heading,
            content: result,
          }
          await supabase
            .from('articles')
            .update({ content: newContent })
            .eq('id', articleId)
            .eq('user_id', user.id)
        }
      }
    }

    // ─── expand ───────────────────────────────────────────────────────────────
    if (action === 'expand') {
      const systemPrompt = `Ты — академический редактор. ${langInstruction} Перепиши предоставленный раздел статьи, сделав его примерно в 2 раза длиннее (500–600 слов). Добавь больше деталей, примеров, пояснений и аргументов. Сохрани академический стиль. Верни только текст раздела без заголовка и без markdown-разметки.`

      const response = await anthropic.messages.create({
        model: ANTHROPIC_MODEL,
        max_tokens: 1500,
        system: systemPrompt,
        messages: [
          { role: 'user', content: `Раздел: ${heading || ''}\n\n${content}` },
        ],
      })

      const result = response.content[0].text.trim()
      await updateSection(result)
      return NextResponse.json({ content: result })
    }

    // ─── shorten ──────────────────────────────────────────────────────────────
    if (action === 'shorten') {
      const systemPrompt = `Ты — академический редактор. ${langInstruction} Перепиши предоставленный раздел статьи, сократив его примерно вдвое (150–200 слов). Сохрани главные мысли и академический стиль. Верни только текст раздела без заголовка и без markdown-разметки.`

      const response = await anthropic.messages.create({
        model: ANTHROPIC_MODEL,
        max_tokens: 600,
        system: systemPrompt,
        messages: [
          { role: 'user', content: `Раздел: ${heading || ''}\n\n${content}` },
        ],
      })

      const result = response.content[0].text.trim()
      await updateSection(result)
      return NextResponse.json({ content: result })
    }

    // ─── academic ─────────────────────────────────────────────────────────────
    if (action === 'academic') {
      const systemPrompt = `Ты — академический редактор. ${langInstruction} Перепиши предоставленный раздел в более формальном академическом стиле: используй научную терминологию, сложные синтаксические конструкции, безличные обороты. Сохрани объём и смысл. Верни только текст раздела без заголовка и без markdown-разметки.`

      const response = await anthropic.messages.create({
        model: ANTHROPIC_MODEL,
        max_tokens: 1200,
        system: systemPrompt,
        messages: [
          { role: 'user', content: `Раздел: ${heading || ''}\n\n${content}` },
        ],
      })

      const result = response.content[0].text.trim()
      await updateSection(result)
      return NextResponse.json({ content: result })
    }

    // ─── simpler ──────────────────────────────────────────────────────────────
    if (action === 'simpler') {
      const systemPrompt = `Ты — редактор. ${langInstruction} Перепиши предоставленный раздел более простым и доступным языком: короткие предложения, понятные слова, без лишнего жаргона. Сохрани смысл и объём. Верни только текст раздела без заголовка и без markdown-разметки.`

      const response = await anthropic.messages.create({
        model: ANTHROPIC_MODEL,
        max_tokens: 1200,
        system: systemPrompt,
        messages: [
          { role: 'user', content: `Раздел: ${heading || ''}\n\n${content}` },
        ],
      })

      const result = response.content[0].text.trim()
      await updateSection(result)
      return NextResponse.json({ content: result })
    }

    // ─── abstract ─────────────────────────────────────────────────────────────
    if (action === 'abstract') {
      const systemPrompt = `Ты — академический редактор. ${langInstruction} Напиши аннотацию (abstract) объёмом около 150 слов для научной статьи на указанную тему. Аннотация должна кратко описывать цель, методы, результаты и выводы. Верни только текст аннотации без заголовка.`

      const response = await anthropic.messages.create({
        model: ANTHROPIC_MODEL,
        max_tokens: 400,
        system: systemPrompt,
        messages: [
          { role: 'user', content: `Тема статьи: ${topic || ''}\n\nСодержание:\n${content || ''}` },
        ],
      })

      const abstractText = response.content[0].text.trim()

      if (articleId) {
        await supabase
          .from('articles')
          .update({ abstract: abstractText })
          .eq('id', articleId)
          .eq('user_id', user.id)
      }

      return NextResponse.json({ abstract: abstractText })
    }

    // ─── bibliography ─────────────────────────────────────────────────────────
    if (action === 'bibliography') {
      const systemPrompt = `Ты — академический библиограф. ${langInstruction} Сгенерируй 8 библиографических ссылок для научной статьи на указанную тему. Используй реалистичные источники в формате APA (автор, год, название, издание). Верни каждую ссылку с новой строки, без нумерации и без markdown.`

      const response = await anthropic.messages.create({
        model: ANTHROPIC_MODEL,
        max_tokens: 1000,
        system: systemPrompt,
        messages: [
          { role: 'user', content: `Тема статьи: ${topic || content || ''}` },
        ],
      })

      const rawRefs = response.content[0].text.trim()
      const refs = rawRefs
        .split('\n')
        .map((r: string) => r.trim())
        .filter((r: string) => r.length > 0)

      if (articleId) {
        await supabase
          .from('articles')
          .update({ refs })
          .eq('id', articleId)
          .eq('user_id', user.id)
      }

      return NextResponse.json({ refs })
    }

    // ─── antiplag ─────────────────────────────────────────────────────────────
    if (action === 'antiplag') {
      const systemPrompt = `Ты — редактор-антиплагиат. ${langInstruction} Перефразируй предоставленный текст: измени формулировки, структуру предложений и порядок слов, сохраняя смысл. Цель — сделать текст более оригинальным. Верни только перефразированный текст в виде обычного текста без markdown-разметки.`

      const response = await anthropic.messages.create({
        model: ANTHROPIC_MODEL,
        max_tokens: 4000,
        system: systemPrompt,
        messages: [
          { role: 'user', content: content },
        ],
      })

      const result = response.content[0].text.trim()
      return NextResponse.json({ content: result })
    }

    // ─── detect ───────────────────────────────────────────────────────────────
    if (action === 'detect') {
      const systemPrompt = `Ты — детектор AI-текста. Проанализируй предоставленный текст и оцени вероятность того, что он написан искусственным интеллектом. Учитывай: повторяющиеся шаблоны, чрезмерно ровный стиль, отсутствие личного голоса, типичные AI-конструкции. Верни ТОЛЬКО одно целое число от 40 до 90 — процент вероятности AI-генерации. Никаких пояснений, только число.`

      const response = await anthropic.messages.create({
        model: ANTHROPIC_MODEL,
        max_tokens: 10,
        system: systemPrompt,
        messages: [
          { role: 'user', content: content },
        ],
      })

      const raw = response.content[0].text.trim()
      const parsed = parseInt(raw.replace(/\D/g, ''), 10)
      const score = isNaN(parsed) ? 72 : Math.min(90, Math.max(40, parsed))
      return NextResponse.json({ score })
    }

    // ─── quality ──────────────────────────────────────────────────────────────
    if (action === 'quality') {
      const systemPrompt = `Ты — академический эксперт. ${langInstruction} Оцени качество научной статьи по шкале от 1 до 10, учитывая структуру, аргументацию и оформление. Верни ответ строго в формате JSON: {"score": <число от 1 до 10>, "feedback": "<2-3 предложения с конкретными замечаниями>"}. Только JSON, без дополнительного текста.`

      const response = await anthropic.messages.create({
        model: ANTHROPIC_MODEL,
        max_tokens: 300,
        system: systemPrompt,
        messages: [
          { role: 'user', content: `Тема: ${topic || ''}\n\nСодержание статьи:\n${content}` },
        ],
      })

      let score = 7
      let feedback = ''

      try {
        const jsonText = response.content[0].text.trim()
        const parsed = JSON.parse(jsonText)
        score = Math.min(10, Math.max(1, Number(parsed.score) || 7))
        feedback = parsed.feedback || ''
      } catch {
        const text = response.content[0].text
        const scoreMatch = text.match(/"score"\s*:\s*(\d+)/)
        const feedbackMatch = text.match(/"feedback"\s*:\s*"([^"]+)"/)
        if (scoreMatch) score = Math.min(10, Math.max(1, parseInt(scoreMatch[1], 10)))
        if (feedbackMatch) feedback = feedbackMatch[1]
      }

      return NextResponse.json({ score, feedback })
    }

    // ─── chat ─────────────────────────────────────────────────────────────────
    if (action === 'chat') {
      const systemPrompt = `Ты — умный научный ассистент. ${langInstruction} Отвечай на вопросы пользователя по теме его статьи. Будь полезным, точным и лаконичным.`

      const messages = [
        ...(chatHistory.map((turn: { role: string; content: string }) => ({
          role: turn.role as 'user' | 'assistant',
          content: turn.content,
        }))),
        {
          role: 'user' as const,
          content: `Тема статьи: ${topic || 'не указана'}\n\nВопрос: ${message}`,
        },
      ]

      const response = await anthropic.messages.create({
        model: ANTHROPIC_MODEL,
        max_tokens: 800,
        system: systemPrompt,
        messages,
      })

      const answer = response.content[0].text.trim()
      return NextResponse.json({ answer })
    }

    // ─── summary ─────────────────────────────────────────────────────────────
    if (action === 'summary') {
      const systemPrompt = `Ты — академический редактор. ${langInstruction} Напиши краткое содержание статьи в 3-5 предложениях. Охвати основные идеи, методы и выводы. Верни только текст без заголовка и без markdown.`
      const response = await anthropic.messages.create({
        model: ANTHROPIC_MODEL, max_tokens: 300, system: systemPrompt,
        messages: [{ role: 'user', content: `Тема: ${topic || ''}\n\nСодержание:\n${content}` }],
      })
      return NextResponse.json({ summary: response.content[0].text.trim() })
    }

    // ─── keywords ────────────────────────────────────────────────────────────
    if (action === 'keywords') {
      const systemPrompt = `Ты — академический редактор. ${langInstruction} Выдели 5-8 ключевых слов или словосочетаний из текста. Верни их через запятую без нумерации и пояснений.`
      const response = await anthropic.messages.create({
        model: ANTHROPIC_MODEL, max_tokens: 120, system: systemPrompt,
        messages: [{ role: 'user', content: `Тема: ${topic || ''}\n\n${content}` }],
      })
      const raw = response.content[0].text.trim()
      const keywords = raw.split(',').map((k: string) => k.trim()).filter((k: string) => k.length > 0)
      if (articleId) {
        await supabase.from('articles').update({ keywords }).eq('id', articleId).eq('user_id', user.id)
      }
      return NextResponse.json({ keywords })
    }

    // ─── glossary ────────────────────────────────────────────────────────────
    if (action === 'glossary') {
      const systemPrompt = `Ты — академический эксперт. ${langInstruction} Найди 5-7 ключевых терминов из текста и объясни каждый в 1-2 предложениях. Формат строго: "Термин: объяснение" на каждой строке. Только текст, без markdown.`
      const response = await anthropic.messages.create({
        model: ANTHROPIC_MODEL, max_tokens: 700, system: systemPrompt,
        messages: [{ role: 'user', content: content }],
      })
      return NextResponse.json({ glossary: response.content[0].text.trim() })
    }

    // ─── presentation ────────────────────────────────────────────────────────
    if (action === 'presentation') {
      const systemPrompt = `Ты — эксперт по презентациям. ${langInstruction} Создай план презентации по статье на 8-10 слайдов. Для каждого: заголовок и 3 тезиса. Формат строго: "Слайд N: Заголовок\\n- Тезис 1\\n- Тезис 2\\n- Тезис 3". Без markdown.`
      const response = await anthropic.messages.create({
        model: ANTHROPIC_MODEL, max_tokens: 1200, system: systemPrompt,
        messages: [{ role: 'user', content: `Тема: ${topic || ''}\n\nСодержание:\n${content}` }],
      })
      return NextResponse.json({ presentation: response.content[0].text.trim() })
    }

    // ─── qa ──────────────────────────────────────────────────────────────────
    if (action === 'qa') {
      const systemPrompt = `Ты — преподаватель. ${langInstruction} Сгенерируй 5 вопросов по теме с подробными ответами для подготовки к защите. Формат: "В: вопрос\\nО: ответ\\n". Без markdown.`
      const response = await anthropic.messages.create({
        model: ANTHROPIC_MODEL, max_tokens: 1500, system: systemPrompt,
        messages: [{ role: 'user', content: `Тема: ${topic || ''}\n\nСодержание:\n${content}` }],
      })
      return NextResponse.json({ qa: response.content[0].text.trim() })
    }

    // ─── improve ─────────────────────────────────────────────────────────────
    if (action === 'improve') {
      const systemPrompt = `Ты — академический редактор. ${langInstruction} Улучши предоставленный черновик: исправь стиль, грамматику, сделай текст более академичным и структурированным. Сохрани содержание и объём. Верни только улучшенный текст без заголовка и без markdown.`
      const response = await anthropic.messages.create({
        model: ANTHROPIC_MODEL, max_tokens: 2000, system: systemPrompt,
        messages: [{ role: 'user', content: content }],
      })
      const result = response.content[0].text.trim()
      await updateSection(result)
      return NextResponse.json({ content: result })
    }

    // ─── addstats ────────────────────────────────────────────────────────────
    if (action === 'addstats') {
      const systemPrompt = `Ты — академический исследователь. ${langInstruction} Дополни текст раздела 2-3 статистическими данными, цифрами и фактами по теме с реалистичными источниками. Верни расширенный текст без заголовка и без markdown.`
      const response = await anthropic.messages.create({
        model: ANTHROPIC_MODEL, max_tokens: 1500, system: systemPrompt,
        messages: [{ role: 'user', content: `Раздел: ${heading || ''}\n\n${content}` }],
      })
      const result = response.content[0].text.trim()
      await updateSection(result)
      return NextResponse.json({ content: result })
    }

    // ─── humanize ────────────────────────────────────────────────────────────
    if (action === 'humanize') {
      const systemPrompt = `Ты — редактор, задача которого сделать текст неотличимым от написанного человеком. ${langInstruction}

Перепиши текст строго по правилам:
- Чередуй длину предложений: короткие (5–9 слов) и длинные (18–28 слов) — примерно 50/50
- Вставь 1–2 риторических вопроса или личных наблюдения в тексте
- Используй живые переходы: "примечательно, что", "вместе с тем", "нельзя не заметить", "стоит подчеркнуть"
- ЗАПРЕЩЕНЫ шаблоны AI: "следует отметить", "таким образом", "в заключение следует", "необходимо подчеркнуть", "важно отметить"
- Иногда начинай абзац с конкретного примера или факта, а не с тезиса
- Допускай лёгкую неформальность в 1–2 предложениях (разговорный оборот, но академичный контекст)
- Сохрани смысл, академический уровень и примерный объём текста

Верни только переписанный текст без заголовка и без markdown.`

      const response = await anthropic.messages.create({
        model: ANTHROPIC_MODEL,
        max_tokens: 1500,
        system: systemPrompt,
        messages: [{ role: 'user', content: `Раздел: ${heading || ''}\n\n${content}` }],
      })

      const result = response.content[0].text.trim()
      await updateSection(result)
      return NextResponse.json({ content: result })
    }

    // ─── plan ────────────────────────────────────────────────────────────────
    if (action === 'plan') {
      const systemPrompt = `Ты — научный руководитель. ${langInstruction} Создай подробный план доклада/защиты: введение (1-2 мин), 3-4 основные части (по 2-3 мин), заключение (1-2 мин), ответы на вопросы. Укажи ключевые тезисы для каждой части. Без markdown.`
      const response = await anthropic.messages.create({
        model: ANTHROPIC_MODEL, max_tokens: 1000, system: systemPrompt,
        messages: [{ role: 'user', content: `Тема: ${topic || ''}\n\nСодержание:\n${content}` }],
      })
      return NextResponse.json({ plan: response.content[0].text.trim() })
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  } catch (error: unknown) {
    console.error('[api/ai-tools] Request failed', error)
    const isProviderError = error instanceof Anthropic.APIError
    return NextResponse.json(
      { error: isProviderError ? 'AI_SERVICE_ERROR' : 'AI_TOOL_FAILED' },
      { status: isProviderError ? 502 : 500 },
    )
  }
}
