'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import countries from '@/data/countries.json'
import { COMPANY_SIZES, DEPARTMENTS, TELEMETRY_NOTICE } from '@/lib/evaluation/options'

const SUBMIT_ERRORS = {
  429: 'We received several requests from your network. Try again in an hour, or email support@tree-eqs.com.',
  default: 'We couldn’t send your request. Try again, or email support@tree-eqs.com.',
}

export default function EvaluationForm() {
  const form = useRef(null)
  const confirmation = useRef(null)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [sending, setSending] = useState(false)
  const [message, setMessage] = useState('')
  const [extraLicenses, setExtraLicenses] = useState(false)

  useEffect(() => {
    if (message) confirmation.current.focus()
  }, [message])

  useEffect(() => {
    form.current?.querySelector('[aria-invalid="true"]')?.focus()
  }, [errors])

  async function submit(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const checked = (name) => data.get(name) === 'yes'
    setSending(true)
    setSubmitError('')
    try {
      const response = await fetch('/api/request-evaluation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...Object.fromEntries(data),
          wantsExtraLicenses: checked('wantsExtraLicenses'),
          acceptTerms: checked('acceptTerms'),
          acknowledgePrivacy: checked('acknowledgePrivacy'),
          marketingOptIn: checked('marketingOptIn'),
        }),
      })
      const result = await response.json()
      setErrors(result.errors || {})
      if (response.ok) setMessage(result.message)
      else if (!result.errors) setSubmitError(SUBMIT_ERRORS[response.status] || SUBMIT_ERRORS.default)
    } catch {
      setSubmitError(SUBMIT_ERRORS.default)
    } finally {
      setSending(false)
    }
  }

  if (message) {
    return (
      <div className="lf-received" ref={confirmation} tabIndex={-1} role="status">
        <h2>Request received</h2>
        <p>{message}</p>
      </div>
    )
  }

  const control = (name) => ({
    id: name,
    name,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  })
  const error = (name) =>
    errors[name] && (
      <span className="lf-error" id={`${name}-error`}>
        {errors[name]}
      </span>
    )
  const field = (name, label, input) => (
    <div className="lf-field">
      <label htmlFor={name}>{label}</label>
      {input}
      {error(name)}
    </div>
  )
  const textInput = (name, label, props) =>
    field(name, label, <input className="lf-input" type="text" required {...control(name)} {...props} />)

  return (
    <form ref={form} onSubmit={submit} className="lf-form lf-evaluation">
      <fieldset>
        <legend>Your details</legend>
        <div className="lf-form-row">
          {textInput('firstName', 'First name', { autoComplete: 'given-name', maxLength: 120 })}
          {textInput('lastName', 'Last name', { autoComplete: 'family-name', maxLength: 120 })}
        </div>
        {textInput('email', 'Business email', {
          type: 'email',
          autoComplete: 'email',
          placeholder: 'name@company.com',
        })}
        <div className="lf-form-row">
          {textInput('jobTitle', 'Job title', { autoComplete: 'organization-title', maxLength: 120 })}
          {field(
            'department',
            'Department',
            <select className="lf-input" required defaultValue="" {...control('department')}>
              <option value="" disabled>
                Choose one
              </option>
              {DEPARTMENTS.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>,
          )}
        </div>
      </fieldset>

      <fieldset>
        <legend>Your company</legend>
        <div className="lf-form-row">
          {textInput('companyName', 'Company name', { autoComplete: 'organization', maxLength: 120 })}
          {textInput('website', 'Company website', {
            inputMode: 'url',
            autoComplete: 'url',
            autoCapitalize: 'none',
            placeholder: 'company.com',
          })}
        </div>
        <div className="lf-form-row">
          {field(
            'country',
            'Country',
            <select className="lf-input" required autoComplete="country" defaultValue="" {...control('country')}>
              <option value="" disabled>
                Choose one
              </option>
              {countries.map(([code, name]) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </select>,
          )}
          {field(
            'companySize',
            <>
              Company size <span className="lf-optional">(optional)</span>
            </>,
            <select className="lf-input" defaultValue="" {...control('companySize')}>
              <option value="">Choose one</option>
              {COMPANY_SIZES.map((size) => (
                <option key={size}>{size}</option>
              ))}
            </select>,
          )}
        </div>
      </fieldset>

      <fieldset>
        <legend>Additional free trial licenses</legend>
        <div className="lf-field" role="radiogroup" aria-labelledby="extra-licenses">
          <span id="extra-licenses">Does your company need more than one free trial license?</span>
          <div className="lf-choices">
            {[
              ['yes', 'Yes', true],
              ['no', 'No', false],
            ].map(([value, label, wants]) => (
              <label className="lf-check" key={value}>
                <input
                  type="radio"
                  name="wantsExtraLicenses"
                  value={value}
                  checked={extraLicenses === wants}
                  onChange={() => setExtraLicenses(wants)}
                />
                {label}
              </label>
            ))}
          </div>
        </div>
        {extraLicenses &&
          field(
            'extraLicensesNote',
            <>
              How many licenses do you need, and why? <span className="lf-optional">(optional)</span>
            </>,
            <textarea className="lf-textarea" rows="3" maxLength={1000} {...control('extraLicensesNote')} />,
          )}
      </fieldset>

      <div className="lf-notice">
        <h2>Mandatory one-hour live demo session</h2>
        <p>
          Before activating your Tree-Eqs evaluation, we require a one-hour live demo with our team. During this
          session, we will introduce the main functionalities, understand your laboratory environment, help configure
          your first test environment and explain how to get the most out of the evaluation. The session is included
          free of charge.
        </p>
      </div>

      <fieldset>
        <legend>Terms and privacy</legend>
        <div className="lf-notice">
          <h2>What the app records</h2>
          {TELEMETRY_NOTICE.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <div className="lf-field">
          <label className="lf-check">
            <input type="checkbox" value="yes" required {...control('acceptTerms')} />
            <span>
              I accept the{' '}
              <Link href="/terms" target="_blank">
                Terms of Use
              </Link>
              .
            </span>
          </label>
          {error('acceptTerms')}
        </div>
        <div className="lf-field">
          <label className="lf-check">
            <input type="checkbox" value="yes" required {...control('acknowledgePrivacy')} />
            <span>
              I have read the{' '}
              <Link href="/privacy" target="_blank">
                Privacy Policy
              </Link>{' '}
              and the notice above.
            </span>
          </label>
          {error('acknowledgePrivacy')}
        </div>
        <label className="lf-check">
          <input type="checkbox" name="marketingOptIn" value="yes" />
          <span>
            Send me Tree-Eqs news and offers by email. <span className="lf-optional">(optional)</span>
          </span>
        </label>
      </fieldset>

      <input type="text" name="fax" tabIndex={-1} autoComplete="off" aria-hidden="true" hidden />

      <div className="lf-form-actions" aria-live="polite">
        <button type="submit" disabled={sending} className="lf-submit">
          {sending ? 'Sending…' : 'Request Tree-Eqs Evaluation'}
        </button>
        {submitError && <span className="lf-form-msg err">{submitError}</span>}
      </div>
    </form>
  )
}
