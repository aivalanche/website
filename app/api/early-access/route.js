import { NextResponse } from 'next/server'
import { api } from '@/convex/_generated/api'
import { getIp, hashIp } from '@/lib/clientIp'
import { convex, serverSecret } from '@/lib/convex'
import { readFields } from '@/lib/formInput'
import { escapeHtml, mailTeam } from '@/lib/mailer'

/**
 * Waitlist signup. It succeeds if the database or the notification email took
 * it. The answer never says whether an address was already on the list.
 */
export async function POST(request) {
  const input = await request.json().catch(() => null)
  const fields = readFields(input, { email: 254 })
  if (!fields) return NextResponse.json({ error: 'Invalid email' }, { status: 400 })
  const { email } = fields
  const locale = /^[a-z]{2}$/.test(input.locale) ? input.locale : 'en'

  let stored = false
  try {
    stored = await convex().mutation(api.waitlist.add, {
      email,
      locale,
      secret: serverSecret(),
      ipHash: hashIp(getIp(request)),
    })
    if (!stored) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  } catch (e) {
    console.error('[waitlist] could not store signup:', e?.message)
  }

  try {
    await mailTeam({
      replyTo: email,
      subject: `New Tree-Eqs waitlist signup: ${email}`,
      html: `<p><strong>Email:</strong> ${escapeHtml(email)}</p>
<p><strong>Locale:</strong> ${locale}</p>
<p><strong>Database:</strong> ${stored ? 'stored' : 'not stored'}</p>`,
    })
  } catch (e) {
    console.error('[waitlist] email failed:', e?.message)
    if (!stored) return NextResponse.json({ error: 'Signup not saved' }, { status: 500 })
  }
  return NextResponse.json({ message: 'Successfully registered' })
}
