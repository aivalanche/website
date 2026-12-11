import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import BenchPreview from './BenchPreview'
import Footer from '@/components/footer/Footer'
import SecondaryNavbar from '@/components/navbar/SecondaryNavbar'
import { breadcrumbSchema } from '@/app/seo'
import DemoButton from './DemoButton'

export default function FeaturePage({ label, path, title, description, image, alt, children }) {
  const breadcrumb = breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: label, path },
  ])

  return (
    <div className="lf-root">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <SecondaryNavbar />
      <section className="lf-page-hero">
        <div className="lf-feature container">
          <div>
            <div className="lf-eyebrow">{label}</div>
            <h1 className="lf-h1 medium">{title}</h1>
            <p className="lf-lede">{description}</p>
            <div className="lf-actions">
              <Link className="btn orange" href="/request-demo">
                Book a demo <ArrowUpRight size={17} aria-hidden />
              </Link>
              <DemoButton />
            </div>
          </div>
          <BenchPreview image={image} alt={alt} />
        </div>
      </section>
      {children}
      <Footer />
    </div>
  )
}
