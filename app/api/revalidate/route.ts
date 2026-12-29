import { revalidatePath } from 'next/cache'
import { NextResponse } from 'next/server'

const MAX_PATHS = 100

function isAuthorized(provided: string | null): boolean {
  const secret = process.env.REVALIDATION_SECRET
  return Boolean(secret) && provided === secret
}

/** Refresh one idea page: /api/revalidate?slug=...&secret=... */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)

  if (!isAuthorized(searchParams.get('secret'))) {
    return new NextResponse('Invalid secret', { status: 401 })
  }

  const slug = searchParams.get('slug')

  if (!slug) {
    return new NextResponse('Missing slug', { status: 400 })
  }

  revalidatePath(`/ideas/${slug}`)

  return NextResponse.json({ revalidated: true, slug })
}

/** Refresh any pages: `Authorization: Bearer <secret>`, body `{ "paths": ["/reports/x"] }` */
export async function POST(req: Request) {
  const bearer = req.headers.get('authorization')?.replace(/^Bearer /, '') ?? null

  if (!isAuthorized(bearer)) {
    return new NextResponse('Invalid secret', { status: 401 })
  }

  const body: unknown = await req.json().catch(() => null)
  const paths = (body as { paths?: unknown } | null)?.paths

  if (
    !Array.isArray(paths) ||
    paths.length === 0 ||
    paths.length > MAX_PATHS ||
    !paths.every((p): p is string => typeof p === 'string' && p.startsWith('/'))
  ) {
    return new NextResponse(`Send 1-${MAX_PATHS} paths starting with "/"`, { status: 400 })
  }

  for (const path of paths) revalidatePath(path)

  return NextResponse.json({ revalidated: paths.length })
}
