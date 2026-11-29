import { NextResponse, type NextRequest } from 'next/server'
import { clientIp, createRateLimiter, parseWaitlistBody } from '@/lib/waitlist'
import { addWaitlistContact } from '@/lib/waitlist-resend'

const limiter = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 })

export async function POST(req: NextRequest) {
  if (!limiter.check(clientIp(req.headers))) {
    return NextResponse.json({ error: 'Te veel pogingen. Probeer het over een paar minuten opnieuw.' }, { status: 429 })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Ongeldig verzoek.' }, { status: 400 })
  }

  const parsed = parseWaitlistBody(body)
  // A bot that filled the honeypot gets the same answer as a person, so it learns nothing.
  if (!parsed.ok && parsed.reason === 'honeypot') return NextResponse.json({ ok: true })
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 })

  const result = await addWaitlistContact(parsed.signup)
  if (result === 'unconfigured') {
    return NextResponse.json({ error: 'Aanmelden kan nu niet.' }, { status: 503 })
  }
  if (result === 'failed') {
    return NextResponse.json({ error: 'Aanmelden lukte niet. Probeer het opnieuw.' }, { status: 502 })
  }
  return NextResponse.json({ ok: true })
}
