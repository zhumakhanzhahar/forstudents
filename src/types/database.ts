// =============================================
// Database types (Supabase)
// =============================================

export type Plan = 'free' | 'basic' | 'student' | 'pro'
export type ArticleType = 'overview' | 'research' | 'comparative' | 'critical'

export interface Profile {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  plan: Plan
  articles_used_this_month: number
  articles_reset_at: string
  stripe_customer_id: string | null
  stripe_subscription_id: string | null
  plan_expires_at: string | null
  locale: string | null
  used_promos: string[]
  created_at: string
  updated_at: string
}

export interface ArticleSection {
  heading: string
  content: string
}

export interface Article {
  id: string
  user_id: string
  title: string
  topic: string
  type: ArticleType
  abstract: string | null
  keywords: string[]
  content: ArticleSection[]
  conclusion: string | null
  refs: string[]
  word_count: number
  is_public: boolean
  created_at: string
}

// =============================================
// Plan limits
// =============================================

export const PLAN_LIMITS: Record<Plan, number> = {
  free: 1,
  basic: 30,
  student: 30,
  pro: -1, // безлимит
}

export const PLAN_LABELS: Record<Plan, string> = {
  free: 'Free',
  basic: 'Basic',
  student: 'Student',
  pro: 'Pro',
}

export const ARTICLE_TYPE_LABELS: Record<ArticleType, string> = {
  overview: 'Обзорная статья',
  research: 'Исследование',
  comparative: 'Сравнительный анализ',
  critical: 'Критический разбор',
}

// =============================================
// Supabase Database generic type
// =============================================

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: Partial<Profile> & { id: string; email: string }
        Update: Partial<Profile>
      }
      articles: {
        Row: Article
        Insert: Omit<Article, 'id' | 'created_at'>
        Update: Partial<Omit<Article, 'id' | 'created_at'>>
      }
    }
  }
}
