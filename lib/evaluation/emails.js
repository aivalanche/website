import nodemailer from 'nodemailer'
import { convex } from '@/lib/convex'
import { api } from '@/convex/_generated/api'
import { SITE_URL } from '@/app/seo'
import { RECEIVED_MESSAGE, REPEAT_MESSAGE } from './options'

const SUPPORT_EMAIL = 'support@aivalanche.de'

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

const formatDate = (ms) =>
  new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'Europe/Berlin' }).format(new Date(ms))

const installStep = () =>
  process.env.EVALUATION_INSTALL_URL
    ? { label: 'Install LabFlow', url: process.env.EVALUATION_INSTALL_URL }
    : 'We will send you the installation instructions before the demo.'

/** Each template is a subject plus a list of paragraphs; a paragraph is text or a { label, url } link. */
const templates = {
  received: () => ({ subject: 'We received your LabFlow evaluation request', body: [RECEIVED_MESSAGE] }),

  repeat: () => ({ subject: 'We received your LabFlow evaluation request', body: [REPEAT_MESSAGE] }),

  approved: () => ({
    subject: 'Your LabFlow evaluation is approved: book your live demo',
    body: [
      'Your LabFlow evaluation has been approved. Please book your mandatory one-hour live demo with the Tree-Eqs team. Your two-week evaluation will start when LabFlow is first activated.',
      process.env.EVALUATION_BOOKING_URL
        ? { label: 'Book your live demo', url: process.env.EVALUATION_BOOKING_URL }
        : 'We will contact you to arrange a time. You can also reply to this email with times that suit you.',
      'The demo is hands-on: you follow along in LabFlow while we show you the workflow. Please have LabFlow installed and open before it starts.',
      installStep(),
    ],
  }),

  joined: ({ id, trial }) => ({
    subject: "You have been added to your company's LabFlow evaluation",
    body: [
      'Your request has been approved. Your company already has a LabFlow evaluation, so we have added you to it. Everyone on it shares the same start and end dates.',
      trial.startedAt
        ? `The evaluation ends on ${formatDate(trial.expiresAt)}.`
        : 'The two weeks start when someone from your company first activates LabFlow.',
      ...(trial.demoCompletedAt
        ? [`Your evaluation ID: ${id}`]
        : [
            'A one-hour live demo with the Tree-Eqs team is required before activation. We will contact you with the details.',
          ]),
    ],
  }),

  ready: ({ id, trial }) => ({
    subject: 'Your LabFlow evaluation is ready',
    body: [
      `Your company's live demo is complete and your LabFlow evaluation is now available. The two weeks start when LabFlow is first activated, and everyone on your company's evaluation shares the same dates.`,
      `Your evaluation ID: ${id}`,
      ...(trial.licenses > 1 ? [`Licenses approved for your company: ${trial.licenses}`] : []),
      ...(process.env.EVALUATION_INSTALL_URL ? [installStep()] : []),
      'If you need help activating LabFlow, reply to this email.',
    ],
  }),

  rejected: ({ note }) => ({
    subject: 'Your LabFlow evaluation request',
    body: [
      'Thank you for your interest in LabFlow. We are unable to approve your evaluation request at this time.',
      ...(note ? [note] : []),
      'If you have any questions, reply to this email.',
    ],
  }),
}

export function renderEmail(template, data) {
  const { subject, body } = templates[template](data)
  const greeting = `Hi ${data.firstName},`
  const signature = 'The Tree-Eqs team'
  const paragraph = (inner) => `<p style="margin:0 0 16px">${inner}</p>`
  return {
    subject,
    text: [greeting, ...body.map((p) => (p.url ? `${p.label}: ${p.url}` : p)), signature].join('\n\n'),
    html: `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#141412;max-width:560px">
${[
  escapeHtml(greeting),
  ...body.map((p) =>
    p.url
      ? `<a href="${escapeHtml(p.url)}" style="color:#b93200;font-weight:bold">${escapeHtml(p.label)}</a>`
      : escapeHtml(p).replace(/\n/g, '<br>'),
  ),
  escapeHtml(signature),
]
  .map(paragraph)
  .join('\n')}
</div>`,
  }
}

async function send(message) {
  const port = parseInt(process.env.SMTP_PORT || '465')
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'email-smtp.us-east-1.amazonaws.com',
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  })
  if (!process.env.SMTP_FROM_EMAIL) throw new Error('SMTP_FROM_EMAIL is not set')
  await transporter.sendMail({ from: process.env.SMTP_FROM_EMAIL, ...message })
}

/**
 * Emails one applicant and records the result on their registration, so a
 * failed email shows up in the admin area. Returns whether it was sent.
 */
export async function emailApplicant(id, template, extra = {}) {
  const secret = process.env.EVALUATION_SECRET
  const client = convex()
  let error
  try {
    const person = await client.query(api.evaluations.recipient, { secret, id })
    await send({ to: person.email, replyTo: SUPPORT_EMAIL, ...renderEmail(template, { ...person, ...extra }) })
  } catch (e) {
    error = (e?.message || 'Unknown error').slice(0, 300)
    console.error(`[evaluation] ${template} email failed:`, error)
  }
  await client
    .mutation(api.evaluations.recordEmail, { secret, id, template, ok: !error, error })
    .catch((e) => console.error('[evaluation] could not record email:', e?.message))
  return !error
}

export async function notifyTeam(registration, { needsReview }) {
  const to = process.env.ADMIN_NOTIFY_EMAIL
  if (!to) throw new Error('ADMIN_NOTIFY_EMAIL is not set')
  const name = `${registration.firstName} ${registration.lastName}`
  await send({
    to,
    replyTo: registration.email,
    subject: `LabFlow evaluation request: ${registration.companyName}${needsReview ? ' (needs review)' : ''}`,
    text: [
      `${name}, ${registration.jobTitle} (${registration.department})`,
      registration.email,
      `${registration.companyName}, ${registration.website}, ${registration.country}`,
      registration.wantsExtraLicenses
        ? `Asks for extra licenses: ${registration.extraLicensesNote || 'no details given'}`
        : '',
      needsReview ? 'Needs review before approval.' : "This looks like the company's first evaluation.",
      `${SITE_URL}/admin/evaluations`,
    ]
      .filter(Boolean)
      .join('\n'),
  })
}
