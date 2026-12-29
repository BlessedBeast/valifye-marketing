import { supabase } from '@/lib/supabase'

export type IdeasSortKey = 'newest' | 'opp_high' | 'diff_low' | 'alpha'

export type ArchiveIdea = {
  slug: string
  niche: string
  city: string
  opportunity_score: number | null
  difficulty_score: number | null
}

export function parseIdeasSort(raw: string | null): IdeasSortKey {
  if (raw === 'opp_high' || raw === 'diff_low' || raw === 'alpha') return raw
  return 'newest'
}

/** Remove characters that have special meaning in PostgREST `or` / `ilike` filters. */
function sanitizeIlikeTerm(term: string): string {
  return term.replace(/[%_,()"\\]/g, ' ').trim()
}

/**
 * Shared by the cached /ideas page (default list) and the browser (search and
 * sort), so filtering never needs a server render.
 */
export function queryIdeas(q: string, sort: IdeasSortKey) {
  let query = supabase
    .from('market_data')
    .select('slug, niche, city, opportunity_score, difficulty_score, published_at')
    .eq('status', 'published')

  const term = sanitizeIlikeTerm(q)
  if (term) query = query.or(`niche.ilike.%${term}%,city.ilike.%${term}%`)

  switch (sort) {
    case 'opp_high':
      query = query.order('opportunity_score', { ascending: false, nullsFirst: false })
      break
    case 'diff_low':
      query = query.order('difficulty_score', { ascending: true, nullsFirst: false })
      break
    case 'alpha':
      query = query.order('niche', { ascending: true })
      break
    default:
      query = query.order('published_at', { ascending: false })
  }

  return query.limit(100)
}
