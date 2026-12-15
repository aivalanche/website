import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import Brand from '@/components/labflow/Brand'

export default function Footer({ demoHref = '/request-demo' }) {
  return (
    <footer className="lf-footer">
      <div className="container">
        <div className="lf-footer-links">
          <div>
            <Brand />
            <p>AI for electronic test and measurement.</p>
          </div>
          <div className="lf-footer-actions">
            <Link className="btn" href="/request-evaluation">
              Request evaluation
            </Link>
            <Link className="btn orange" href={demoHref}>
              Book a demo <ArrowUpRight size={17} aria-hidden />
            </Link>
          </div>
        </div>
        <div className="lf-legal">
          <span>© {new Date().getFullYear()} Tree-Eqs</span>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/impressum">Impressum</Link>
        </div>
      </div>
    </footer>
  )
}
