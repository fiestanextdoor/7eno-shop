'use client'

import { useId, useRef, useState, type FormEvent } from 'react'
import Button from '@/components/ui/Button/Button'
import { HONEYPOT_FIELD } from '@/lib/waitlist'
import styles from './WaitlistForm.module.css'

export interface WaitlistFormProps {
  dropId?: string
  productSlug?: string
  compact?: boolean
  /** Field label; defaults to the drop wording. The sold-out notify form says "Email me when it is back". */
  label?: string
  /** Shown after a successful signup. */
  doneMessage?: string
  /** Text on the button. */
  submitLabel?: string
  /** A filled, taller field and button, for the form that stands alone on a dark band. */
  solid?: boolean
}

type Status = 'idle' | 'sending' | 'done' | 'error'

/** Email signup for a drop or product. Colours follow the surrounding surface. */
export default function WaitlistForm({
  dropId,
  productSlug,
  compact = false,
  label,
  doneMessage = 'Je staat op de lijst. Je krijgt een mail zodra de drop opent.',
  submitLabel = 'Houd me op de hoogte',
  solid = false,
}: WaitlistFormProps) {
  const id = useId()
  const [email, setEmail] = useState('')
  const [trap, setTrap] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState('')
  // Flips synchronously, before React re-renders the disabled button, so a
  // second click or Enter during the request is ignored.
  const inFlight = useRef(false)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (inFlight.current || status === 'done') return
    inFlight.current = true
    setStatus('sending')
    setMessage('')
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, dropId, productSlug, [HONEYPOT_FIELD]: trap }),
      })
      const data = (await res.json().catch(() => ({}))) as { error?: string }
      if (res.ok) {
        setStatus('done')
        setMessage(doneMessage)
      } else {
        setStatus('error')
        setMessage(data.error ?? 'Aanmelden lukte niet. Probeer het opnieuw.')
      }
    } catch {
      setStatus('error')
      setMessage('Geen verbinding. Probeer het opnieuw.')
    } finally {
      inFlight.current = false
    }
  }

  return (
    <form className={styles.form} data-compact={compact ? 'true' : 'false'} data-solid={solid ? 'true' : undefined} onSubmit={onSubmit}>
      <label htmlFor={`${id}-email`} className={styles.label}>
        {label ?? (compact ? 'E-mailadres' : 'Mail mij als de drop opent')}
      </label>
      <div className={styles.row}>
        <input
          id={`${id}-email`}
          className={styles.input}
          type="email"
          name="email"
          required
          autoComplete="email"
          inputMode="email"
          placeholder="jij@voorbeeld.nl"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={status === 'done'}
          aria-describedby={`${id}-status`}
          aria-invalid={status === 'error' ? true : undefined}
        />
        <Button type="submit" variant="accent" size={solid ? 'lg' : 'md'} loading={status === 'sending'} disabled={status === 'done'}>
          {submitLabel}
        </Button>
      </div>
      <div className={styles.trap} aria-hidden="true">
        <label htmlFor={`${id}-trap`}>Company</label>
        <input
          id={`${id}-trap`}
          type="text"
          name={HONEYPOT_FIELD}
          tabIndex={-1}
          autoComplete="off"
          value={trap}
          onChange={(e) => setTrap(e.target.value)}
        />
      </div>
      <p id={`${id}-status`} className={styles.status} role="status" aria-live="polite" data-status={status}>
        {message}
      </p>
    </form>
  )
}
