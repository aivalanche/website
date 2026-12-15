import crypto from 'crypto'
import { NextResponse } from 'next/server'
import { convex } from '@/lib/convex'
import { api } from '@/convex/_generated/api'

/**
 * Called by LabFlow's activation server, never by the desktop app itself: the
 * key would be readable inside an installed program.
 *
 *   POST /api/evaluations/activate
 *   Authorization: Bearer <EVALUATION_ACTIVATION_KEY>
 *   { "evaluationId": "<ID from the applicant's email>" }
 */
function hasKey(request) {
  const expected = process.env.EVALUATION_ACTIVATION_KEY
  if (!expected || expected.length < 32) return false
  const digest = (value) => crypto.createHash('sha256').update(value).digest()
  return crypto.timingSafeEqual(digest(request.headers.get('authorization') || ''), digest(`Bearer ${expected}`))
}

export async function POST(request) {
  if (!hasKey(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const body = await request.json().catch(() => null)
  if (typeof body?.evaluationId !== 'string') {
    return NextResponse.json({ error: 'evaluationId required' }, { status: 400 })
  }
  try {
    const result = await convex().mutation(api.evaluations.activate, {
      secret: process.env.EVALUATION_SECRET || '',
      id: body.evaluationId,
    })
    return NextResponse.json(result, { status: result.allowed ? 200 : 403 })
  } catch (e) {
    console.error('[evaluation] activation failed:', e?.message)
    return NextResponse.json({ error: 'Activation failed' }, { status: 500 })
  }
}
