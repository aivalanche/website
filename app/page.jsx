import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Plus } from 'lucide-react'
import SecondaryNavbar from '@/components/navbar/SecondaryNavbar'
import Footer from '@/components/footer/Footer'
import WaitlistEmailForm from '@/components/labflow/WaitlistEmailForm'
import ScopeExample from '@/components/labflow/ScopeExample'
import Walkthrough from '@/components/labflow/Walkthrough'
import DemoButton from '@/components/labflow/DemoButton'
import { faqSchema } from './faq-schema'
import { productSchema } from './product-schema'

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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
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
              <Link className="btn orange" href="#early-access">
                Get early access <ArrowRight size={19} aria-hidden />
              </Link>
              <DemoButton />
            </div>
          </div>
          <ScopeExample />
        </div>
      </section>

      <section className="lf-compatibility" aria-label="Instrument brands">
        <div className="container">
          <Link href="/instruments">
            Works with <ArrowUpRight size={15} aria-hidden />
          </Link>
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
            <Link href="/contact">
              Ask the team <ArrowUpRight size={17} aria-hidden />
            </Link>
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

      <section className="lf-access" id="early-access">
        <div className="container">
          <div>
            <div className="lf-eyebrow">Early access</div>
            <h2 className="lf-section-title">Try Labflow on your bench.</h2>
            <p>Join the waitlist and we’ll email you when a spot opens up.</p>
          </div>
          <WaitlistEmailForm />
        </div>
      </section>

      <Footer />
    </div>
  )
}
