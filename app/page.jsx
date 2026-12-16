import Link from 'next/link'
import { ArrowRight, Download, Plus } from 'lucide-react'
import SecondaryNavbar from '@/components/navbar/SecondaryNavbar'
import Footer from '@/components/footer/Footer'
import ScopeExample from '@/components/labflow/ScopeExample'
import Walkthrough from '@/components/labflow/Walkthrough'
import DemoButton from '@/components/labflow/DemoButton'
import { faqSchema } from './faq-schema'

const brands = [
  ['keysight', 'Keysight Technologies', 136],
  ['tektronix', 'Tektronix', 140],
  ['keithley', 'Keithley', 124],
  ['rohde', 'Rohde & Schwarz', 165],
  ['fluke', 'Fluke', 116],
  ['ni', 'National Instruments', 54],
]

export default function HomePage() {
  return (
    <div className="lf-root">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <SecondaryNavbar />

      <section className="lf-hero">
        <div className="container">
          <div className="lf-intro">
            <div className="lf-eyebrow">
              <svg width="35" height="18" viewBox="0 0 35 18" fill="none" aria-hidden>
                <path
                  d="M0 9H5L8 4L12 14L16 1L20 17L24 5L27 12L29 9H35"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              </svg>
              AI for test &amp; measurement
            </div>
            <h1>
              Talk to your
              <br />
              instruments<span>.</span>
            </h1>
            <p>
              Describe your experiment in plain English. Labflow runs the test on your instruments, plots the data, and
              writes the report.
            </p>
            <div className="lf-actions">
              <Link className="btn orange" href="/request-demo">
                Book a demo <ArrowRight size={19} aria-hidden />
              </Link>
              <DemoButton />
            </div>
            <Link className="lf-get" href="/request-evaluation">
              <Download size={18} aria-hidden /> Download Labflow for Windows
            </Link>
          </div>
          <ScopeExample />
        </div>
      </section>

      <section className="lf-compatibility" aria-label="Instrument brands">
        <div className="container">
          <span>Works with</span>
          <div className="lf-brands">
            {brands.map(([file, label, width]) => (
              <img key={file} src={`/images/vendors/${file}.svg`} alt={label} width={width} />
            ))}
          </div>
        </div>
      </section>

      <Walkthrough />

      <section className="lf-faq">
        <div className="container">
          <div>
            <div className="lf-eyebrow">FAQ</div>
            <h2 className="lf-section-title">Common questions</h2>
          </div>
          <div>
            {faqSchema.mainEntity.map(({ name, acceptedAnswer }) => (
              <details key={name}>
                <summary>
                  {name} <Plus size={21} aria-hidden />
                </summary>
                <p>{acceptedAnswer.text}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
