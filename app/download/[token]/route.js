import { NextResponse } from 'next/server'
import { convex } from '@/lib/convex'
import { api } from '@/convex/_generated/api'
import { SITE_URL } from '@/app/seo'
import { downloadsConfigured, hashToken, signedInstallerUrl } from '@/lib/evaluation/download'

export const dynamic = 'force-dynamic'

const redirect = (url) => {
  const response = NextResponse.redirect(url, 302)
  response.headers.set('Cache-Control', 'no-store')
  response.headers.set('Referrer-Policy', 'no-referrer')
  return response
}

/** The personal link from the approval email. */
export async function GET(request, { params }) {
  let allowed = false
  if (downloadsConfigured() && /^[\w-]{32}$/.test(params.token)) {
    try {
      allowed = await convex().query(api.evaluations.canDownload, {
        secret: process.env.EVALUATION_SECRET || '',
        tokenHash: hashToken(params.token),
        now: Date.now(),
      })
    } catch (e) {
      console.error('[evaluation] download check failed:', e?.message)
    }
  }
  return redirect(allowed ? signedInstallerUrl() : `${SITE_URL}/download/unavailable`)
}
