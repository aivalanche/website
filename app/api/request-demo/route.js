import { NextResponse } from 'next/server'
import { api } from '@/convex/_generated/api'
import { getIp, hashIp } from '@/lib/clientIp'
import { convex, serverSecret } from '@/lib/convex'
import { readFields } from '@/lib/formInput'
import { escapeHtml, mailTeam } from '@/lib/mailer'

export async function POST(request) {
  const input = await request.json().catch(() => null)
  const fields = readFields(input, { name: 120, companyName: 120, contactNumber: 40, email: 254, message: 5000 })
  if (!fields) return NextResponse.json({ error: 'Invalid request' }, { status: 400 })

  // A database problem must not cost us the request: the email still goes out.
  try {
    const stored = await convex().mutation(api.demoRequests.add, {
      ...fields,
      secret: serverSecret(),
      ipHash: hashIp(getIp(request)),
    })
    if (!stored) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  } catch (e) {
    console.error('[demo] could not store request:', e?.message)
  }

  const { name, companyName, contactNumber, email, message } = fields
  const details = [
    ['Name', name],
    ['Company', companyName],
    ['Phone', contactNumber],
    ['Email', email],
    ['Message', message],
  ]
  try {
    await mailTeam({
      replyTo: email,
      subject: `aivalanche: New Demo Request from ${name} at ${companyName}`,
      text: details.map(([label, value]) => `${label}: ${value}`).join('\n'),
      html: `<h2>New Demo Request</h2>\n${details
        .map(([label, value]) => `<p><strong>${label}:</strong> ${escapeHtml(value).replace(/\n/g, '<br>')}</p>`)
        .join('\n')}`,
    })
  } catch (e) {
    console.error('[demo] email failed:', e?.message)
    return NextResponse.json({ error: 'Request not sent' }, { status: 500 })
  }
  return NextResponse.json({ message: 'Demo request sent' })
}
