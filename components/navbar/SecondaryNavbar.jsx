import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import Brand from '@/components/labflow/Brand'

export default function SecondaryNavbar({ demoHref = '/request-demo' }) {
  return (
    <header className="lf-header">
      <nav className="lf-nav container" aria-label="Main">
        <Brand />
        <Link className="btn solid lf-book" href={demoHref}>
          Book a demo <ArrowUpRight size={17} aria-hidden />
        </Link>
      </nav>
    </header>
  )
}
