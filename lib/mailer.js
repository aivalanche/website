import nodemailer from 'nodemailer'

/** Use this for everything a visitor typed that goes into an HTML email. */
export const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

/** Sends through AWS SES. SMTP_USER is an access key id, never a sender address. */
export function mailer() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM_EMAIL } = process.env
  if (!SMTP_USER || !SMTP_PASS || !SMTP_FROM_EMAIL)
    throw new Error('SMTP_USER, SMTP_PASS or SMTP_FROM_EMAIL is not set')
  const port = parseInt(SMTP_PORT || '465')
  return nodemailer.createTransport(
    {
      host: SMTP_HOST || 'email-smtp.us-east-1.amazonaws.com',
      port,
      secure: port === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
      disableFileAccess: true,
      disableUrlAccess: true,
    },
    { from: { name: 'Tree-Eqs', address: SMTP_FROM_EMAIL } },
  )
}

/** Tells the team about something a visitor sent. */
export async function mailTeam(message) {
  const to = process.env.ADMIN_NOTIFY_EMAIL
  if (!to) throw new Error('ADMIN_NOTIFY_EMAIL is not set')
  await mailer().sendMail({ to, ...message })
}
