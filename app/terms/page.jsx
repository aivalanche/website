import Footer from '@/components/footer/Footer'
import SecondaryNavbar from '@/components/navbar/SecondaryNavbar'

export const metadata = {
  title: 'Terms of Service',
  description: 'Terms and conditions governing the use of Labflow products and services.',
  alternates: { canonical: '/terms' },
}

export default function TermsPage() {
  return (
    <div className="lf-root">
      <SecondaryNavbar />

      <section className="lf-page-hero">
        <div className="container">
          <div className="lf-eyebrow">LEGAL / TERMS</div>
          <h1 className="lf-h1 medium">Terms of service.</h1>
          <p className="lf-lede">
            The rules of engagement for the Labflow platform — what we promise, what we expect, and what happens at the
            edges. Plain English.
          </p>
        </div>
      </section>

      <section className="lf-page">
        <div className="container">
          <div className="lf-prose">
            <p>
              These terms govern the use of Labflow, a product of Tree-Eqs, our web properties and connected services.
              By using the platform you agree to comply with applicable laws and to operate the platform responsibly —
              particularly when controlling laboratory equipment.
            </p>
            <h2>Acceptable use</h2>
            <p>
              You retain full control of and responsibility for the instruments connected to Labflow. Operators are
              expected to keep safety policies, compliance limits and dual-sign rules enabled for production benches.
            </p>
            <h2>Data &amp; logs</h2>
            <p>
              Your chats, tests and results are stored on your own computer, and you are responsible for backing them
              up. The <a href="/privacy">privacy policy</a> explains what we process.
            </p>
            <h2>Free evaluations</h2>
            <p>
              Each company can have one free two-week evaluation after we approve its request. A one-hour live demo with
              our team comes first. The two weeks start when the app is first opened from the private link we send you,
              and everyone from your company shares the same dates. Further evaluations and licenses need our approval.
              Private links are for the person we send them to.
            </p>
            <h2>Liability</h2>
            <p>
              Labflow is provided on an &quot;as is&quot; basis during beta. We are not liable for indirect or
              consequential damages arising from instrument operation; the operator remains the responsible party for
              equipment safety at all times.
            </p>
            <h2>Contact</h2>
            <p>
              For support or legal questions, reach us at <a href="mailto:support@tree-eqs.com">support@tree-eqs.com</a>
              .
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
