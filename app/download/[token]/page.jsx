import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import Footer from '@/components/footer/Footer'
import SecondaryNavbar from '@/components/navbar/SecondaryNavbar'
import { downloadAllowed, downloadsConfigured, installerInfo } from '@/lib/evaluation/download'
import DownloadButton from './DownloadButton'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Download Labflow',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

/** Where the personal link in the approval email leads. */
export default async function DownloadPage({ params }) {
  const { token } = await params
  const [allowed, installer] = await Promise.all([
    downloadAllowed(token),
    downloadsConfigured() ? installerInfo() : null,
  ])
  if (!allowed) redirect('/download/unavailable')

  // People often open the email on a phone, where the installer is of no use.
  const onWindows = /Windows NT/.test((await headers()).get('user-agent') || '')

  const details = [
    installer.version && `version ${installer.version}`,
    installer.megabytes && `${installer.megabytes} MB`,
  ]
    .filter(Boolean)
    .join(', ')

  return (
    <div className="lf-root">
      <SecondaryNavbar />
      <section className="lf-page-hero">
        <div className="container">
          <h1 className="lf-h1 medium">Download Labflow</h1>
          <p className="lf-lede">
            Labflow for Windows{details && ` (${details})`}. Please have it installed and open before your live demo.
          </p>
          {!onWindows && (
            <p className="lf-lede">
              <strong>This device does not run Windows.</strong> Open the link from our email on the Windows PC where
              you want to use Labflow.
            </p>
          )}
          <DownloadButton action={`/download/${token}/file`} quiet={!onWindows} />
        </div>
      </section>

      <section className="lf-page">
        <div className="container">
          <div className="lf-prose">
            <h2 style={{ marginTop: 0 }}>After the download</h2>
            <ol style={{ listStyle: 'decimal' }}>
              <li>
                Open the file <code>{installer.fileName}</code> from your browser’s downloads.
              </li>
              <li>
                The installer is not signed yet, so your browser or Windows may show a warning. In the browser, choose
                to keep the file. If Windows shows “Windows protected your PC”, choose <strong>More info</strong> and
                then <strong>Run anyway</strong>.
              </li>
              <li>Follow the installer. Labflow opens when it has finished.</li>
              <li>Labflow needs your own AI key, for example from Anthropic.</li>
            </ol>
            <p>
              If you do not have an AI key, or if anything does not work, reply to our email or write to{' '}
              <a href="mailto:support@tree-eqs.com">support@tree-eqs.com</a> before the demo.
            </p>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  )
}
