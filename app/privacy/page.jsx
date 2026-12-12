import Footer from '@/components/footer/Footer'
import SecondaryNavbar from '@/components/navbar/SecondaryNavbar'
import getMarkDownData from '@/utils/getMarkDownData'
import ReactMarkdown from 'react-markdown'

export const metadata = {
  title: 'Privacy Policy | Labflow',
  description: 'How Labflow collects, uses and protects your personal information.',
  keywords: ['privacy policy labflow', 'gdpr lab automation', 'instrument data retention'],
  alternates: { canonical: '/privacy' },
  robots: { index: true, follow: true },
}

export default function Privacy() {
  const privacy = getMarkDownData('content/privacy/')
  return (
    <div className="lf-root">
      <SecondaryNavbar />

      <section className="lf-page-hero">
        <div className="container">
          <div className="lf-eyebrow">LEGAL / PRIVACY</div>
          <h1 className="lf-h1 medium">Privacy policy.</h1>
          <p className="lf-lede">How we collect, use and protect your personal information.</p>
        </div>
      </section>

      <section className="lf-page">
        <div className="container">
          <div className="lf-prose">
            {privacy.map((item) => (
              <ReactMarkdown key={item.slug}>{item.content}</ReactMarkdown>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
