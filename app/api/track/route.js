import { NextResponse } from 'next/server'
import { api } from '@/convex/_generated/api'
import { getIp, hashIp } from '@/lib/clientIp'
import { convex, serverSecret } from '@/lib/convex'

function prefixIp(ip) {
  // IPv4 /24 (truncate last octet) or IPv6 first 4 groups.
  if (ip.includes(':')) {
    return ip.split(':').slice(0, 4).join(':') + '::/64'
  }
  const parts = ip.split('.')
  if (parts.length !== 4) return 'unknown'
  return `${parts[0]}.${parts[1]}.${parts[2]}.0/24`
}

const isPath = (value) => typeof value === 'string' && /^\/[\w\-./]{0,199}$/.test(value)
const size = (value) => (Number.isFinite(value) ? Math.max(0, Math.min(100000, value)) : 0)
const share = (value) => Math.max(0, Math.min(1, value))

export async function POST(request) {
  const body = await request.json().catch(() => null)
  if (!isPath(body?.path)) return NextResponse.json({ error: 'Bad path' }, { status: 400 })

  const { type, path } = body
  const sessionId = typeof body.sessionId === 'string' ? body.sessionId.slice(0, 64) : 'anon'
  const ip = getIp(request)
  const common = { secret: serverSecret(), ipHash: hashIp(ip), path, sessionId }
  const header = (name, max) => request.headers.get(name)?.slice(0, max)

  try {
    if (type === 'page') {
      await convex().mutation(api.visitors.record, {
        ...common,
        ipPrefix: prefixIp(ip),
        userAgent: header('user-agent', 400),
        referer: header('referer', 400),
        country: header('cloudfront-viewer-country', 10),
        city: header('cloudfront-viewer-city', 100),
      })
    } else if (type === 'click' && Number.isFinite(body.x) && Number.isFinite(body.y)) {
      await convex().mutation(api.clicks.record, {
        ...common,
        x: share(body.x),
        y: share(body.y),
        viewportWidth: size(body.viewportWidth),
        viewportHeight: size(body.viewportHeight),
        pageHeight: size(body.pageHeight),
      })
    } else {
      return NextResponse.json({ error: 'Bad event' }, { status: 400 })
    }
  } catch (e) {
    // Tracking must never disturb a visitor, so the answer is the same.
    console.error('[track] failed:', e?.message)
  }
  return new NextResponse(null, { status: 204 })
}
