'use client'

import type { ReactNode } from 'react'
import Button from '@/components/ui/Button/Button'
import { ACCOUNT_OPEN_EVENT, type AccountMode } from '@/lib/members'

/** A button on a page that opens the account panel (AppShell listens), on signing in or on registering. */
export default function AccountCta({ mode = 'register', children }: { mode?: AccountMode; children: ReactNode }) {
  return (
    <Button
      type="button"
      size="lg"
      aria-haspopup="dialog"
      onClick={() => window.dispatchEvent(new CustomEvent<AccountMode>(ACCOUNT_OPEN_EVENT, { detail: mode }))}
    >
      {children}
    </Button>
  )
}
