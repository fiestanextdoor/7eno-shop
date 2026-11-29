import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { findPromoCode } from '@/lib/promo'

/**
 * Validates a discount code for the signed-in user before checkout, so the page
 * can show the discount (or the right error) without starting a Stripe session.
 *
 * The code is single-use per account and requires an account: an anonymous
 * visitor gets 401, a user who already redeemed it gets 409. The checkout route
 * re-runs every check (never trust the client) and additionally blocks bundles.
 */
export async function POST(req: NextRequest) {
  let code: unknown
  try {
    code = (await req.json())?.code
  } catch {
    return NextResponse.json({ error: 'Ongeldig verzoek.' }, { status: 400 })
  }

  const promo = typeof code === 'string' ? findPromoCode(code) : null
  if (!promo) {
    return NextResponse.json({ error: 'Deze kortingscode is niet geldig.' }, { status: 400 })
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json(
      { error: 'Log in of maak een account aan om deze kortingscode te gebruiken.' },
      { status: 401 }
    )
  }

  const { data: existing } = await supabase
    .from('coupon_redemptions')
    .select('id')
    .eq('user_id', user.id)
    .eq('code', promo.code)
    .maybeSingle()

  if (existing) {
    return NextResponse.json(
      { error: 'Je hebt deze kortingscode al gebruikt.' },
      { status: 409 }
    )
  }

  return NextResponse.json({
    valid: true,
    code: promo.code,
    percentOff: promo.percentOff,
    freeShipping: promo.freeShipping,
  })
}
