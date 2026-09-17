import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { cn } from '@/lib/utils'

type FoundersLoungeCtaProps = {
  label: string
  className?: string
  variant?: 'primary' | 'secondary'
}

export function FoundersLoungeCta({
  label,
  className,
  variant = 'primary',
}: FoundersLoungeCtaProps) {
  const baseStyles =
    variant === 'primary'
      ? 'bg-[#22c55e] text-black hover:bg-[#22c55e]/90'
      : 'border border-[#374151] bg-transparent text-white hover:border-[#f5a623] hover:text-[#f5a623]'

  return (
    <Link
      href="/community"
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 font-mono text-sm font-extrabold uppercase tracking-[0.12em] transition',
        baseStyles,
        className
      )}
    >
      {label}
      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
    </Link>
  )
}
