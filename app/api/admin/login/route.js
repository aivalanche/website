import { NextResponse } from 'next/server'
import { api } from '@/convex/_generated/api'
import { issueSessionCookie, verifyPassword } from '@/lib/admin/auth'
import { getIp, hashIp } from '@/lib/clientIp'
import { convex, serverSecret } from '@/lib/convex'

export async function POST(request) {
  const body = await request.json().catch(() => null)

  // If the database is down, staff can still sign in; the password is long.
  const allowed = await convex()
    .mutation(api.rateLimits.allowLogin, { secret: serverSecret(), ipHash: hashIp(getIp(request)) })
    .catch((e) => {
      console.error('[admin] sign-in limit not checked:', e?.message)
      return true
    })
  if (!allowed) {
    return NextResponse.json({ error: 'Too many attempts. Try again in 15 minutes.' }, { status: 429 })
  }

  if (!verifyPassword(body?.password)) {
    return NextResponse.json({ error: 'Wrong password' }, { status: 401 })
  }
  await issueSessionCookie()
  return NextResponse.json({ ok: true })
}
