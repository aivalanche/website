import { NextResponse } from 'next/server'
import { api } from '@/convex/_generated/api'
import { isAuthed } from '@/lib/admin/auth'
import { convex, serverSecret } from '@/lib/convex'
import { mailer } from '@/lib/mailer'

export async function POST(request) {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const input = await request.json().catch(() => null)
  const { to, subject, body: html, mode } = input || {}
  if (typeof subject !== 'string' || typeof html !== 'string' || !subject || !html) {
    return NextResponse.json({ error: 'subject and body required' }, { status: 400 })
  }

  const client = convex()
  const secret = serverSecret()

  // Resolve recipient list.
  let recipients
  if (mode === 'broadcast-waitlist') {
    try {
      recipients = (await client.query(api.waitlist.list, { secret })).map((entry) => entry.email)
    } catch (e) {
      return NextResponse.json({ error: 'Could not load waitlist: ' + e?.message }, { status: 500 })
    }
  } else {
    if (!to || typeof to !== 'string') {
      return NextResponse.json({ error: 'to required for single send' }, { status: 400 })
    }
    recipients = [to]
  }
  if (recipients.length === 0) {
    return NextResponse.json({ error: 'No recipients resolved' }, { status: 400 })
  }

  let transporter
  try {
    transporter = mailer()
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }

  const successful = []
  const failed = []
  for (const recipient of recipients) {
    let error
    try {
      await transporter.sendMail({ to: recipient, subject, html })
      successful.push(recipient)
    } catch (e) {
      error = e?.message || 'Unknown error'
      failed.push({ recipient, error })
    }
    // A failed audit-log write must not look like a failed send.
    await client
      .mutation(api.emails.record, {
        secret,
        to: recipient,
        subject,
        body: html,
        success: !error,
        error,
        audienceSize: recipients.length,
        sentBy: 'admin',
      })
      .catch((e) => console.error('[admin] could not record email:', e?.message))
  }

  return NextResponse.json({ sent: successful.length, failed, recipients: successful })
}
