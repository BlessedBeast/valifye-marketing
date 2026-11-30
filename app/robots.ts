import { MetadataRoute } from 'next'

/**
 * Crawlers that hammer large pSEO sites but send no traffic back
 * (SEO-tool scrapers and bulk dataset crawlers). Every page they fetch can
 * cost Vercel function CPU, so they are blocked site-wide.
 *
 * AI answer/search bots (OAI-SearchBot, ChatGPT-User, PerplexityBot,
 * Claude-SearchBot, Googlebot, Bingbot …) stay allowed on purpose — Valifye
 * wants to be cited by them.
 */
const BLOCKED_BOTS = [
  'AhrefsBot',
  'SemrushBot',
  'MJ12bot',
  'DotBot',
  'BLEXBot',
  'DataForSeoBot',
  'PetalBot',
  'Barkrowler',
  'serpstatbot',
  'Bytespider',
  'CCBot',
]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/auth/',
          '/ideas/debug',
          '/community/new',
          '/community/settings',
        ],
      },
      {
        userAgent: BLOCKED_BOTS,
        disallow: '/',
      },
    ],
    sitemap: 'https://valifye.com/sitemap-index.xml',
  }
}
