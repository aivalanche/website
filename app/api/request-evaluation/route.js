import { NextResponse } from 'next/server'
import { convex } from '@/lib/convex'
import { api } from '@/convex/_generated/api'
import { getIp, hashIp } from '@/lib/clientIp'
import { emailApplicant, notifyTeam } from '@/lib/evaluation/emails'
import { CONSENT_VERSION, RECEIVED_MESSAGE, REPEAT_MESSAGE } from '@/lib/evaluation/options'
import { parseRegistration } from '@/lib/evaluation/validate'

export async function POST(request) {
  let input
  try {
    input = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid body' }, { status: 400 })
  }

  // Hidden field that people never see. Bots fill it in; let them think it worked.
  if (input?.fax) return NextResponse.json({ message: RECEIVED_MESSAGE })

  const { errors, value } = parseRegistration(input)
  if (errors) return NextResponse.json({ errors }, { status: 400 })

  let result
  try {
    result = await convex().mutation(api.evaluations.register, {
      ...value,
      secret: process.env.EVALUATION_SECRET || '',
      ipHash: hashIp(getIp(request)),
      consentVersion: CONSENT_VERSION,
    })
  } catch (e) {
    console.error('[evaluation] registration failed:', e?.message)
    return NextResponse.json({ error: 'Registration not saved' }, { status: 500 })
  }

  if (result.outcome === 'rate_limited') {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  // The request is saved at this point, so a mail problem must not look like a failed submission.
  if (result.outcome === 'created') {
    await Promise.all([
      emailApplicant(result.id, result.companyHadTrial ? 'repeat' : 'received'),
      notifyTeam(value, result).catch((e) => console.error('[evaluation] team email failed:', e?.message)),
    ])
  }
  return NextResponse.json({ message: result.companyHadTrial ? REPEAT_MESSAGE : RECEIVED_MESSAGE })
}
