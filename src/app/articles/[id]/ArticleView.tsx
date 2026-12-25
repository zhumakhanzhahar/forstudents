'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import Link from 'next/link'
import type { Article } from '@/types/database'
import { ARTICLE_TYPE_LABELS } from '@/types/database'
import { useLang } from '@/lib/LanguageContext'
import LanguageSwitcher from '@/components/LanguageSwitcher'

export function clean(text: string): string {
  return text
    .replace(/\n[A-Z][A-Z_0-9]*:[\s\S]*/g, '')  // truncate at any label spillover (e.g. CONTENT_1: ...)
    .replace(/^[A-Z][A-Z_0-9]*:\s*/g, '')         // remove leading label if text starts with one
    .replace(/\*\*([\s\S]+?)\*\*/g, '$1')
    .replace(/\*([\s\S]+?)\*/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^[-•]\s+/gm, '')
    .trim()
}

function renderMd(text: string): string {
  return text
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/\*\*([\s\S]+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([\s\S]+?)\*/g, '<em>$1</em>')
    .replace(/__([^_\n]+)__/g, '<u>$1</u>')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^[-•]\s+/gm, '')
}

interface ExportOpts { font: string; size: number; spacing: number }

const DOCX_LABELS: Record<string, { abstract: string; conclusion: string; refs: string }> = {
  ru: { abstract: 'Аннотация', conclusion: 'Заключение', refs: 'Список литературы' },
  kz: { abstract: 'Аңдатпа', conclusion: 'Қорытынды', refs: 'Пайдаланылған әдебиеттер' },
  en: { abstract: 'Abstract', conclusion: 'Conclusion', refs: 'References' },
  es: { abstract: 'Resumen', conclusion: 'Conclusión', refs: 'Referencias' },
  pt: { abstract: 'Resumo', conclusion: 'Conclusão', refs: 'Referências' },
  ar: { abstract: 'ملخص', conclusion: 'خاتمة', refs: 'المراجع' },
  fr: { abstract: 'Résumé', conclusion: 'Conclusion', refs: 'Bibliographie' },
  de: { abstract: 'Zusammenfassung', conclusion: 'Schlussfolgerung', refs: 'Literaturverzeichnis' },
}

const SHARE_TEXTS: Record<string, { check: string; created: string }> = {
  ru: { check: 'Посмотри мою статью', created: 'создано на ForStudents' },
  kz: { check: 'Мақалама қара', created: 'ForStudents-та жасалды' },
  en: { check: 'Check out my article', created: 'created on ForStudents' },
  es: { check: 'Mira mi artículo', created: 'creado en ForStudents' },
  pt: { check: 'Confira meu artigo', created: 'criado no ForStudents' },
  ar: { check: 'اطلع على مقالتي', created: 'تم إنشاؤه على ForStudents' },
  fr: { check: 'Regarde mon article', created: 'créé sur ForStudents' },
  de: { check: 'Schau dir meinen Artikel an', created: 'erstellt auf ForStudents' },
}

function downloadLatex(article: Article, lang = 'ru') {
  const lines = [
    '\\documentclass[12pt,a4paper]{article}',
    '\\usepackage[utf8]{inputenc}',
    '\\usepackage[T2A]{fontenc}',
    '\\usepackage[russian,english]{babel}',
    '\\usepackage{geometry}',
    '\\geometry{left=3cm,right=2cm,top=2cm,bottom=2cm}',
    '\\usepackage{setspace}',
    '\\onehalfspacing',
    '',
    `\\title{\\textbf{${article.title.replace(/[&%$#_{}~^\\]/g, (c) => '\\' + c)}}}`,
    '\\author{}',
    '\\date{\\today}',
    '',
    '\\begin{document}',
    '\\maketitle',
    '',
  ]
  if (article.abstract) {
    lines.push('\\begin{abstract}', clean(article.abstract).replace(/[&%$#_{}~^\\]/g, (c) => '\\' + c), '\\end{abstract}', '')
  }
  if (Array.isArray(article.content)) {
    article.content.forEach(s => {
      lines.push(`\\section{${clean(s.heading).replace(/[&%$#_{}~^\\]/g, (c) => '\\' + c)}}`)
      clean(s.content).split('\n\n').forEach(p => { if (p.trim()) lines.push(p.replace(/[&%$#_{}~^\\]/g, (c) => '\\' + c), '') })
    })
  }
  if (article.conclusion) {
    lines.push(`\\section{${DOCX_LABELS[lang]?.conclusion ?? 'Заключение'}}`)
    clean(article.conclusion).split('\n\n').forEach(p => { if (p.trim()) lines.push(p.replace(/[&%$#_{}~^\\]/g, (c) => '\\' + c), '') })
  }
  if (article.refs?.length) {
    lines.push('\\begin{thebibliography}{99}')
    article.refs.forEach((ref, i) => lines.push(`\\bibitem{ref${i + 1}} ${ref.replace(/[&%$#_{}~^\\]/g, (c) => '\\' + c)}`))
    lines.push('\\end{thebibliography}')
  }
  lines.push('\\end{document}')
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a'); a.href = url
  a.download = `${(article.title || 'article').replace(/[^\w\s-]/g, '').trim()}.tex`
  a.click(); URL.revokeObjectURL(url)
}


async function downloadDocx(article: Article, opts: ExportOpts, locale = 'ru') {
  const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Footer, PageNumber } = await import('docx')
  const labels = DOCX_LABELS[locale] ?? DOCX_LABELS.ru
  const fontSize = opts.size * 2
  const spacingAfter = Math.round(opts.spacing * 160)
  const children: any[] = []
  children.push(new Paragraph({
    children: [new TextRun({ text: article.title, bold: true, size: fontSize + 8, font: opts.font })],
    alignment: AlignmentType.CENTER, spacing: { after: 400 },
  }))
  if (article.abstract) {
    children.push(new Paragraph({ text: labels.abstract, heading: HeadingLevel.HEADING_2, spacing: { before: 300, after: 100 } }))
    clean(article.abstract).split('\n\n').forEach(p => {
      if (p.trim()) children.push(new Paragraph({ children: [new TextRun({ text: p, italics: true, size: fontSize, font: opts.font })], spacing: { after: spacingAfter } }))
    })
  }
  if (Array.isArray(article.content)) {
    article.content.forEach(section => {
      children.push(new Paragraph({ text: clean(section.heading), heading: HeadingLevel.HEADING_2, spacing: { before: 400, after: 120 } }))
      clean(section.content).split('\n\n').forEach(p => {
        if (p.trim()) children.push(new Paragraph({ children: [new TextRun({ text: p, size: fontSize, font: opts.font })], spacing: { after: spacingAfter } }))
      })
    })
  }
  if (article.conclusion) {
    children.push(new Paragraph({ text: labels.conclusion, heading: HeadingLevel.HEADING_2, spacing: { before: 400, after: 120 } }))
    clean(article.conclusion).split('\n\n').forEach(p => {
      if (p.trim()) children.push(new Paragraph({ children: [new TextRun({ text: p, size: fontSize, font: opts.font })], spacing: { after: spacingAfter } }))
    })
  }
  if (article.refs?.length) {
    children.push(new Paragraph({ text: labels.refs, heading: HeadingLevel.HEADING_2, spacing: { before: 400, after: 120 } }))
    article.refs.forEach((ref, i) => {
      children.push(new Paragraph({ children: [new TextRun({ text: `${i + 1}. ${ref}`, size: fontSize - 2, font: opts.font })], spacing: { after: 100 } }))
    })
  }
  const doc = new Document({
    sections: [{
      properties: { page: { pageNumbers: { start: 1 } } },
      footers: {
        default: new Footer({
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ children: [PageNumber.CURRENT], size: 20 }),
              new TextRun({ text: ' / ', size: 20 }),
              new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 20 }),
            ],
          })],
        }),
      },
      children,
    }],
  })
  const blob = await Packer.toBlob(doc)
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a'); a.href = url
  a.download = `${(article.title || 'article').replace(/[/\\?%*:|"<>]/g, '').trim() || 'article'}.docx`
  a.click(); URL.revokeObjectURL(url)
}

type ChatMsg = { role: 'user' | 'assistant'; content: string }
type FeedbackMap = Record<number, 'like' | 'dislike'>

export default function ArticleView({ article: initialArticle, userPlan = 'free' }: { article: Article; userPlan?: string }) {
  const { t, theme, isDark, toggleDark, locale } = useLang()
  const LOCALE_MAP: Record<string, string> = { kz: 'kk-KZ', ar: 'ar-SA', de: 'de-DE', fr: 'fr-FR', es: 'es-ES', pt: 'pt-BR', en: 'en-US', ru: 'ru-RU' }
  const dateLocale = LOCALE_MAP[locale] ?? 'ru-RU'
  const v = t.articleView
  const isPremium = userPlan === 'student' || userPlan === 'pro'

  const [article, setArticle] = useState(initialArticle)
  const [editingSection, setEditingSection] = useState<number | null>(null)
  const [editHeading, setEditHeading] = useState('')
  const [editContent, setEditContent] = useState('')
  const [saving, setSaving] = useState(false)
  const [regenerating, setRegenerating] = useState<number | null>(null)
  const [copied, setCopied] = useState(false)
  const [isPublic, setIsPublic] = useState(article.is_public)
  const [toggling, setToggling] = useState(false)
  const [linkCopied, setLinkCopied] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [downloadError, setDownloadError] = useState('')
  const [aiError, setAiError] = useState(false)

  // AI tools
  const [aiProcessing, setAiProcessing] = useState<string | null>(null) // e.g. '2-expand'
  const [sectionFeedback, setSectionFeedback] = useState<FeedbackMap>({})
  const [feedbackFlash, setFeedbackFlash] = useState<number | null>(null)
  const [detectorResult, setDetectorResult] = useState<{ score: number } | null>(null)
  const [qualityResult, setQualityResult] = useState<{ score: number; feedback: string } | null>(null)
  const [aiToolLoading, setAiToolLoading] = useState<string | null>(null)

  // Chat
  const [chatOpen, setChatOpen] = useState(false)
  const [chatHistory, setChatHistory] = useState<ChatMsg[]>([])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)

  const [humanizingAll, setHumanizingAll] = useState(false)

  // UI state
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showExportModal, setShowExportModal] = useState(false)
  const [exportFont, setExportFont] = useState('Times New Roman')
  const [exportSize, setExportSize] = useState(14)
  const [exportSpacing, setExportSpacing] = useState(1.5)

  const wordCount = (s: string) => s.trim().split(/\s+/).filter(Boolean).length
  const charCount = (s: string) => s.length

  const totalWordsAll = [
    ...(article.content ?? []).map(s => wordCount(clean(s.content))),
    article.conclusion ? wordCount(clean(article.conclusion)) : 0,
    article.abstract ? wordCount(clean(article.abstract)) : 0,
  ].reduce((a, b) => a + b, 0)
  const a4Pages = Math.ceil(totalWordsAll / 300) || 1

  // Live word count that updates in real-time while editing a section
  const liveWords = editingSection !== null
    ? [
        ...(article.content ?? []).map((s, idx) =>
          idx === editingSection ? wordCount(editContent) : wordCount(clean(s.content))
        ),
        article.conclusion ? wordCount(clean(article.conclusion)) : 0,
        article.abstract ? wordCount(clean(article.abstract)) : 0,
      ].reduce((a, b) => a + b, 0)
    : totalWordsAll
  const livePages = Math.ceil(liveWords / 300) || 1

  // New AI tool result state
  const [aiResultModal, setAiResultModal] = useState<{ title: string; content: string } | null>(null)
  const [improveOpen, setImproveOpen] = useState(false)
  const [improveDraft, setImproveDraft] = useState('')
  const [improveResult, setImproveResult] = useState('')
  const [improveSectionIdx, setImproveSectionIdx] = useState<number | null>(null)
  const [shareOpen, setShareOpen] = useState(false)
  const editTextareaRef = useRef<HTMLTextAreaElement>(null)

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); if (editingSection !== null && !saving) saveEdit() }
      if ((e.ctrlKey || e.metaKey) && e.key === 'd') { e.preventDefault(); handleDownloadDocx() }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'C') { e.preventDefault(); copyAll() }
      if (e.key === 'Escape') {
        if (isFullscreen) setIsFullscreen(false)
        else if (chatOpen) setChatOpen(false)
        else if (showExportModal) setShowExportModal(false)
        else if (editingSection !== null) setEditingSection(null)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [editingSection, isFullscreen, chatOpen, showExportModal, saving])

  // Auto-scroll chat
  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [chatHistory])

  const startEdit = (i: number) => {
    setEditHeading(article.content[i].heading)
    setEditContent(article.content[i].content)
    setEditingSection(i)
  }

  const saveEdit = useCallback(async () => {
    if (editingSection === null) return
    setSaving(true)
    const newContent = article.content.map((s, i) =>
      i === editingSection ? { heading: editHeading, content: editContent } : s
    )
    const res = await fetch(`/api/articles/${article.id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: newContent }),
    })
    if (res.ok) { const data = await res.json(); setArticle(data.article) }
    setEditingSection(null); setSaving(false)
  }, [editingSection, editHeading, editContent, article])

  const regenerateSection = async (i: number) => {
    setAiError(false)
    setRegenerating(i)
    try {
      const res = await fetch('/api/regenerate', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ articleId: article.id, sectionIndex: i, topic: article.topic, type: article.type, lang: (article as any).lang || 'ru' }),
      })
      if (res.ok) {
        const data = await res.json()
        setArticle(prev => ({ ...prev, content: prev.content.map((s, idx) => idx === i ? { heading: data.heading, content: data.content } : s) }))
      } else setAiError(true)
    } catch {
      setAiError(true)
    } finally {
      setRegenerating(null)
    }
  }

  const applyFormat = (fmt: 'bold' | 'italic' | 'underline') => {
    const ta = editTextareaRef.current
    if (!ta) return
    const s = ta.selectionStart
    const e = ta.selectionEnd
    const sel = editContent.slice(s, e)
    if (!sel) return
    const before = editContent.slice(0, s)
    const after = editContent.slice(e)
    const wrappers: Record<string, [string, string]> = { bold: ['**', '**'], italic: ['*', '*'], underline: ['__', '__'] }
    const [pre, post] = wrappers[fmt]
    const newVal = before + pre + sel + post + after
    setEditContent(newVal)
    setTimeout(() => { ta.focus(); ta.setSelectionRange(s + pre.length, s + pre.length + sel.length) }, 0)
  }

  const shareToWhatsApp = () => {
    const url = `${window.location.origin}/p/${article.id}`
    const articleLang = (article as any).lang || 'ru'
    const s = SHARE_TEXTS[articleLang] ?? SHARE_TEXTS.ru
    const text = `${s.check} "${article.title}" — ${s.created}: ${url}`
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank')
  }
  const shareToTelegram = () => {
    const url = `${window.location.origin}/p/${article.id}`
    window.open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(article.title)}`, '_blank')
  }

  const runImprove = async () => {
    if (!improveDraft.trim()) return
    setAiToolLoading('improve')
    setAiError(false)
    try {
      const res = await fetch('/api/ai-tools', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'improve', content: improveDraft, lang: (article as any).lang || 'ru' }),
      })
      if (!res.ok) {
        setAiError(true)
        return
      }
      const data = await res.json()
      setImproveResult(data.content || '')
    } catch {
      setAiError(true)
    } finally {
      setAiToolLoading(null)
    }
  }

  const applyImproveToSection = async () => {
    if (improveSectionIdx === null || !improveResult) return
    const newContent = article.content.map((s, i) =>
      i === improveSectionIdx ? { ...s, content: improveResult } : s
    )
    const res = await fetch(`/api/articles/${article.id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: newContent }),
    })
    if (res.ok) { const data = await res.json(); setArticle(data.article) }
    setImproveOpen(false); setImproveDraft(''); setImproveResult(''); setImproveSectionIdx(null)
  }

  const humanizeAll = async () => {
    if (humanizingAll) return
    setAiError(false)
    setHumanizingAll(true)
    for (let i = 0; i < article.content.length; i++) {
      const key = `${i}-humanize`
      setAiProcessing(key)
      try {
        const res = await fetch('/api/ai-tools', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'humanize', articleId: article.id, sectionIndex: i, content: article.content[i].content, heading: article.content[i].heading, lang: (article as any).lang || 'ru' }),
        })
        if (res.ok) {
          const data = await res.json()
          if (data.content) {
            setArticle(prev => ({ ...prev, content: prev.content.map((s, idx) => idx === i ? { heading: s.heading, content: data.content } : s) }))
          }
        } else setAiError(true)
      } catch {
        setAiError(true)
      }
    }
    setAiProcessing(null)
    setHumanizingAll(false)
  }

  const aiSectionAction = async (i: number, action: 'expand' | 'shorten' | 'academic' | 'simpler' | 'addstats' | 'humanize') => {
    const key = `${i}-${action}`
    setAiError(false)
    setAiProcessing(key)
    try {
      const res = await fetch('/api/ai-tools', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, articleId: article.id, sectionIndex: i, content: article.content[i].content, heading: article.content[i].heading, topic: article.topic, lang: (article as any).lang || 'ru' }),
      })
      if (res.ok) {
        const data = await res.json()
        if (data.content) {
          setArticle(prev => ({ ...prev, content: prev.content.map((s, idx) => idx === i ? { heading: s.heading, content: data.content } : s) }))
        }
      } else setAiError(true)
    } catch {
      setAiError(true)
    } finally {
      setAiProcessing(null)
    }
  }

  const giveFeedback = (i: number, type: 'like' | 'dislike') => {
    setSectionFeedback(prev => ({ ...prev, [i]: type }))
    setFeedbackFlash(i)
    setTimeout(() => setFeedbackFlash(null), 1500)
  }

  const copyAll = async () => {
    const parts = [
      article.title,
      article.abstract ? `\n${v.abstract}\n${clean(article.abstract)}` : '',
      ...(article.content ?? []).flatMap(s => [`\n${clean(s.heading)}`, clean(s.content)]),
      article.conclusion ? `\n${v.conclusion}\n${clean(article.conclusion)}` : '',
      article.refs?.length ? `\n${v.references}\n${article.refs.map((r, i) => `${i + 1}. ${r}`).join('\n')}` : '',
    ].filter(Boolean)
    const text = parts.join('\n')
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'; ta.style.opacity = '0'
      document.body.appendChild(ta); ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    setCopied(true); setTimeout(() => setCopied(false), 2000)
  }

  const togglePublic = async () => {
    setToggling(true)
    const newVal = !isPublic
    const res = await fetch(`/api/articles/${article.id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_public: newVal }),
    })
    if (res.ok) setIsPublic(newVal)
    setToggling(false)
  }

  const copyLink = async () => {
    await navigator.clipboard.writeText(`${window.location.origin}/p/${article.id}`)
    setLinkCopied(true); setTimeout(() => setLinkCopied(false), 2000)
  }

  const handleDownloadDocx = async () => {
    setDownloading(true)
    setDownloadError('')
    try { await downloadDocx(article, { font: exportFont, size: exportSize, spacing: exportSpacing }, locale) }
    catch (e) { console.error(e); setDownloadError(v.downloadDocxError) }
    setDownloading(false)
  }

  const handleDownloadPDF = async () => {
    setDownloading(true)
    setDownloadError('')
    try {
      const { pdf } = await import('@react-pdf/renderer')
      const { default: PdfDocument } = await import('./PdfDocument')
      const blob = await pdf(
        <PdfDocument article={article} size={exportSize} spacing={exportSpacing} />
      ).toBlob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${(article.title || 'article').replace(/[/\\?%*:|"<>]/g, '').trim() || 'article'}.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      console.error(e)
      setDownloadError(v.downloadPdfError)
    }
    setDownloading(false)
  }

  const runAiTool = async (tool: string) => {
    setAiError(false)
    setAiToolLoading(tool)
    try {
      const allText = [
        ...(article.content ?? []).map(s => clean(s.content)),
        article.conclusion ? clean(article.conclusion) : '',
      ].join('\n\n')

      const res = await fetch('/api/ai-tools', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: tool, articleId: article.id, content: allText, topic: article.topic, lang: (article as any).lang || 'ru' }),
      })
      if (!res.ok) {
        setAiError(true)
        return
      }
      if (res.ok) {
        const data = await res.json()
        if (tool === 'abstract' && data.abstract) setArticle(prev => ({ ...prev, abstract: data.abstract }))
        if (tool === 'bibliography' && data.refs) setArticle(prev => ({ ...prev, refs: data.refs }))
        if (tool === 'antiplag' && data.content) setAiResultModal({ title: v.aiResultAntiplag, content: data.content })
        if (tool === 'detect') setDetectorResult({ score: data.score })
        if (tool === 'quality') setQualityResult({ score: data.score, feedback: data.feedback })
        if (tool === 'keywords' && data.keywords) setArticle(prev => ({ ...prev, keywords: data.keywords }))
        if (tool === 'summary' && data.summary) setAiResultModal({ title: v.aiResultSummary, content: data.summary })
        if (tool === 'glossary' && data.glossary) setAiResultModal({ title: v.aiResultGlossary, content: data.glossary })
        if (tool === 'presentation' && data.presentation) setAiResultModal({ title: v.aiResultPresentation, content: data.presentation })
        if (tool === 'qa' && data.qa) setAiResultModal({ title: v.aiResultQA, content: data.qa })
        if (tool === 'plan' && data.plan) setAiResultModal({ title: v.aiResultPlan, content: data.plan })
      }
    } catch {
      setAiError(true)
    } finally {
      setAiToolLoading(null)
    }
  }

  const sendChatMessage = async () => {
    if (!chatInput.trim() || chatLoading) return
    const userMsg: ChatMsg = { role: 'user', content: chatInput }
    setChatHistory(prev => [...prev, userMsg])
    setChatInput('')
    setChatLoading(true)
    setAiError(false)
    try {
      const res = await fetch('/api/ai-tools', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'chat', topic: article.topic, message: chatInput, chatHistory, lang: (article as any).lang || 'ru' }),
      })
      if (!res.ok) {
        setAiError(true)
        return
      }
      const data = await res.json()
      setChatHistory(prev => [...prev, { role: 'assistant', content: data.answer }])
    } catch {
      setAiError(true)
    } finally {
      setChatLoading(false)
    }
  }

  const c = theme
  const btnBase: React.CSSProperties = { padding: '6px 11px', borderRadius: 7, border: `1px solid ${c.border}`, background: c.card, color: c.textMuted, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600, transition: 'background 0.15s' }
  const btnPrimary: React.CSSProperties = { ...btnBase, background: c.primary, color: '#fff', border: 'none' }

  return (
    <main style={{ background: c.bg, minHeight: '100vh', color: c.text, position: isFullscreen ? 'fixed' : 'relative', inset: isFullscreen ? 0 : undefined, overflow: isFullscreen ? 'auto' : undefined, zIndex: isFullscreen ? 100 : undefined }}>
      {/* NAV */}
      <nav style={{ background: c.navBg, borderBottom: `1px solid ${c.border}`, position: 'sticky', top: 0, zIndex: 10 }}>
        <style>{`
          @media (max-width: 600px) {
            .article-nav-latex { display: none !important; }
            .article-nav-fullscreen { display: none !important; }
            .article-nav-options { display: none !important; }
            .article-nav-word { display: none !important; }
            .article-nav-copy { display: none !important; }
            .article-nav-pdf { display: none !important; }
            .article-nav-dark { display: none !important; }
            .article-nav-lang { display: none !important; }
            .article-body { padding: 1.25rem 1rem 6rem !important; }
            .mobile-bar { display: flex !important; }
            .ai-tools-bar { overflow-x: auto !important; flex-wrap: nowrap !important; padding-bottom: 4px !important; -webkit-overflow-scrolling: touch !important; }
            .ai-tools-bar::-webkit-scrollbar { display: none; }
            .section-edit-area textarea { font-size: 16px !important; }
            .section-edit-toolbar { flex-wrap: wrap !important; }
            .improve-body { flex-direction: column !important; }
            .chat-panel { width: auto !important; left: 0 !important; right: 0 !important; bottom: 0 !important; top: auto !important; height: 85vh !important; border-radius: 20px 20px 0 0 !important; border-left: none !important; border-top: 1px solid rgba(0,0,0,0.1) !important; box-shadow: 0 -8px 40px rgba(0,0,0,0.2) !important; }
            .article-section-actions { flex-direction: column !important; align-items: flex-start !important; gap: 6px !important; }
            .edit-heading-row { flex-direction: column !important; gap: 8px !important; }
            .ai-result-modal { padding: 16px !important; }
          }
          @keyframes slide-up { from { transform: translateY(100%); } to { transform: translateY(0); } }
          .chat-panel { animation: slide-up 0.25s ease; }
        `}</style>
        <div style={{ maxWidth: 800, margin: '0 auto', padding: '0 1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 54, gap: 6 }}>
          <Link href="/articles" style={{ fontSize: 13, color: c.textMuted, textDecoration: 'none', whiteSpace: 'nowrap', flexShrink: 0 }}>
            {v.back}
          </Link>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 5, textDecoration: 'none', flexShrink: 0 }}>
            <div style={{ width: 24, height: 24, background: c.primary, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: '#fff', fontWeight: 900, fontSize: 12 }}>F</span>
            </div>
          </Link>
          <div className="no-print" style={{ display: 'flex', gap: 5, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="article-nav-lang"><LanguageSwitcher /></span>
            <span className="mobile-lang"><LanguageSwitcher compact /></span>
            <button onClick={toggleDark} title={isDark ? 'Light mode' : 'Dark mode'} className="article-nav-dark" style={{ ...btnBase, fontSize: 15, padding: '5px 10px' }}>
              {isDark ? '☀️' : '🌙'}
            </button>
            <button onClick={copyAll} className="article-nav-copy" style={btnBase}>{copied ? v.copied : v.copy}</button>
            <button onClick={handleDownloadDocx} disabled={downloading} className="article-nav-word" style={btnBase}>{downloading ? '...' : v.wordDoc}</button>
            <button onClick={() => downloadLatex(article, (article as any).lang || 'ru')} className="article-nav-latex" style={btnBase}>{v.exportLatex}</button>
            <button onClick={() => setShowExportModal(true)} className="article-nav-options" style={btnBase} title={v.exportOptions}>⚙️</button>
            <button onClick={handleDownloadPDF} disabled={downloading} className="article-nav-pdf" style={btnPrimary}>{downloading ? '⏳' : v.pdf}</button>
            <button onClick={() => setIsFullscreen(f => !f)} className="article-nav-fullscreen" style={btnBase} title={isFullscreen ? v.exitFullscreen : v.fullscreen}>
              {isFullscreen ? '⊡' : v.fullscreen}
            </button>
          </div>
        </div>
        {downloadError && (
          <div style={{ background: '#fee2e2', color: '#dc2626', fontSize: 12, padding: '6px 24px', textAlign: 'center' }}>
            {downloadError}
          </div>
        )}
        {aiError && (
          <div role="alert" style={{ background: '#fee2e2', color: '#b91c1c', fontSize: 13, padding: '8px 24px', textAlign: 'center' }}>
            {t.dashboard.generationError}
          </div>
        )}
      </nav>

      <article className="article-body" style={{ maxWidth: 800, margin: '0 auto', padding: '2.5rem 1.5rem 5rem' }}>
        {/* HEADER */}
        <header style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', background: c.badge, color: c.badgeText, padding: '3px 10px', borderRadius: 20 }}>
              {ARTICLE_TYPE_LABELS[article.type]}
            </span>
            <span style={{ fontSize: 12, color: c.textLight }}>{new Date(article.created_at).toLocaleDateString(dateLocale, { day: 'numeric', month: 'long', year: 'numeric' })}</span>
            <span style={{ fontSize: 12, color: editingSection !== null ? c.primary : c.textLight, fontWeight: editingSection !== null ? 700 : 400, transition: 'color 0.2s' }}>
              · {liveWords} {v.words}
              {editingSection !== null && <span style={{ marginLeft: 5, fontSize: 10, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: c.success, background: isDark ? 'rgba(34,197,94,0.15)' : '#dcfce7', padding: '1px 6px', borderRadius: 10 }}>live</span>}
            </span>
            <span style={{ fontSize: 12, color: c.textLight }}>· ~{livePages} {v.a4Pages}</span>
          </div>
          <h1 style={{ fontSize: 'clamp(20px, 3vw, 32px)', fontWeight: 900, lineHeight: 1.25, color: c.text, margin: '0 0 12px', letterSpacing: '-0.5px' }}>
            {article.title}
          </h1>
          {article.keywords?.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
              {article.keywords.map((kw, i) => (
                <span key={i} style={{ fontSize: 12, background: c.toggleBg, color: c.textMuted, padding: '3px 10px', borderRadius: 20, border: `1px solid ${c.border}` }}>{kw}</span>
              ))}
            </div>
          )}

          {/* Public toggle */}
          <div className="no-print" style={{ display: 'flex', alignItems: 'center', gap: 12, background: c.toggleBg, border: `1px solid ${c.border}`, borderRadius: 10, padding: '10px 14px', flexWrap: 'wrap', marginBottom: 16 }}>

            <button onClick={togglePublic} disabled={toggling} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', padding: 0 }}>
              <span style={{ position: 'relative', width: 36, height: 20, borderRadius: 10, background: isPublic ? '#22c55e' : c.border, display: 'inline-block', transition: 'background 0.2s', flexShrink: 0 }}>
                <span style={{ position: 'absolute', top: 3, left: isPublic ? 19 : 3, width: 14, height: 14, borderRadius: '50%', background: '#fff', transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
              </span>
              <span style={{ fontSize: 13, fontWeight: 600, color: isPublic ? c.success : c.textMuted }}>{isPublic ? v.isPublic : v.isPrivate}</span>
            </button>
            {isPublic && (
              <>
                <button onClick={copyLink} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: c.primaryText, fontFamily: 'inherit', fontWeight: 600, padding: 0 }}>
                  {linkCopied ? v.linkCopied : v.copyLink}
                </button>
                <button onClick={() => setShareOpen(o => !o)} style={{ ...btnBase, fontSize: 11, padding: '4px 10px' }}>
                  {v.shareBtn}
                </button>
              </>
            )}
          </div>
          {shareOpen && isPublic && (
            <div className="no-print" style={{ display: 'flex', gap: 8, padding: '10px 14px', background: c.toggleBg, borderRadius: 9, marginBottom: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontSize: 12, color: c.textMuted, fontWeight: 600 }}>{v.shareLabel}</span>
              <button onClick={shareToWhatsApp} style={{ ...btnBase, background: '#25D366', color: '#fff', border: 'none', fontSize: 12 }}>
                WhatsApp
              </button>
              <button onClick={shareToTelegram} style={{ ...btnBase, background: '#0088cc', color: '#fff', border: 'none', fontSize: 12 }}>
                Telegram
              </button>
              <button onClick={() => setShareOpen(false)} style={{ ...btnBase, border: 'none', padding: '4px 8px', marginLeft: 'auto' }}>✕</button>
            </div>
          )}

          {/* AI Tools Bar */}
          <div className="no-print ai-tools-bar" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, padding: '12px 0 4px', borderTop: `1px solid ${c.border}` }}>
            <button onClick={() => runAiTool('detect')} disabled={aiToolLoading !== null}
              style={{ ...btnBase, fontSize: 12, opacity: aiToolLoading === 'detect' ? 0.6 : 1 }}>
              {aiToolLoading === 'detect' ? v.aiProcessing : v.aiDetector}
            </button>
            <button
              onClick={isPremium ? () => { setImproveOpen(true); setImproveSectionIdx(null) } : undefined}
              disabled={!isPremium || aiToolLoading !== null}
              title={isPremium ? undefined : (({ ru: 'Требуется тариф Student или Pro', kz: 'Student немесе Pro тарифі қажет', en: 'Requires Student or Pro plan', es: 'Se requiere plan Student o Pro', pt: 'Requer plano Student ou Pro', ar: 'يتطلب خطة Student أو Pro', fr: 'Nécessite un plan Student ou Pro', de: 'Student- oder Pro-Plan erforderlich' } as Record<string, string>)[locale] ?? 'Requires Student or Pro plan')}
              style={{ ...btnBase, fontSize: 12, background: c.primaryLight || c.toggleBg, color: isPremium ? c.primaryText : c.textMuted, cursor: isPremium ? 'pointer' : 'not-allowed', opacity: isPremium ? 1 : 0.55 }}>
              {isPremium ? v.improveToolBtn : `🔒 ${v.improveToolBtn}`}
            </button>
            <button
              onClick={isPremium ? humanizeAll : undefined}
              disabled={!isPremium || aiToolLoading !== null || humanizingAll}
              title={isPremium ? v.humanizeTooltip : (({ ru: 'Требуется тариф Student или Pro', kz: 'Student немесе Pro тарифі қажет', en: 'Requires Student or Pro plan', es: 'Se requiere plan Student o Pro', pt: 'Requer plano Student ou Pro', ar: 'يتطلب خطة Student أو Pro', fr: 'Nécessite un plan Student ou Pro', de: 'Student- oder Pro-Plan erforderlich' } as Record<string, string>)[locale] ?? 'Requires Student or Pro plan')}
              style={{ ...btnBase, fontSize: 12, background: !isPremium ? c.toggleBg : humanizingAll ? c.toggleBg : 'linear-gradient(135deg,#7c3aed,#2563eb)', color: !isPremium ? c.textMuted : humanizingAll ? c.textMuted : '#fff', border: 'none', cursor: isPremium ? 'pointer' : 'not-allowed', opacity: !isPremium ? 0.55 : (aiToolLoading !== null && !humanizingAll) ? 0.5 : 1 }}>
              {!isPremium ? `🔒 ${v.humanizeToolBtn}` : humanizingAll ? (`${v.humanizeLoadingPrefix} ` + (article.content.findIndex((_, i) => aiProcessing === (i + '-humanize')) + 1) + '/' + article.content.length) : v.humanizeToolBtn}
            </button>
          </div>

          {/* Detector / Quality results */}
          {detectorResult && (
            <div style={{ margin: '10px 0', padding: '12px 16px', background: c.card, border: `1px solid ${c.border}`, borderRadius: 10, display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: c.text }}>{v.detectorTitle}:</span>
              <div style={{ flex: 1, height: 8, background: c.border, borderRadius: 4, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${detectorResult.score}%`, background: detectorResult.score > 70 ? '#ef4444' : '#f59e0b', borderRadius: 4, transition: 'width 0.6s' }} />
              </div>
              <span style={{ fontSize: 14, fontWeight: 800, color: c.text }}>{detectorResult.score}%</span>
              <button onClick={() => setDetectorResult(null)} style={{ ...btnBase, border: 'none', padding: '4px 8px' }}>✕</button>
            </div>
          )}
          {qualityResult && (
            <div style={{ margin: '10px 0', padding: '12px 16px', background: c.card, border: `1px solid ${c.border}`, borderRadius: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: c.text }}>{v.qualityTitle}:</span>
                <span style={{ fontSize: 22, fontWeight: 900, color: qualityResult.score >= 8 ? c.success : qualityResult.score >= 6 ? '#f59e0b' : c.danger }}>{qualityResult.score}/10</span>
                <button onClick={() => setQualityResult(null)} style={{ ...btnBase, border: 'none', padding: '4px 8px', marginLeft: 'auto' }}>✕</button>
              </div>
              <p style={{ fontSize: 13, color: c.textMuted, margin: 0, lineHeight: 1.5 }}>{qualityResult.feedback}</p>
            </div>
          )}
        </header>

        {/* CONTENT */}
        <div style={{ borderTop: `1px solid ${c.border}`, paddingTop: '2rem' }}>
          {article.abstract && (
            <section style={{ marginBottom: '2rem' }} className="section-appear">
              <h2 style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: c.textMuted, marginBottom: 12 }}>{v.abstract}</h2>
              <p style={{ fontSize: 15, lineHeight: 1.8, color: c.textMuted, margin: 0, background: c.toggleBg, borderLeft: `3px solid ${c.primary}`, padding: '14px 18px', borderRadius: '0 8px 8px 0' }}>
                {clean(article.abstract)}
              </p>
            </section>
          )}

          {Array.isArray(article.content) && article.content.map((section, i) => (
            <section key={i} className="section-appear" style={{ marginBottom: '2rem', animationDelay: `${i * 0.06}s` }}>
              <div className="edit-heading-row" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10, gap: 8 }}>
                {editingSection === i ? (
                  <input value={editHeading} onChange={e => setEditHeading(e.target.value)}
                    style={{ flex: 1, fontSize: 18, fontWeight: 800, color: c.text, border: `2px solid ${c.primary}`, borderRadius: 8, padding: '6px 12px', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box', background: c.inputBg }} />
                ) : (
                  <h2 style={{ fontSize: 18, fontWeight: 800, color: c.text, lineHeight: 1.3, margin: 0, flex: 1 }}>{clean(section.heading)}</h2>
                )}

                {/* Section action buttons */}
                <div className="no-print" style={{ display: 'flex', gap: 4, flexShrink: 0, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                  {editingSection === i ? (
                    <>
                      <button onClick={saveEdit} disabled={saving} style={{ ...btnPrimary, fontSize: 13, padding: '8px 16px', minHeight: 40 }}>
                        {saving ? '...' : v.save}
                      </button>
                      <button onClick={() => setEditingSection(null)} style={{ ...btnBase, padding: '8px 14px', minHeight: 40 }}>{v.cancel}</button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => startEdit(i)} style={{ ...btnBase, padding: '8px 12px', minHeight: 40 }} title="Edit">✏️</button>
                    </>
                  )}
                </div>
              </div>

              {feedbackFlash === i && (
                <div style={{ fontSize: 12, color: c.success, fontWeight: 600, marginBottom: 6 }}>{v.feedbackThanks}</div>
              )}

              {editingSection === i ? (
                <div className="section-edit-area">
                  <div className="section-edit-toolbar" style={{ display: 'flex', gap: 4, marginBottom: 6 }}>
                    {[['B', 'bold', '**B**'], ['I', 'italic', '*I*'], ['U', 'underline', '__U__']].map(([icon, fmt]) => (
                      <button key={fmt} onMouseDown={e => { e.preventDefault(); applyFormat(fmt as any) }}
                        style={{ ...btnBase, padding: '8px 14px', fontSize: 14, fontStyle: fmt === 'italic' ? 'italic' : 'normal', fontWeight: fmt === 'bold' ? 900 : 600, textDecoration: fmt === 'underline' ? 'underline' : 'none', minHeight: 44 }}>
                        {icon}
                      </button>
                    ))}
                    <span style={{ fontSize: 11, color: c.textLight, marginLeft: 8, alignSelf: 'center' }}>{v.editToolbarHint}</span>
                  </div>
                  <textarea ref={editTextareaRef} value={editContent} onChange={e => setEditContent(e.target.value)} rows={12}
                    spellCheck={true}
                    style={{ width: '100%', fontSize: 15, lineHeight: 1.8, color: c.text, border: `2px solid ${c.primary}`, borderRadius: 8, padding: '12px', fontFamily: 'inherit', outline: 'none', resize: 'vertical', boxSizing: 'border-box', background: c.inputBg }} />
                  <div style={{ fontSize: 12, color: c.textLight, marginTop: 4, textAlign: 'right' }}>
                    {wordCount(editContent)} {v.words} · {charCount(editContent)} {v.chars}
                  </div>
                </div>
              ) : (
                aiProcessing?.startsWith(`${i}-`) ? (
                  <div style={{ padding: '20px', textAlign: 'center', color: c.textLight, fontSize: 13 }}>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      {[0, 1, 2].map(k => (
                        <div key={k} style={{ width: 7, height: 7, borderRadius: '50%', background: c.primary, animation: 'pulse 1.2s ease-in-out infinite', animationDelay: `${k * 0.2}s` }} />
                      ))}
                    </div>
                  </div>
                ) : (
                  clean(section.content).split('\n\n').map((para, j) => (
                    <p key={j} style={{ fontSize: 15, lineHeight: 1.8, color: c.textMuted, margin: '0 0 14px' }}>{para}</p>
                  ))
                )
              )}
            </section>
          ))}

          {article.conclusion && (
            <section style={{ marginBottom: '2rem' }} className="section-appear">
              <h2 style={{ fontSize: 18, fontWeight: 800, color: c.text, marginBottom: 14 }}>{v.conclusion}</h2>
              {clean(article.conclusion).split('\n\n').map((para, i) => (
                <p key={i} style={{ fontSize: 15, lineHeight: 1.8, color: c.textMuted, margin: '0 0 14px' }}>{para}</p>
              ))}
            </section>
          )}

          {article.refs?.length > 0 && (
            <section style={{ borderTop: `1px solid ${c.border}`, paddingTop: '1.5rem', marginTop: '1rem' }} className="section-appear">
              <h2 style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: c.textMuted, marginBottom: 14 }}>{v.references}</h2>
              <ol style={{ paddingLeft: '1.25rem', margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {article.refs.map((ref: string, i: number) => (
                  <li key={i} style={{ fontSize: 13, lineHeight: 1.6, color: c.textMuted }}>{ref}</li>
                ))}
              </ol>
            </section>
          )}
        </div>
      </article>

      {/* AI CHAT PANEL */}
      {chatOpen && (
        <div className="chat-panel no-print" style={{ position: 'fixed', top: 54, right: 0, bottom: 0, width: 340, background: c.card, borderLeft: `1px solid ${c.border}`, display: 'flex', flexDirection: 'column', zIndex: 20, boxShadow: `-4px 0 20px ${c.shadow}` }}>
          <div style={{ padding: '14px 16px', borderBottom: `1px solid ${c.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 700, fontSize: 14, color: c.text }}>{v.chatTitle}</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={() => setChatHistory([])} style={{ ...btnBase, fontSize: 11, padding: '3px 8px' }}>{v.chatClear}</button>
              <button onClick={() => setChatOpen(false)} style={{ ...btnBase, border: 'none', padding: '4px 8px' }}>✕</button>
            </div>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {chatHistory.length === 0 && (
              <p style={{ fontSize: 13, color: c.textLight, textAlign: 'center', marginTop: 20 }}>{article.topic}</p>
            )}
            {chatHistory.map((msg, i) => (
              <div key={i} style={{
                padding: '10px 13px', borderRadius: 10, fontSize: 13, lineHeight: 1.5,
                background: msg.role === 'user' ? c.primary : c.toggleBg,
                color: msg.role === 'user' ? '#fff' : c.text,
                alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '90%',
              }}>{msg.content}</div>
            ))}
            {chatLoading && (
              <div style={{ display: 'flex', gap: 5, padding: '8px 14px', background: c.toggleBg, borderRadius: 10, alignSelf: 'flex-start' }}>
                {[0, 1, 2].map(k => <div key={k} style={{ width: 6, height: 6, borderRadius: '50%', background: c.textLight, animation: 'pulse 1.2s ease-in-out infinite', animationDelay: `${k * 0.2}s` }} />)}
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
          <div style={{ padding: '12px 14px', borderTop: `1px solid ${c.border}`, display: 'flex', gap: 6 }}>
            <input value={chatInput} onChange={e => setChatInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendChatMessage()}
              placeholder={v.chatPlaceholder} maxLength={2000}
              style={{ flex: 1, padding: '9px 12px', borderRadius: 8, border: `1px solid ${c.border}`, background: c.inputBg, color: c.text, fontSize: 13, outline: 'none', fontFamily: 'inherit' }} />
            <button onClick={sendChatMessage} disabled={chatLoading} style={{ ...btnPrimary, padding: '9px 13px' }}>{v.chatSend}</button>
          </div>
        </div>
      )}

      {/* AI RESULT MODAL (summary, glossary, presentation, qa, plan) */}
      {aiResultModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 60, padding: '0' }}
          onClick={e => { if (e.target === e.currentTarget) setAiResultModal(null) }}>
          <div className="ai-result-modal" style={{ background: c.card, border: `1px solid ${c.border}`, borderRadius: '16px 16px 0 0', padding: '24px', width: '100%', maxWidth: 580, maxHeight: '80vh', display: 'flex', flexDirection: 'column', boxShadow: `0 16px 48px ${c.shadow}`, margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <span style={{ fontWeight: 800, fontSize: 16, color: c.text }}>{aiResultModal.title}</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button onClick={() => {
                  navigator.clipboard.writeText(aiResultModal.content).catch(() => {
                    const ta = document.createElement('textarea')
                    ta.value = aiResultModal.content
                    ta.style.cssText = 'position:fixed;opacity:0'
                    document.body.appendChild(ta); ta.select()
                    document.execCommand('copy')
                    document.body.removeChild(ta)
                  })
                }} style={{ ...btnBase, fontSize: 12 }}>{v.copy}</button>
                <button onClick={() => setAiResultModal(null)} style={{ ...btnBase, border: 'none', padding: '4px 8px' }}>✕</button>
              </div>
            </div>
            <div style={{ overflowY: 'auto', flex: 1 }}>
              <pre style={{ fontSize: 13, lineHeight: 1.7, color: c.text, whiteSpace: 'pre-wrap', fontFamily: 'inherit', margin: 0, background: c.toggleBg, padding: '14px 16px', borderRadius: 10 }}>
                {aiResultModal.content}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* IMPROVE MY TEXT MODAL */}
      {improveOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 60 }}
          onClick={e => { if (e.target === e.currentTarget) { setImproveOpen(false); setImproveResult('') } }}>
          <div style={{ background: c.card, border: `1px solid ${c.border}`, borderRadius: '16px 16px 0 0', padding: '24px', width: '100%', maxWidth: 640, maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: `0 16px 48px ${c.shadow}`, margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <span style={{ fontWeight: 800, fontSize: 16, color: c.text }}>{v.improveTitle}</span>
              <button onClick={() => { setImproveOpen(false); setImproveResult('') }} style={{ ...btnBase, border: 'none', padding: '4px 8px' }}>✕</button>
            </div>
            <div className="improve-body" style={{ display: 'flex', gap: 12, flex: 1, overflow: 'hidden' }}>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: c.textMuted }}>{v.improveDraftLabel}</label>
                <textarea value={improveDraft} onChange={e => setImproveDraft(e.target.value)} rows={10}
                  placeholder={v.improveDraftPlaceholder}
                  style={{ flex: 1, fontSize: 13, lineHeight: 1.7, color: c.text, border: `1px solid ${c.border}`, borderRadius: 8, padding: '10px 12px', fontFamily: 'inherit', outline: 'none', resize: 'none', background: c.inputBg }} />
              </div>
              {improveResult && (
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <label style={{ fontSize: 12, fontWeight: 700, color: c.success }}>{v.improveResultLabel}</label>
                  <div style={{ flex: 1, fontSize: 13, lineHeight: 1.7, color: c.text, border: `1px solid ${c.success}`, borderRadius: 8, padding: '10px 12px', overflowY: 'auto', background: c.toggleBg }}>
                    {improveResult}
                  </div>
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
              <button onClick={runImprove} disabled={aiToolLoading === 'improve' || !improveDraft.trim()} style={{ ...btnPrimary, flex: 1, padding: '12px' }}>
                {aiToolLoading === 'improve' ? v.improveLoading : v.improveBtn}
              </button>
              {improveResult && improveSectionIdx !== null && (
                <button onClick={applyImproveToSection} style={{ ...btnBase, flex: 1, padding: '12px', background: c.success, color: '#fff', border: 'none', fontWeight: 700 }}>
                  {v.improveApply} {(improveSectionIdx ?? 0) + 1}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MOBILE BOTTOM ACTION BAR */}
      <div className="mobile-bar no-print" style={{
        display: 'none', position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 30,
        background: c.card, borderTop: `1px solid ${c.border}`,
        padding: '10px 12px', gap: 8,
        boxShadow: `0 -4px 20px ${c.shadow}`,
        paddingBottom: 'calc(10px + env(safe-area-inset-bottom))',
      }}>
        <button onClick={copyAll} style={{ flex: 1, padding: '11px 6px', borderRadius: 10, border: `1px solid ${c.border}`, background: c.toggleBg, color: c.text, fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
          <span style={{ fontSize: 16 }}>{copied ? '✅' : '📋'}</span>
          <span>{copied ? v.copied : v.copy}</span>
        </button>
        <button onClick={handleDownloadDocx} disabled={downloading} style={{ flex: 1, padding: '11px 6px', borderRadius: 10, border: `1px solid ${c.border}`, background: c.toggleBg, color: c.text, fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
          <span style={{ fontSize: 16 }}>📄</span>
          <span>Word</span>
        </button>
        <button onClick={handleDownloadPDF} disabled={downloading} style={{ flex: 1, padding: '11px 6px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
          <span style={{ fontSize: 16 }}>{downloading ? '⏳' : '📑'}</span>
          <span>PDF</span>
        </button>
        <button onClick={() => setChatOpen(o => !o)} style={{ flex: 1, padding: '11px 6px', borderRadius: 10, border: `1px solid ${chatOpen ? c.primary : c.border}`, background: chatOpen ? c.primary : c.toggleBg, color: chatOpen ? '#fff' : c.text, fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
          <span style={{ fontSize: 16 }}>💬</span>
          <span>{v.chatTitle}</span>
        </button>
        <button onClick={toggleDark} style={{ flex: 1, padding: '11px 6px', borderRadius: 10, border: `1px solid ${c.border}`, background: c.toggleBg, color: c.text, fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
          <span style={{ fontSize: 16 }}>{isDark ? '☀️' : '🌙'}</span>
          <span>{isDark ? v.themeLight : v.themeDark}</span>
        </button>
      </div>

      {/* EXPORT OPTIONS MODAL */}
      {showExportModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 50 }}
          onClick={e => { if (e.target === e.currentTarget) setShowExportModal(false) }}>
          <div style={{ background: c.card, border: `1px solid ${c.border}`, borderRadius: '16px 16px 0 0', padding: '28px', width: '100%', maxWidth: 400, boxShadow: `0 16px 48px ${c.shadow}`, margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
              <span style={{ fontWeight: 800, fontSize: 16, color: c.text }}>{v.exportOptions}</span>
              <button onClick={() => setShowExportModal(false)} style={{ ...btnBase, border: 'none', padding: '4px 8px' }}>✕</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: c.textMuted, marginBottom: 6 }}>{v.exportFont}</label>
                <select value={exportFont} onChange={e => setExportFont(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: `1px solid ${c.border}`, background: c.inputBg, color: c.text, fontSize: 14, fontFamily: 'inherit', outline: 'none' }}>
                  <option>Times New Roman</option>
                  <option>Arial</option>
                  <option>Calibri</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: c.textMuted, marginBottom: 6 }}>{v.exportSize}</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  {[12, 14, 16].map(s => (
                    <button key={s} onClick={() => setExportSize(s)} style={{ ...btnBase, flex: 1, background: exportSize === s ? c.primary : c.card, color: exportSize === s ? '#fff' : c.textMuted, border: `1px solid ${exportSize === s ? c.primary : c.border}` }}>
                      {s}pt
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: c.textMuted, marginBottom: 6 }}>{v.exportSpacing}</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  {[1.0, 1.5, 2.0].map(s => (
                    <button key={s} onClick={() => setExportSpacing(s)} style={{ ...btnBase, flex: 1, background: exportSpacing === s ? c.primary : c.card, color: exportSpacing === s ? '#fff' : c.textMuted, border: `1px solid ${exportSpacing === s ? c.primary : c.border}` }}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <button onClick={() => { handleDownloadDocx(); setShowExportModal(false) }} style={{ ...btnPrimary, padding: '12px', fontSize: 14, fontWeight: 700, marginTop: 4 }}>
                {downloading ? '...' : `${v.exportDownload} .docx`}
              </button>
              <button onClick={() => { setShowExportModal(false); handleDownloadPDF() }} disabled={downloading} style={{ ...btnBase, padding: '11px', fontSize: 14, fontWeight: 700, background: '#eff6ff', color: '#2563eb', border: 'none' }}>
                {downloading ? '⏳ Генерация...' : `${v.exportDownload} .pdf`}
              </button>
              <button onClick={() => { downloadLatex(article, (article as any).lang || 'ru'); setShowExportModal(false) }} style={{ ...btnBase, padding: '11px', fontSize: 14, fontWeight: 700 }}>
                {v.exportDownload} .tex (LaTeX)
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
