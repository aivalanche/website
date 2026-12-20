import nodemailer from 'nodemailer'
import { convex } from '@/lib/convex'
import { api } from '@/convex/_generated/api'
import { SITE_URL } from '@/app/seo'
import { downloadsConfigured, newDownloadLink } from './download'
import { RECEIVED_MESSAGE, REPEAT_MESSAGE } from './options'

const SUPPORT_EMAIL = 'support@tree-eqs.com'

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

const formatDate = (ms) =>
  new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'Europe/Berlin' }).format(new Date(ms))

const downloadSteps = (download) =>
  download
    ? [
        { label: 'Download Labflow', url: download.url },
        `This link is personal and works until ${formatDate(download.expiresAt)}. It opens a page with the download and the steps to install it. Labflow needs your own AI key, for example from Anthropic. If you do not have one, reply to this email before the demo.`,
      ]
    : ['We will send you the download link before the demo.']

/** Each template is a subject plus a list of paragraphs; a paragraph is text or a { label, url } link. */
const templates = {
  received: () => ({ subject: 'We received your Labflow evaluation request', body: [RECEIVED_MESSAGE] }),

  repeat: () => ({ subject: 'We received your Labflow evaluation request', body: [REPEAT_MESSAGE] }),

  approved: ({ download }) => ({
    subject: 'Your Labflow evaluation is approved: book your live demo',
    body: [
      'Your Labflow evaluation has been approved. Please book your mandatory one-hour live demo with the Tree-Eqs team.',
      process.env.EVALUATION_BOOKING_URL
        ? { label: 'Book your live demo', url: process.env.EVALUATION_BOOKING_URL }
        : 'We will contact you to arrange a time. You can also reply to this email with times that suit you.',
      'The demo is hands-on: you follow along in Labflow while we show you the workflow. Please have it installed and open on a Windows PC before the demo starts.',
      ...downloadSteps(download),
      'After the demo, we will send you a private link that starts your evaluation in the Labflow you have installed. Your two weeks start then.',
    ],
  }),

  joined: ({ trial, download }) => ({
    subject: "You have been added to your company's Labflow evaluation",
    body: [
      'Your request has been approved. Your company already has a Labflow evaluation, so we have added you to it. Everyone on it shares the same start and end dates.',
      ...(trial.startedAt ? [`The evaluation ends on ${formatDate(trial.expiresAt)}.`] : []),
      ...(trial.demoCompletedAt
        ? ['We will send you a private link that starts your evaluation.']
        : [
            'A one-hour live demo with the Tree-Eqs team comes first. We will contact you with the details. Please have Labflow installed and open before it starts.',
            ...downloadSteps(download),
          ]),
    ],
  }),

  access: ({ link, trial }) => ({
    subject: 'Your Labflow evaluation is ready',
    body: [
      'Thank you for joining the live demo. Your evaluation starts from your private link:',
      { label: 'Start your evaluation', url: link },
      'Open the link on the Windows PC where Labflow is installed and choose “Start the trial in Labflow”. Labflow restarts with AI access included, so you no longer need your own key. Your settings and results stay as they are.',
      trial.startedAt
        ? `Your company's evaluation ends on ${formatDate(trial.expiresAt)}.`
        : "The two weeks start when Labflow first opens with the trial, and everyone on your company's evaluation shares the same dates.",
      'Please use the link within seven days. It is only for you and works on one Windows PC. If Labflow is not installed on that PC, the page offers an installer instead. Do not rename that file.',
      'If you need help, reply to this email.',
    ],
  }),

  rejected: ({ note }) => ({
    subject: 'Your Labflow evaluation request',
    body: [
      'Thank you for your interest in Labflow. We are unable to approve your evaluation request at this time.',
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
  await transporter.sendMail({ from: { name: 'Tree-Eqs', address: process.env.SMTP_FROM_EMAIL }, ...message })
}

/**
 * Emails one applicant and records the result on their registration, so a
 * failed email shows up in the admin area. Returns whether it was sent, and
 * the download link if the email has one: we store only its hash, so this is
 * the one moment the admin area can show it.
 */
export async function emailApplicant(id, template, extra = {}) {
  const secret = process.env.EVALUATION_SECRET
  const client = convex()
  let error
  let download
  try {
    const person = await client.query(api.evaluations.recipient, { secret, id })
    const needsDownload = template === 'approved' || (template === 'joined' && !person.trial.demoCompletedAt)
    if (needsDownload && downloadsConfigured()) {
      download = newDownloadLink()
      const { tokenHash, expiresAt } = download
      await client.mutation(api.evaluations.setDownload, { secret, id, tokenHash, expiresAt })
    }
    await send({
      to: person.email,
      replyTo: SUPPORT_EMAIL,
      ...renderEmail(template, { ...person, ...extra, download }),
    })
  } catch (e) {
    error = (e?.message || 'Unknown error').slice(0, 300)
    console.error(`[evaluation] ${template} email failed:`, error)
  }
  await client
    .mutation(api.evaluations.recordEmail, { secret, id, template, ok: !error, error })
    .catch((e) => console.error('[evaluation] could not record email:', e?.message))
  return { ok: !error, downloadUrl: download?.url }
}

export async function notifyTeam(registration, { needsReview }) {
  const to = process.env.ADMIN_NOTIFY_EMAIL
  if (!to) throw new Error('ADMIN_NOTIFY_EMAIL is not set')
  const name = `${registration.firstName} ${registration.lastName}`
  await send({
    to,
    replyTo: registration.email,
    subject: `Labflow evaluation request: ${registration.companyName}${needsReview ? ' (needs review)' : ''}`,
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
