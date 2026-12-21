import { NextResponse } from 'next/server'
import { SITE_URL } from '@/app/seo'
import { downloadAllowed, signedInstallerUrl } from '@/lib/evaluation/download'

export const dynamic = 'force-dynamic'

/**
 * The button on the download page. It is a POST so that only a person's click
 * reaches the installer: mail filters open the links in an email, and one that
 * found a program behind a link would hold the email back.
 */
export async function POST(request, { params }) {
  const allowed = await downloadAllowed((await params).token)
  const response = NextResponse.redirect(allowed ? signedInstallerUrl() : `${SITE_URL}/download/unavailable`, 303)
  response.headers.set('Cache-Control', 'no-store')
  response.headers.set('Referrer-Policy', 'no-referrer')
  return response
}
