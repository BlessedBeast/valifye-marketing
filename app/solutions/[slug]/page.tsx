import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { LegacyLayout } from '@/components/solutions/LegacyLayout'
import { ModernLayout } from '@/components/solutions/ModernLayout'
import { getSolutionBySlug } from '@/lib/solutionData'

// ISR: render on first request, then serve from cache for 24h.
// (Was force-dynamic, which re-rendered on every crawler hit.)
export const revalidate = 86400
export const dynamicParams = true

export async function generateStaticParams() {
  return []
}

const SITE_URL = 'https://valifye.com'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const solution = await getSolutionBySlug(slug)

  if (!solution) {
    return {
      title: 'Solutions | Valifye',
      description: 'Valifye solution pillars for high-stakes decisions.'
    }
  }

  const canonical = `${SITE_URL}/solutions/${solution.slug}`

  return {
    title: solution.metaTitle,
    description: solution.metaDescription,
    openGraph: {
      title: solution.metaTitle,
      description: solution.metaDescription,
      type: 'article',
      url: canonical
    },
    twitter: {
      card: 'summary_large_image',
      title: solution.metaTitle,
      description: solution.metaDescription
    },
    alternates: {
      canonical
    }
  }
}

export default async function SolutionPillarPage({ params }: Props) {
  const { slug } = await params
  const data = await getSolutionBySlug(slug)
  if (!data) notFound()

  if (data.layoutType === 'legacy') {
    return <LegacyLayout data={data} />
  }

  return <ModernLayout data={data} />
}
