import Link from 'next/link'
import Footer from '@/components/footer/Footer'
import SecondaryNavbar from '@/components/navbar/SecondaryNavbar'
import { pageMetadata, breadcrumbSchema } from '../seo'
import { productSchema } from '../product-schema'

export const metadata = pageMetadata({
  title: 'Pricing',
  description:
    'Compare the free one-week Trial and custom Enterprise plan. Contact us to arrange a guided trial or discuss pricing for your lab.',
  path: '/pricing',
  keywords: [
    'Labflow pricing',
    'AI lab automation pricing',
    'instrument control software pricing',
    'self-hosted lab automation',
    'air-gapped lab AI',
  ],
})

const breadcrumb = breadcrumbSchema([
  { name: 'Home', path: '/' },
  { name: 'Pricing', path: '/pricing' },
])

const pricingOffers = {
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: 'Labflow',
  description: 'AI agent for electronic test and measurement.',
  brand: { '@type': 'Brand', name: 'Labflow' },
  offers: productSchema.offers,
}

const tiers = [
  {
    name: 'Trial',
    price: 'Free',
    sub: '1 week · no card required',
    blurb:
      'A one-week guided evaluation on a single bench. A Labflow engineer pairs with you to validate it on real instruments before you commit.',
    items: [
      '1 bench, up to 6 instruments',
      '1 operator seat',
      'All drivers, all transports',
      'Natural-language protocols',
      'Signed reports — PDF / HTML / MD',
      'Engineer-led onboarding',
    ],
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    sub: 'air-gapped or hybrid',
    blurb: 'For regulated and air-gapped labs. Self-hosted control plane, on-device agent, custom driver SLAs.',
    items: [
      'Self-hosted or VPC-isolated',
      'On-device agent (flow-s) for air-gap',
      'Custom drivers within 1 week',
      'SOC-2 / 21 CFR Part 11 collateral',
      'Named solutions architect',
      '24×7 support · 1-hour response',
    ],
  },
]

const matrix = [
  ['Discovery (GPIB / USBTMC / LAN / Serial)', '✓', '✓'],
  ['All drivers, all vendors', '✓', '✓'],
  ['Natural-language protocols', '✓', '✓'],
  ['Signed reports', '✓', '✓'],
  ['Multiple benches in parallel', '—', '✓'],
  ['SSO + SCIM', '—', '✓'],
  ['Org-wide safety policy', '—', '✓'],
  ['Audit log + OpenTelemetry', '—', '✓'],
  ['Self-hosted control plane', '—', '✓'],
  ['Air-gapped on-device agent', '—', '✓'],
  ['Custom drivers · 1-week SLA', '—', '✓'],
  ['24×7 support', '—', '✓'],
]

const faq = [
  {
    q: 'Do you charge per instrument?',
    a: 'We charge per bench. Enterprise includes unlimited instruments. The trial covers up to six instruments on one bench.',
  },
  {
    q: 'What counts as a bench?',
    a: 'A bench is a physical workstation with one operator at a time. If two people are running protocols simultaneously, that&apos;s two benches.',
  },
  {
    q: 'Is the agent runtime metered?',
    a: 'The trial includes 500 agent-minutes. Enterprise usage is unmetered.',
  },
  {
    q: 'Can I bring my own model?',
    a: 'On Enterprise, yes. You can route the planner to Claude, Anthropic-hosted, OpenAI, or your own on-prem inference. Tool-calling stays in Labflow.',
  },
  {
    q: 'What happens to my data?',
    a: 'It stays in your control plane. We don&apos;t train on customer data, and on Enterprise the inference can be fully on-device.',
  },
  {
    q: 'How does the free trial work?',
    a: 'Contact us to arrange a free week on one bench. A Labflow engineer will help you get started and answer questions throughout the week. No credit card is required.',
  },
]

export default function PricingPage() {
  return (
    <div className="lf-root">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingOffers) }} />
      <SecondaryNavbar />

      <section className="lf-page-hero">
        <div className="container">
          <div className="lf-eyebrow">PRICING</div>
          <h1 className="lf-h1">Pricing by test bench.</h1>
          <p className="lf-lede">
            Start with a free week on one bench. A Labflow engineer will help you run your first test.
          </p>
        </div>
      </section>

      <section className="lf-page">
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))',
              gap: 0,
              borderTop: '1px solid var(--line)',
              borderLeft: '1px solid var(--line)',
            }}>
            {tiers.map((t) => (
              <div
                key={t.name}
                style={{
                  borderRight: '1px solid var(--line)',
                  borderBottom: '1px solid var(--line)',
                  padding: '28px 28px 32px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 16,
                }}>
                <h3
                  style={{
                    fontSize: 32,
                    margin: 0,
                    letterSpacing: '-.03em',
                    fontWeight: 600,
                  }}>
                  {t.name}
                </h3>
                <div>
                  <span style={{ fontSize: 48, fontWeight: 800, letterSpacing: '-.03em' }}>{t.price}</span>
                  <div
                    className="mono upp"
                    style={{
                      fontSize: 12,
                      letterSpacing: '.035em',
                      color: 'var(--ink-2)',
                      marginTop: 4,
                    }}
                    dangerouslySetInnerHTML={{ __html: t.sub }}
                  />
                </div>
                <p
                  style={{
                    fontSize: 16,
                    lineHeight: 1.6,
                    color: 'var(--ink-2)',
                  }}>
                  {t.blurb}
                </p>
                <ul
                  style={{
                    listStyle: 'none',
                    padding: 0,
                    margin: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}>
                  {t.items.map((it) => (
                    <li key={it} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 15 }}>
                      <span
                        style={{
                          width: 7,
                          height: 7,
                          background: 'var(--orange)',
                          display: 'inline-block',
                          marginTop: 6,
                          flexShrink: 0,
                        }}
                      />
                      <span>{it}</span>
                    </li>
                  ))}
                </ul>
                <div style={{ marginTop: 'auto', paddingTop: 12 }}>
                  <Link className="btn solid" href="/contact">
                    Contact us <span className="arr">→</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="lf-page" style={{ borderTop: '1px solid var(--line)', background: 'var(--bg-2)' }}>
        <div className="container">
          <div className="lf-eyebrow">FEATURE MATRIX</div>
          <h2 className="lf-h2">Compare plans</h2>

          <div
            style={{
              marginTop: 24,
              border: '1px solid var(--line)',
              background: 'var(--bg)',
              overflowX: 'auto',
              WebkitOverflowScrolling: 'touch',
            }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 2fr) minmax(60px, 1fr) minmax(100px, 1fr)',
                borderBottom: '1px solid var(--line)',
                fontFamily: 'var(--font-jetbrains-mono)',
                fontSize: 10,
                letterSpacing: '.14em',
                textTransform: 'uppercase',
                color: 'var(--ink-2)',
              }}>
              <div style={{ padding: '14px clamp(8px, 2vw, 18px)', overflowWrap: 'anywhere' }}>Capability</div>
              {tiers.map(({ name }) => (
                <div
                  key={name}
                  style={{ padding: '14px 10px', borderLeft: '1px solid var(--line)', textAlign: 'center' }}>
                  {name}
                </div>
              ))}
            </div>
            {matrix.map(([cap, ...values]) => (
              <div
                key={cap}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(0, 2fr) minmax(60px, 1fr) minmax(100px, 1fr)',
                  borderBottom: '1px solid var(--line)',
                  fontSize: 15,
                }}>
                <div style={{ padding: '14px clamp(8px, 2vw, 18px)', overflowWrap: 'anywhere' }}>{cap}</div>
                {values.map((value, index) => (
                  <div
                    key={tiers[index].name}
                    style={{
                      padding: '14px 10px',
                      borderLeft: '1px solid var(--line)',
                      textAlign: 'center',
                      color: value === '✓' ? 'var(--good)' : 'var(--ink-3)',
                    }}>
                    {value}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="lf-page" style={{ borderTop: '1px solid var(--line)' }}>
        <div className="container">
          <div className="lf-eyebrow">FAQ</div>
          <h2 className="lf-h2">Billing questions</h2>

          <div className="lf-grid-2" style={{ marginTop: 24 }}>
            {faq.map((f) => (
              <div key={f.q} className="lf-card">
                <h3>{f.q}</h3>
                <p dangerouslySetInnerHTML={{ __html: f.a }} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
