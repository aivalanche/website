'use client'
import Footer from '@/components/footer/Footer'
import SecondaryNavbar from '@/components/navbar/SecondaryNavbar'
import Link from 'next/link'
import { useState } from 'react'

export default function RequestDemo() {
  const [status, setStatus] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    setStatus('sending')

    try {
      const formData = {
        name: form.username.value,
        companyName: form.companyname.value,
        contactNumber: form.contactno.value,
        email: form.email.value,
        message: form.message.value,
      }

      const response = await fetch('/api/request-demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        setStatus(response.status === 429 ? 'limited' : 'error')
        return
      }
      setStatus('success')
      form.reset()
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className="lf-root">
      <SecondaryNavbar demoHref="#demo-form" />

      <section className="lf-page-hero">
        <div className="lf-feature lf-booking container">
          <div>
            <div className="lf-eyebrow">20-minute walkthrough</div>
            <h1 className="lf-h1">Book a demo.</h1>
            <p className="lf-lede">Tell us what you want to measure. We’ll show you how to run that test in Labflow.</p>
            <p className="lf-trial">
              Want to try it yourself? <Link href="/request-evaluation">Request a free two-week evaluation</Link>.
            </p>
            <img src="/images/oscilloscope.webp" width="370" height="247" alt="" />
          </div>
          <form id="demo-form" onSubmit={handleSubmit} className="lf-form">
            <div className="lf-form-row">
              <div className="lf-field">
                <label htmlFor="username">Your name</label>
                <input
                  className="lf-input"
                  type="text"
                  name="username"
                  id="username"
                  maxLength={120}
                  autoComplete="name"
                  required
                  placeholder="Marina Hernandez"
                />
              </div>
              <div className="lf-field">
                <label htmlFor="companyname">Lab or company</label>
                <input
                  className="lf-input"
                  type="text"
                  name="companyname"
                  id="companyname"
                  maxLength={120}
                  autoComplete="organization"
                  required
                  placeholder="NanoVolt Labs"
                />
              </div>
            </div>

            <div className="lf-form-row">
              <div className="lf-field">
                <label htmlFor="contactno">Phone</label>
                <input
                  className="lf-input"
                  type="tel"
                  name="contactno"
                  id="contactno"
                  maxLength={40}
                  autoComplete="tel"
                  required
                  placeholder="+1 415 555 0102"
                />
              </div>
              <div className="lf-field">
                <label htmlFor="email">Work email</label>
                <input
                  className="lf-input"
                  type="email"
                  name="email"
                  id="email"
                  maxLength={254}
                  autoComplete="email"
                  required
                  placeholder="m.hernandez@nanovolt.io"
                />
              </div>
            </div>

            <div className="lf-field">
              <label htmlFor="message">What would you like to test?</label>
              <textarea
                className="lf-textarea"
                name="message"
                id="message"
                maxLength={5000}
                required
                rows="4"
                placeholder="We use a Keithley 2400 to test transistors and want to automate our measurements."
              />
            </div>

            <div className="lf-form-actions" aria-live="polite">
              <button type="submit" disabled={status === 'sending'} className="lf-submit">
                {status === 'sending' ? 'Sending…' : 'Request demo'} <span className="arr">→</span>
              </button>
              {status === 'success' && (
                <span className="lf-form-msg ok">
                  ✓ Request received — we&apos;ll be in touch within a business day.
                </span>
              )}
              {status === 'limited' && (
                <span className="lf-form-msg err">
                  We received several requests. Try again in an hour, or email support@tree-eqs.com.
                </span>
              )}
              {status === 'error' && (
                <span className="lf-form-msg err">Couldn&apos;t submit. Try again or email support@tree-eqs.com.</span>
              )}
            </div>
          </form>
        </div>
      </section>

      <Footer demoHref="#demo-form" />
    </div>
  )
}
