// @ts-nocheck

export interface SourcePaper {
  title: string
  authors: string
  year: number | null
  abstract: string
  source: string
}

const TIMEOUT_MS = 5000

function withTimeout<T>(promise: Promise<T>, ms = TIMEOUT_MS): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('timeout')), ms)),
  ])
}

async function searchSemanticScholar(topic: string): Promise<SourcePaper[]> {
  const url = `https://api.semanticscholar.org/graph/v1/paper/search?query=${encodeURIComponent(topic)}&fields=title,abstract,authors,year&limit=5`
  const headers: Record<string, string> = { 'User-Agent': 'ForStudents.online/1.0' }
  if (process.env.SEMANTIC_SCHOLAR_API_KEY) headers['x-api-key'] = process.env.SEMANTIC_SCHOLAR_API_KEY

  const res = await withTimeout(fetch(url, { headers }))
  if (!res.ok) return []
  const data = await res.json()

  return (data.data ?? [])
    .filter((p: any) => p.abstract && p.title)
    .map((p: any) => ({
      title: p.title,
      authors: (p.authors ?? []).slice(0, 3).map((a: any) => a.name).join(', '),
      year: p.year ?? null,
      abstract: (p.abstract as string).slice(0, 600),
      source: 'Semantic Scholar',
    }))
}

function invertedIndexToText(inverted: Record<string, number[]>): string {
  if (!inverted || typeof inverted !== 'object') return ''
  const words: string[] = []
  for (const [word, positions] of Object.entries(inverted)) {
    for (const pos of positions) words[pos] = word
  }
  return words.filter(Boolean).join(' ')
}

async function searchOpenAlex(topic: string): Promise<SourcePaper[]> {
  const url = `https://api.openalex.org/works?search=${encodeURIComponent(topic)}&filter=has_abstract:true&per-page=5&select=title,abstract_inverted_index,authorships,publication_year`
  const res = await withTimeout(fetch(url, {
    headers: { 'User-Agent': 'ForStudents.online/1.0 (mailto:zhumakhan2323@gmail.com)' },
  }))
  if (!res.ok) return []
  const data = await res.json()

  return (data.results ?? [])
    .map((w: any) => {
      const abstract = invertedIndexToText(w.abstract_inverted_index).slice(0, 600)
      if (!abstract) return null
      return {
        title: w.title ?? '',
        authors: (w.authorships ?? []).slice(0, 3).map((a: any) => a.author?.display_name ?? '').filter(Boolean).join(', '),
        year: w.publication_year ?? null,
        abstract,
        source: 'OpenAlex',
      }
    })
    .filter(Boolean)
}

async function searchArxiv(topic: string): Promise<SourcePaper[]> {
  const url = `https://export.arxiv.org/api/query?search_query=all:${encodeURIComponent(topic)}&max_results=4&sortBy=relevance`
  const res = await withTimeout(fetch(url, { headers: { 'User-Agent': 'ForStudents.online/1.0' } }))
  if (!res.ok) return []
  const xml = await res.text()

  const papers: SourcePaper[] = []
  for (const match of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const entry = match[1]
    const title = (entry.match(/<title>([\s\S]*?)<\/title>/) ?? [])[1]?.trim().replace(/\s+/g, ' ') ?? ''
    const abstract = (entry.match(/<summary>([\s\S]*?)<\/summary>/) ?? [])[1]?.trim().replace(/\s+/g, ' ').slice(0, 600) ?? ''
    const yearMatch = entry.match(/<published>(\d{4})/)
    const year = yearMatch ? parseInt(yearMatch[1]) : null
    const authors = [...entry.matchAll(/<author><name>([\s\S]*?)<\/name><\/author>/g)].slice(0, 3).map(m => m[1]).join(', ')
    if (title && abstract) papers.push({ title, authors, year, abstract, source: 'arXiv' })
  }
  return papers
}

async function searchPubMed(topic: string): Promise<SourcePaper[]> {
  const apiKey = process.env.PUBMED_API_KEY ? `&api_key=${process.env.PUBMED_API_KEY}` : ''
  const searchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(topic)}&retmax=4&retmode=json${apiKey}`

  const searchRes = await withTimeout(fetch(searchUrl))
  if (!searchRes.ok) return []
  const searchData = await searchRes.json()

  const ids: string[] = searchData.esearchresult?.idlist ?? []
  if (!ids.length) return []

  const summaryUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${ids.join(',')}&retmode=json${apiKey}`
  const summaryRes = await withTimeout(fetch(summaryUrl))
  if (!summaryRes.ok) return []
  const summaryData = await summaryRes.json()

  return ids
    .map((id) => {
      const doc = summaryData.result?.[id]
      if (!doc?.title) return null
      const year = doc.pubdate ? parseInt(doc.pubdate) : null
      return {
        title: doc.title as string,
        authors: (doc.authors ?? []).slice(0, 3).map((a: any) => a.name).join(', '),
        year,
        abstract: '',
        source: 'PubMed',
      }
    })
    .filter(Boolean) as SourcePaper[]
}

async function searchCore(topic: string): Promise<SourcePaper[]> {
  if (!process.env.CORE_API_KEY) return []
  const url = `https://api.core.ac.uk/v3/search/works?q=${encodeURIComponent(topic)}&limit=4`
  const res = await withTimeout(fetch(url, {
    headers: {
      'Authorization': `Bearer ${process.env.CORE_API_KEY}`,
      'User-Agent': 'ForStudents.online/1.0',
    },
  }))
  if (!res.ok) return []
  const data = await res.json()

  return (data.results ?? [])
    .filter((p: any) => p.abstract && p.title)
    .map((p: any) => ({
      title: p.title as string,
      authors: (p.authors ?? []).slice(0, 3).map((a: any) => a.name ?? a).filter(Boolean).join(', '),
      year: p.yearPublished ?? null,
      abstract: (p.abstract as string).slice(0, 600),
      source: 'CORE',
    }))
}

export async function fetchScientificSources(topic: string): Promise<SourcePaper[]> {
  const results = await Promise.allSettled([
    searchSemanticScholar(topic).catch(() => [] as SourcePaper[]),
    searchOpenAlex(topic).catch(() => [] as SourcePaper[]),
    searchArxiv(topic).catch(() => [] as SourcePaper[]),
    searchPubMed(topic).catch(() => [] as SourcePaper[]),
    searchCore(topic).catch(() => [] as SourcePaper[]),
  ])

  const all: SourcePaper[] = []
  for (const r of results) {
    if (r.status === 'fulfilled') all.push(...r.value)
  }

  // Deduplicate by normalized title prefix
  const seen = new Set<string>()
  const unique: SourcePaper[] = []
  for (const p of all) {
    const key = p.title.toLowerCase().replace(/\W+/g, ' ').trim().slice(0, 60)
    if (key && !seen.has(key)) {
      seen.add(key)
      unique.push(p)
    }
  }

  // Prioritize papers with abstracts, cap at 8
  const withAbs = unique.filter(p => p.abstract)
  const withoutAbs = unique.filter(p => !p.abstract)
  return [...withAbs, ...withoutAbs].slice(0, 8)
}

export function formatSourcesForPrompt(papers: SourcePaper[]): string {
  if (!papers.length) return ''

  const lines = papers.map((p, i) => {
    const meta = [p.authors, p.year].filter(Boolean).join(', ')
    const header = `[${i + 1}] ${meta ? `${meta}. ` : ''}"${p.title}" [${p.source}]`
    return p.abstract ? `${header}\nAbstract: ${p.abstract}` : header
  })

  return `REAL SCIENTIFIC SOURCES — use these for citations in the article:\n${lines.join('\n\n')}\n\n`
}
