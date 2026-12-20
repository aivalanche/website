'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import countries from '@/data/countries.json'

const STATUSES = {
  received: 'Registration received',
  pending: 'Approval pending',
  approved: 'Approved',
  additional_approved: 'Additional trial approved',
  rejected: 'Rejected',
  demo_scheduled: 'Demo scheduled',
  demo_completed: 'Demo completed',
  trial_active: 'Trial active',
  trial_completed: 'Trial completed',
  commercial: 'Commercial customer',
}
const EMAILS = {
  received: 'Confirmation',
  repeat: 'Confirmation (earlier evaluation)',
  approved: 'Approval and demo invitation',
  joined: 'Added to existing evaluation',
  access: 'Private trial link',
  rejected: 'Rejection',
}
const COUNTRY_NAMES = Object.fromEntries(countries)

// Rendered on the server too, so the locale and time zone have to be fixed.
const formatDate = (ms) =>
  new Date(ms).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Berlin' })

export default function EvaluationList({ registrations }) {
  const [filter, setFilter] = useState('all')
  const counts = {}
  for (const { status } of registrations) counts[status] = (counts[status] || 0) + 1
  const filters = [
    ['all', `All (${registrations.length})`],
    ...Object.entries(STATUSES)
      .filter(([key]) => counts[key])
      .map(([key, name]) => [key, `${name} (${counts[key]})`]),
  ]
  // An action can empty the status being viewed; fall back to showing everything.
  const active = counts[filter] ? filter : 'all'
  const shown = registrations.filter(({ status }) => active === 'all' || status === active)

  if (!registrations.length) return <p className="lf-lede">No requests yet.</p>
  return (
    <div className="lf-evaluations">
      <div className="lf-filters">
        {filters.map(([key, label]) => (
          <button
            type="button"
            key={key}
            className={active === key ? 'btn solid' : 'btn'}
            aria-pressed={active === key}
            onClick={() => setFilter(key)}>
            {label}
          </button>
        ))}
      </div>
      {shown.map((registration) => (
        <Evaluation key={registration._id} registration={registration} />
      ))}
    </div>
  )
}

function Evaluation({ registration: r }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState(null)
  const { company, trial } = r
  const lastEmail = r.emails[r.emails.length - 1]

  async function run(body) {
    setBusy(true)
    setResult(null)
    try {
      const response = await fetch('/api/admin/evaluations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: r._id, ...body }),
      })
      const data = await response.json()
      if (!response.ok) setResult({ kind: 'err', text: data.error })
      else if (data.failed) {
        setResult({ kind: 'err', text: `${data.failed} email(s) could not be sent.`, link: data.downloadUrl })
      } else {
        setResult({
          kind: 'ok',
          text: data.sent ? `Done. ${data.sent} email(s) sent.` : 'Saved.',
          link: data.downloadUrl,
        })
      }
      router.refresh()
    } catch {
      setResult({ kind: 'err', text: 'Network error. Try again.' })
    } finally {
      setBusy(false)
    }
  }

  const details = [
    ['Email', r.email],
    ['Role', `${r.jobTitle}, ${r.department}`],
    ['Website', company?.website],
    ['Country', COUNTRY_NAMES[company?.country] || company?.country],
    ['Company size', company?.size || 'Not given'],
    ['Requested', formatDate(r.createdAt)],
    ['Marketing emails', r.consent.marketingOptInAt ? 'Opted in' : 'No'],
    trial && ['Licenses', trial.licenses],
    trial?.demoAt && ['Demo', formatDate(trial.demoAt)],
    trial?.demoCompletedAt && ['Demo completed', formatDate(trial.demoCompletedAt)],
    trial?.startedAt && ['Trial', `${formatDate(trial.startedAt)} to ${formatDate(trial.expiresAt)}`],
    lastEmail && [
      'Last email',
      `${EMAILS[lastEmail.template]}, ${lastEmail.ok ? `sent ${formatDate(lastEmail.sentAt)}` : `failed: ${lastEmail.error}`}`,
    ],
  ].filter(Boolean)

  return (
    <article className="lf-evaluation-card">
      <header>
        <div>
          <h2>{company?.name}</h2>
          <p>
            {r.firstName} {r.lastName}
          </p>
        </div>
        <span className={`lf-status ${r.status === 'pending' ? 'review' : ''}`}>{STATUSES[r.status]}</span>
      </header>

      <dl>
        {details.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <ul className="lf-flags">
        {r.companyHadTrial && <li>This company has already used an evaluation.</li>}
        {r.colleagues > 0 && <li>{r.colleagues} other request(s) from this company.</li>}
        {r.freeEmail && <li>Uses a personal email address.</li>}
        {r.wantsExtraLicenses && <li>Asks for extra licenses: {r.extraLicensesNote || 'no details given'}</li>}
        {r.matches.map((match) => (
          <li key={match.companyId}>
            Possibly the same company as {match.company.name} ({match.company.domain},{' '}
            {COUNTRY_NAMES[match.company.country]}). Same {match.signals.join(' and ')}.
            {r.decision !== 'approved' && (
              <button type="button" disabled={busy} onClick={() => run({ action: 'link', companyId: match.companyId })}>
                Yes, same company
              </button>
            )}
          </li>
        ))}
      </ul>

      {r.decision === 'approved' ? (
        <ProgressActions r={r} busy={busy} run={run} />
      ) : (
        <DecisionActions r={r} busy={busy} run={run} />
      )}

      <div className="lf-evaluation-actions" aria-live="polite">
        {lastEmail && lastEmail.template !== 'access' && (
          <button
            type="button"
            className="btn"
            disabled={busy}
            onClick={() => run({ action: 'resend', template: lastEmail.template })}>
            Resend last email
          </button>
        )}
        {result && <span className={`lf-form-msg ${result.kind}`}>{result.text}</span>}
        {result?.link && <DownloadLink key={result.link} link={result.link} />}
      </div>
    </article>
  )
}

/**
 * For passing the link on yourself when the email does not arrive. We store
 * only a hash of it, so it can be shown only right after the email is made.
 */
function DownloadLink({ link }) {
  const [copied, setCopied] = useState(false)
  const copy = () =>
    navigator.clipboard.writeText(link).then(
      () => setCopied(true),
      () => {},
    )

  return (
    <>
      <label>
        Download link in that email (shown only now, it is not stored)
        <input
          className="lf-input"
          readOnly
          value={link}
          size={link.length}
          onFocus={(event) => event.target.select()}
        />
      </label>
      <button type="button" className="btn" onClick={copy}>
        {copied ? 'Link copied' : 'Copy link'}
      </button>
    </>
  )
}

function DecisionActions({ r, busy, run }) {
  const [licenses, setLicenses] = useState(1)
  const [note, setNote] = useState('')
  const approve = (mode) => run({ action: 'approve', mode, licenses: Number(licenses) })

  return (
    <>
      <div className="lf-evaluation-actions">
        <label>
          Licenses
          <input
            className="lf-input"
            type="number"
            min="1"
            value={licenses}
            onChange={(event) => setLicenses(event.target.value)}
          />
        </label>
        {!r.companyHasTrial && (
          <button type="button" className="btn solid" disabled={busy} onClick={() => approve('standard')}>
            Approve
          </button>
        )}
        {r.canJoinTrial && (
          <button type="button" className="btn solid" disabled={busy} onClick={() => approve('standard')}>
            Add to existing evaluation
          </button>
        )}
        {r.companyHasTrial && (
          <button type="button" className="btn" disabled={busy} onClick={() => approve('additional')}>
            Approve additional evaluation
          </button>
        )}
      </div>
      {r.decision !== 'rejected' && (
        <div className="lf-evaluation-actions">
          <label>
            Message in the rejection email (optional)
            <input className="lf-input" value={note} onChange={(event) => setNote(event.target.value)} />
          </label>
          <button type="button" className="btn" disabled={busy} onClick={() => run({ action: 'reject', note })}>
            Reject
          </button>
        </div>
      )}
    </>
  )
}

function ProgressActions({ r, busy, run }) {
  const [demoAt, setDemoAt] = useState('')
  const [link, setLink] = useState('')
  const isCommercial = r.status === 'commercial'

  return (
    <div className="lf-evaluation-actions">
      {!r.trial.demoCompletedAt && (
        <>
          <label>
            Demo date and time (your local time)
            <input
              className="lf-input"
              type="datetime-local"
              value={demoAt}
              onChange={(event) => setDemoAt(event.target.value)}
            />
          </label>
          <button
            type="button"
            className="btn"
            disabled={busy || !demoAt}
            onClick={() => run({ action: 'scheduleDemo', at: new Date(demoAt).getTime() })}>
            {r.trial.demoAt ? 'Change demo date' : 'Save demo date'}
          </button>
          <button type="button" className="btn solid" disabled={busy} onClick={() => run({ action: 'completeDemo' })}>
            Mark demo completed
          </button>
        </>
      )}
      {['demo_completed', 'trial_active'].includes(r.status) && (
        <>
          <label>
            Private link from the trial dashboard
            <input
              className="lf-input"
              type="url"
              value={link}
              placeholder="https://…/i/…"
              onChange={(event) => setLink(event.target.value)}
            />
          </label>
          <button
            type="button"
            className="btn solid"
            disabled={busy || !link}
            onClick={() => run({ action: 'sendLink', link })}>
            Email private link
          </button>
        </>
      )}
      {r.status === 'demo_completed' && (
        <button type="button" className="btn" disabled={busy} onClick={() => run({ action: 'activate' })}>
          Record trial start
        </button>
      )}
      <button
        type="button"
        className="btn"
        disabled={busy}
        onClick={() => run({ action: 'setCommercial', commercial: !isCommercial })}>
        {isCommercial ? 'Undo commercial customer' : 'Mark as commercial customer'}
      </button>
    </div>
  )
}
