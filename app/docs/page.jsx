import Link from 'next/link'
import Footer from '@/components/footer/Footer'
import SecondaryNavbar from '@/components/navbar/SecondaryNavbar'
import { pageMetadata, breadcrumbSchema } from '../seo'

export const metadata = pageMetadata({
  title: 'Getting started',
  description: 'Plan a guided trial, connect your first instrument and explore deployment options for your team.',
  path: '/docs',
  keywords: [
    'Labflow deployment',
    'enterprise lab automation',
    'air-gapped lab AI',
    'self-hosted lab automation',
    'lab SSO',
    'SCPI cookbook',
    'lab automation rollout',
    'GxP lab software',
  ],
})

const breadcrumb = breadcrumbSchema([
  { name: 'Home', path: '/' },
  { name: 'Docs', path: '/docs' },
])

const quickStart = [
  {
    n: '01',
    h: 'Book a 20-minute call',
    p: 'Bring your instrument models and a test you want to run. We’ll check which connections and drivers you need.',
  },
  {
    n: '02',
    h: 'Prepare your workspace',
    p: 'A Labflow engineer prepares a sandbox tuned to your instruments. No agent code runs on your bench until you say so.',
  },
  {
    n: '03',
    h: 'Connect your first instrument',
    p: 'Share your screen with an engineer, check your instrument settings and run a measurement together.',
  },
  {
    n: '04',
    h: 'Review your first report',
    p: 'Check the plots and raw measurements. Save the test so you can run it again and compare results.',
  },
]

const sections = [
  {
    eyebrow: 'DEPLOYMENT',
    title: 'Setting up a team',
    rows: [
      {
        h: 'Bench audit',
        p: 'A Labflow engineer maps your instruments, transports and adapters, and flags anything we need to validate before pilot.',
        tag: 'week 1',
      },
      {
        h: 'Pilot bench',
        p: 'We deploy Labflow on one bench, paired with one operator. Limited scope, full audit trail.',
        tag: 'week 1',
      },
      {
        h: 'Safety policy',
        p: 'Per-channel ceilings, operator-confirm gates and auto-shutdown predicates — authored with you, signed off by your safety officer.',
        tag: 'safety',
      },
      {
        h: 'Operator training',
        p: 'A 60-minute walkthrough plus a recorded pair on a real run. New operators are productive the same day.',
        tag: 'training',
      },
      {
        h: 'Org rollout',
        p: 'Bay-by-bay rollout with SSO, org-wide safety policy and audit-log integration. Driven by our solutions engineer.',
        tag: 'week 2-4',
      },
    ],
  },
  {
    eyebrow: 'DEPLOYMENT MODES',
    title: 'Where Labflow can run',
    rows: [
      {
        h: 'Managed cloud',
        p: 'We host the control plane; a thin agent talks to your bench over your network. Fastest path to pilot.',
        tag: 'cloud',
      },
      {
        h: 'VPC-isolated',
        p: 'Control plane inside your VPC, no traffic leaves your network perimeter. mTLS end to end.',
        tag: 'vpc',
      },
      {
        h: 'Self-hosted',
        p: 'Full control plane on hardware you operate. Kubernetes or single-node, your choice.',
        tag: 'on-prem',
      },
      {
        h: 'Air-gapped',
        p: 'No outbound network. On-device agent (flow-s) handles tool-calling locally. Common in defense and regulated labs.',
        tag: 'air-gap',
      },
    ],
  },
  {
    eyebrow: 'WHAT YOUR TEAM GETS',
    title: 'After rollout',
    rows: [
      {
        h: 'Protocol DSL',
        p: 'A typed language for the bench — sweeps, captures, measurements, aborts and signed manifests. Authored in plain English with the agent.',
        tag: 'dsl',
      },
      {
        h: 'SCPI cookbook',
        p: 'Per-instrument recipes covering the common bench routines (transfer curves, PSRR sweeps, step responses, burn-ins).',
        tag: 'cookbook',
      },
      {
        h: 'Python SDK',
        p: 'Typed client for notebooks and integration scripts. Plays nicely with PyVISA-based workflows you already have.',
        tag: 'sdk',
      },
      {
        h: 'REST + webhooks',
        p: 'Drive sessions and subscribe to events from your LIMS, MES or ticketing system. OpenAPI 3.1 spec ships in-product.',
        tag: 'integrations',
      },
      {
        h: 'OpenTelemetry export',
        p: 'Traces, metrics and logs piped to your collector — with the hardware events attached.',
        tag: 'observability',
      },
    ],
  },
  {
    eyebrow: 'SECURITY & COMPLIANCE',
    title: 'What your security team will ask',
    rows: [
      {
        h: 'SOC-2 Type II',
        p: 'In progress. Audit collateral and bridge letter available under NDA on request.',
        tag: 'audit',
      },
      {
        h: 'SSO & SCIM',
        p: 'SAML 2.0 and OIDC for SSO, SCIM 2.0 for provisioning. Available on Enterprise.',
        tag: 'identity',
      },
      {
        h: 'Audit log',
        p: 'Every SCPI line, every approval, every retry — timestamped and exportable.',
        tag: 'audit',
      },
      {
        h: 'Data residency',
        p: 'EU and US regions available. Customer data never leaves the chosen region.',
        tag: 'residency',
      },
      {
        h: '21 CFR Part 11 / GxP',
        p: 'Reach out — we have customers in regulated environments and can share our validation collateral.',
        tag: 'regulated',
      },
    ],
  },
]

export default function DocsPage() {
  return (
    <div className="lf-root">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <SecondaryNavbar />

      <section className="lf-page-hero">
        <div className="container">
          <div className="lf-eyebrow">DOCS</div>
          <h1 className="lf-h1">Getting started with Labflow.</h1>
          <p className="lf-lede">
            Start with a guided trial on one bench. A Labflow engineer will help you connect your equipment, run a test
            and review the results.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 6 }}>
            <Link className="btn solid" href="/request-demo">
              Book a demo <span className="arr">→</span>
            </Link>
            <Link className="btn" href="/contact">
              Talk to engineering
            </Link>
          </div>
        </div>
      </section>

      <section className="lf-page">
        <div className="container">
          <div className="lf-eyebrow">QUICKSTART</div>
          <h2 className="lf-h2">Your first measurement</h2>
          <div className="lf-row-list">
            {quickStart.map((step) => (
              <div key={step.n}>
                <div>
                  <h3>{step.h}</h3>
                  <p>{step.p}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      {sections.map((sec, idx) => (
        <section
          key={sec.title}
          className="lf-page"
          style={{
            borderTop: '1px solid var(--line)',
            background: idx % 2 === 0 ? 'var(--bg-2)' : 'var(--bg)',
          }}>
          <div className="container">
            <div className="lf-eyebrow">{sec.eyebrow}</div>
            <h2 className="lf-h2">{sec.title}</h2>

            <div className="lf-row-list" style={{ marginTop: 24 }}>
              {sec.rows.map((r) => (
                <div key={r.h}>
                  <div>
                    <h3>{r.h}</h3>
                    <p>{r.p}</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <span
                      className="mono upp"
                      style={{
                        fontSize: 10,
                        color: 'var(--ink-2)',
                        letterSpacing: '.14em',
                        border: '1px solid var(--line)',
                        padding: '4px 8px',
                      }}>
                      {r.tag}
                    </span>
                    <Link href="/contact">Ask us →</Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      ))}

      <section className="lf-page" style={{ borderTop: '1px solid var(--line)' }}>
        <div className="container">
          <h2 className="lf-h2">Plan your first test</h2>
          <div className="lf-actions">
            <Link className="btn solid" href="/instruments">
              Find an instrument
            </Link>
            <Link className="btn" href="/protocols">
              See test examples
            </Link>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  )
}
