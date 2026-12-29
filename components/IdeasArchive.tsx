'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Database, Globe, Zap } from 'lucide-react'

import { IdeasSearch } from '@/components/IdeasSearch'
import {
  parseIdeasSort,
  queryIdeas,
  type ArchiveIdea,
  type IdeasSortKey,
} from '@/lib/ideasArchive'

const SEARCH_DELAY_MS = 300

function formatScore(score: number | null | undefined) {
  return typeof score === 'number' && Number.isFinite(score) ? score : '—'
}

/**
 * The server renders the default list into a cached page; searching and
 * sorting query the database from the browser.
 */
export function IdeasArchive({ initialIdeas }: { initialIdeas: ArchiveIdea[] }) {
  const [ideas, setIdeas] = useState(initialIdeas)
  const [q, setQ] = useState('')
  const [sort, setSort] = useState<IdeasSortKey>('newest')
  const [isLoading, setIsLoading] = useState(false)
  const [hasError, setHasError] = useState(false)
  const latestRequest = useRef(0)
  const timer = useRef<number | undefined>(undefined)

  async function load(nextQ: string, nextSort: IdeasSortKey) {
    const request = ++latestRequest.current
    setHasError(false)

    if (!nextQ.trim() && nextSort === 'newest') {
      setIdeas(initialIdeas)
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    const { data, error } = await queryIdeas(nextQ, nextSort)
    if (request !== latestRequest.current) return

    setIsLoading(false)
    if (error) setHasError(true)
    else setIdeas((data ?? []) as ArchiveIdea[])
  }

  function update(nextQ: string, nextSort: IdeasSortKey, delay: number) {
    setQ(nextQ)
    setSort(nextSort)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      const params = new URLSearchParams()
      if (nextQ.trim()) params.set('q', nextQ.trim())
      if (nextSort !== 'newest') params.set('sort', nextSort)
      const qs = params.toString()
      // Keeps the URL shareable without asking the server for a new page.
      window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname)
      void load(nextQ, nextSort)
    }, delay)
  }

  // Apply ?q= and ?sort= from a shared link. Read after mount so the page itself stays static.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const urlQ = params.get('q') ?? ''
    const urlSort = parseIdeasSort(params.get('sort'))
    if (urlQ || urlSort !== 'newest') update(urlQ, urlSort, 0)
    return () => window.clearTimeout(timer.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
      <main className="flex-1 space-y-8">
        <header className="flex flex-col gap-4 border border-border bg-card px-6 py-6 shadow-[4px_4px_0_0_hsl(var(--primary))] md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center border border-border bg-background">
              <Database className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">Live Database</p>
              <h1 className="text-2xl font-black uppercase tracking-tighter md:text-3xl">Forensic Blueprints</h1>
            </div>
          </div>

          <IdeasSearch
            query={q}
            sort={sort}
            isLoading={isLoading}
            onQueryChange={(next) => update(next, sort, SEARCH_DELAY_MS)}
            onSortChange={(next) => update(q, next, 0)}
          />
        </header>

        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
            <span>{ideas.length} Blueprints Indexed</span>
            <span className="inline-flex items-center gap-2 text-primary">
              <Zap className="h-3 w-3" /> System Live
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
            {ideas.map((idea) => (
              <Link
                key={idea.slug}
                href={`/ideas/${idea.slug}`}
                className="group relative flex flex-col justify-between border border-border bg-card p-5 text-left transition-all hover:-translate-y-1 hover:border-primary hover:shadow-[4px_4px_0_0_hsl(var(--primary))]"
              >
                <div className="mb-6 space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-sm bg-muted px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                      <Globe className="h-3 w-3" />
                      {idea.city}
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] font-bold uppercase text-muted-foreground">Opp:</span>
                      <span
                        className={`text-xs font-black ${idea.opportunity_score && idea.opportunity_score > 70 ? 'text-green-500' : 'text-amber-500'}`}
                      >
                        {formatScore(idea.opportunity_score)}
                      </span>
                    </div>
                  </div>

                  <h2 className="line-clamp-3 text-sm font-bold leading-snug tracking-tight text-foreground transition-colors group-hover:text-primary">
                    {idea.niche}
                  </h2>
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-border pt-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <span>Diff:</span>
                    <span className="text-red-500">{formatScore(idea.difficulty_score)}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-primary">
                    Open File
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {hasError && (
            <p role="alert" className="border border-border bg-card px-4 py-6 text-center text-sm text-muted-foreground">
              Search is unavailable right now. Please try again.
            </p>
          )}

          {!hasError && !isLoading && ideas.length === 0 && (
            <p className="border border-border bg-card px-4 py-6 text-center text-sm text-muted-foreground">
              No blueprints match your query. Try another niche, city, or sort order.
            </p>
          )}
        </section>
      </main>
  )
}
