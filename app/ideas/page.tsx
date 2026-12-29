import { Globe, ShieldAlert } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { IdeasArchive } from '@/components/IdeasArchive'
import { queryIdeas, type ArchiveIdea } from '@/lib/ideasArchive'
import { throwIfTransientDbError } from '@/lib/dbErrors'

export const revalidate = 86400 // 1 day

/** Sidebar rows from `local_city_hubs` */
type LocalCityHubSidebarRow = {
  city_name: string
  report_count: number | null
}

export default async function IdeasArchivePage() {
  const { data, error } = await queryIdeas('', 'newest')
  throwIfTransientDbError(error, 'market_data')

  const { data: localCityHubData, error: localCityHubError } = await supabase
    .from('local_city_hubs')
    .select('city_name, report_count')
    .order('report_count', { ascending: false })
    .limit(12)
  throwIfTransientDbError(localCityHubError, 'local_city_hubs')

  if (localCityHubError) {
    console.error('Supabase Fetch Error (local_city_hubs sidebar):', localCityHubError)
  }

  if (error) {
    console.error('Supabase Fetch Error (ideas archive):', error)
  }

  const ideas: ArchiveIdea[] = !error && data ? (data as ArchiveIdea[]) : []
  const topCities: LocalCityHubSidebarRow[] =
    !localCityHubError && localCityHubData
      ? (localCityHubData as LocalCityHubSidebarRow[])
      : []

  return (
    <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-10 pt-6 font-mono text-foreground md:flex-row md:items-start">
      {/* LEFT SIDEBAR: City hubs */}
      <aside className="w-full shrink-0 space-y-6 md:w-64 lg:w-72">
        <div className="border border-border bg-card p-5 shadow-[4px_4px_0_0_hsl(var(--primary))]">
          <div className="mb-4 flex items-center gap-2 border-b border-border pb-3">
            <Globe className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-bold uppercase tracking-widest text-foreground">Active Hubs</h2>
          </div>

          <ul className="space-y-3">
            {topCities.length > 0 ? (
              topCities.map((hub) => (
                <li key={String(hub.city_name)} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{hub.city_name}</span>
                  <span className="font-bold text-primary">{hub.report_count ?? '—'}</span>
                </li>
              ))
            ) : (
              <li className="text-xs text-muted-foreground">
                No city hub stats yet. Populate <span className="font-mono text-primary">local_city_hubs</span> in Supabase.
              </li>
            )}
          </ul>
        </div>

        <div className="border border-border bg-card p-5">
          <div className="mb-2 flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-primary" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Validator Note</h2>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Scores are calculated based on local friction, regulatory walls, and 2026 capital availability. Proceed with caution.
          </p>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <IdeasArchive initialIdeas={ideas} />
    </div>
  )
}
