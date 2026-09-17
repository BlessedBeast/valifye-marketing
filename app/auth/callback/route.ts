import { NextResponse } from 'next/server'

/** OAuth is disabled for the marketing site; send any legacy callback to the read-only feed. */
export async function GET(request: Request) {
  const { origin } = new URL(request.url)
  return NextResponse.redirect(`${origin}/community`)
}
