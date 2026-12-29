'use client'

import { Search } from 'lucide-react'

import { parseIdeasSort, type IdeasSortKey } from '@/lib/ideasArchive'

const SORT_OPTIONS: { value: IdeasSortKey; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'opp_high', label: 'Opportunity (high)' },
  { value: 'diff_low', label: 'Difficulty (low)' },
  { value: 'alpha', label: 'Alpha (A–Z)' },
]

type IdeasSearchProps = {
  query: string
  sort: IdeasSortKey
  isLoading: boolean
  onQueryChange: (query: string) => void
  onSortChange: (sort: IdeasSortKey) => void
}

export function IdeasSearch({
  query,
  sort,
  isLoading,
  onQueryChange,
  onSortChange,
}: IdeasSearchProps) {
  return (
    <div className="flex w-full flex-col gap-3 sm:max-w-md sm:flex-row sm:items-center">
      <div className="relative min-w-0 flex-1">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <input
          type="search"
          name="q"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Query niche or city..."
          autoComplete="off"
          className="h-10 w-full border border-border bg-card pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          aria-busy={isLoading}
        />
      </div>
      <label className="flex shrink-0 items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground sm:w-44">
        <span className="sr-only">Sort</span>
        <select
          name="sort"
          value={sort}
          onChange={(e) => onSortChange(parseIdeasSort(e.target.value))}
          className="h-10 w-full cursor-pointer border border-border bg-card px-2 text-xs font-semibold uppercase tracking-wider text-primary focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}
