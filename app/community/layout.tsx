import type { Metadata } from 'next'
import Link from 'next/link'

import { CommunitySidebarNav } from '@/components/community/CommunitySidebarNav'
import { COMMUNITY_SPACES, type CommunitySpaceId } from '@/lib/community/constants'
import { COMMUNITY_READ_ONLY_MESSAGE } from '@/lib/community/read-only'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Community | Valifye',
  description: 'Founder community for validating ideas, shipping builds, and growing traction.',
}

type CommunityLayoutProps = {
  children: React.ReactNode
}

type NavItem = {
  href: string
  label: string
  spaceId?: CommunitySpaceId
}

const SPACE_NAV: NavItem[] = (
  ['validate', 'build', 'launch', 'grow'] as const
).map((spaceId) => ({
  href: `/community/${spaceId}`,
  label: COMMUNITY_SPACES[spaceId].label,
  spaceId,
}))

const NAV_ITEMS: NavItem[] = [
  { href: '/community', label: 'All Feed' },
  ...SPACE_NAV,
  { href: '/community/leaderboard', label: 'Leaderboard' },
]

function ReadOnlyBadge() {
  return (
    <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/30 p-4">
      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">
        Read-only lounge
      </p>
      <p className="mt-2 text-xs leading-relaxed text-zinc-400">{COMMUNITY_READ_ONLY_MESSAGE}</p>
    </div>
  )
}

export default function CommunityLayout({ children }: CommunityLayoutProps) {
  return (
    <div className="-mx-4 flex min-h-[calc(100vh-8rem)] flex-col bg-[#0a0a0a] font-mono text-zinc-100 sm:-mx-6 lg:flex-row">
      <aside
        className={cn(
          'flex w-full shrink-0 flex-col border-b border-zinc-900 lg:min-h-[calc(100vh-8rem)] lg:w-56 lg:border-b-0 lg:border-r xl:w-64',
          'bg-black/40 backdrop-blur-sm'
        )}
        aria-label="Community navigation"
      >
        <div className="border-b border-zinc-900 px-4 py-5">
          <Link href="/community" className="group block">
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-amber-500">
              Valifye
            </p>
            <h2 className="text-lg font-black uppercase tracking-tight text-zinc-100 transition-colors group-hover:text-amber-500">
              Founders Lounge
            </h2>
          </Link>
        </div>

        <CommunitySidebarNav items={NAV_ITEMS} />

        <div className="mt-auto border-t border-zinc-900 p-4">
          <ReadOnlyBadge />
        </div>
      </aside>

      <div className="min-w-0 flex-1 bg-[#0a0a0a] p-4 sm:p-6 lg:p-8">{children}</div>
    </div>
  )
}
