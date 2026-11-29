'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

/** The signed-in customer's email address, or null when nobody is signed in. Follows sign-in and sign-out live. */
export function useAccountUser(): string | null {
  const [email, setEmail] = useState<string | null>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user?.email ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  return email
}
