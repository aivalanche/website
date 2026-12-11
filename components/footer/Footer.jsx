import Link from 'next/link'
import Brand from '@/components/labflow/Brand'

const groups = {
  Product: [
    ['Overview', '/product'],
    ['Instruments', '/instruments'],
    ['AI agent', '/agents'],
    ['Test protocols', '/protocols'],
  ],
  Resources: [
    ['Getting started', '/docs'],
    ['Changelog', '/changelog'],
    ['OpenClaw', '/openclaw'],
    ['Sitemap', '/sitemap'],
  ],
  Labflow: [
    ['Pricing', '/pricing'],
    ['Book a demo', '/request-demo'],
    ['Contact', '/contact'],
  ],
}

export default function Footer() {
  return (
    <footer className="lf-footer">
      <div className="container">
        <div className="lf-footer-links">
          <div>
            <Brand />
            <p>AI for electronic test and measurement.</p>
          </div>
          {Object.entries(groups).map(([title, links]) => (
            <div key={title}>
              <h3>{title}</h3>
              {links.map(([label, href]) => (
                <Link key={href} href={href}>
                  {label}
                </Link>
              ))}
            </div>
          ))}
        </div>
        <div className="lf-legal">
          <span>© {new Date().getFullYear()} Labflow</span>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/impressum">Impressum</Link>
        </div>
      </div>
    </footer>
  )
}
