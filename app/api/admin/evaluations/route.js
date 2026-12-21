import { NextResponse } from 'next/server'
import { ConvexError } from 'convex/values'
import { isAuthed } from '@/lib/admin/auth'
import { convex, serverSecret } from '@/lib/convex'
import { api } from '@/convex/_generated/api'
import { emailApplicant } from '@/lib/evaluation/emails'

const actions = {
  approve: ({ mode, licenses }) => [api.evaluations.approve, { mode, licenses }],
  reject: () => [api.evaluations.reject, {}],
  link: ({ companyId }) => [api.evaluations.linkCompany, { companyId }],
  scheduleDemo: ({ at }) => [api.evaluations.scheduleDemo, { at }],
  completeDemo: () => [api.evaluations.completeDemo, {}],
  activate: () => [api.evaluations.activate, {}],
  setCommercial: ({ commercial }) => [api.evaluations.setCommercial, { commercial }],
}
const ACTIVATION_ERRORS = {
  not_approved: 'Approve this request first.',
  demo_required: 'The live demo must be completed first.',
  trial_completed: 'This evaluation has already ended.',
}
// The access email is not here: it contains a private link that we do not store.
const RESENDABLE = ['received', 'repeat', 'approved', 'joined', 'rejected']
const TRIAL_LINK = /^https:\/\/[^\s/]+\/i\/[a-f0-9]{32}$/

export async function POST(request) {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json().catch(() => null)
  const { action, id } = body || {}
  if (typeof id !== 'string') return NextResponse.json({ error: 'id required' }, { status: 400 })
  const secret = serverSecret()

  if (action === 'resend' && RESENDABLE.includes(body.template)) {
    const { ok, downloadUrl } = await emailApplicant(id, body.template)
    return NextResponse.json({ sent: ok ? 1 : 0, failed: ok ? 0 : 1, downloadUrl })
  }
  if (action === 'sendLink') {
    const link = typeof body.link === 'string' ? body.link.trim() : ''
    if (!TRIAL_LINK.test(link)) {
      return NextResponse.json({ error: 'Paste the complete private link from the trial dashboard.' }, { status: 400 })
    }
    const person = await convex()
      .query(api.evaluations.recipient, { secret, id })
      .catch(() => null)
    if (!person?.trial?.demoCompletedAt) {
      return NextResponse.json({ error: 'The live demo must be completed first.' }, { status: 409 })
    }
    const { ok } = await emailApplicant(id, 'access', { link })
    return NextResponse.json({ sent: ok ? 1 : 0, failed: ok ? 0 : 1 })
  }
  if (!Object.hasOwn(actions, action)) return NextResponse.json({ error: 'Unknown action' }, { status: 400 })

  try {
    const client = convex()
    const [fn, args] = actions[action](body)
    const result = await client.mutation(fn, { ...args, secret, id })
    if (result?.allowed === false) {
      return NextResponse.json({ error: ACTIVATION_ERRORS[result.reason] || 'Could not activate.' }, { status: 409 })
    }
    if (!result?.notify) return NextResponse.json({ sent: 0, failed: 0 })

    const note = typeof body.note === 'string' ? body.note.trim().slice(0, 1000) : ''
    const emails = await Promise.all(result.notify.map((person) => emailApplicant(person, result.template, { note })))
    const sent = emails.filter((email) => email.ok).length
    // Each of these actions emails only the person it was applied to.
    return NextResponse.json({ sent, failed: emails.length - sent, downloadUrl: emails[0]?.downloadUrl })
  } catch (e) {
    if (e instanceof ConvexError) return NextResponse.json({ error: e.data }, { status: 409 })
    console.error('[evaluation] admin action failed:', e?.message)
    return NextResponse.json({ error: 'Could not save that change.' }, { status: 500 })
  }
}
