'use client'

import { useState } from 'react'
import { ArrowRight, Check } from 'lucide-react'

export default function WaitlistEmailForm() {
  const [status, setStatus] = useState('idle')

  async function submit(event) {
    event.preventDefault()
    const email = new FormData(event.currentTarget).get('email')
    setStatus('sending')
    try {
      const res = await fetch('/api/early-access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, locale: 'en' }),
      })
      setStatus(res.ok ? 'success' : 'error')
    } catch {
      setStatus('error')
    }
  }

  return (
    <div aria-live="polite">
      {status === 'success' ? (
        <p className="lf-confirmed">
          <Check aria-hidden /> You’re on the list. We’ll be in touch by email.
        </p>
      ) : (
        <form onSubmit={submit} className="lf-signup">
          <input
            type="email"
            autoComplete="email"
            name="email"
            required
            placeholder="you@lab.com"
            aria-label="Email address"
            disabled={status === 'sending'}
          />
          <button type="submit" disabled={status === 'sending'} className="btn orange">
            {status === 'sending' ? 'Sending…' : 'Get early access'} <ArrowRight size={18} aria-hidden />
          </button>
          {status === 'error' && (
            <p>
              We couldn’t save your email. Please try again or <a href="/contact">contact us</a>.
            </p>
          )}
        </form>
      )}
    </div>
  )
}
