import Link from 'next/link'
import Footer from '@/components/footer/Footer'
import SecondaryNavbar from '@/components/navbar/SecondaryNavbar'

export const metadata = {
  title: 'Download link not available',
  robots: { index: false, follow: false },
}

export default function DownloadUnavailablePage() {
  return (
    <div className="lf-root">
      <SecondaryNavbar />
      <section className="lf-page-hero">
        <div className="container">
          <h1 className="lf-h1 medium">This download link doesn’t work</h1>
          <p className="lf-lede">
            It may have expired or be incomplete. If we approved your request, reply to our email and we’ll send you a
            new link. If you haven’t asked for access yet, fill in the form first.
          </p>
          <p className="lf-get">
            <Link className="btn orange" href="/request-evaluation">
              Request access
            </Link>
          </p>
        </div>
      </section>
      <Footer />
    </div>
  )
}
