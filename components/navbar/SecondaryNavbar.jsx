'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react'
import Brand from '@/components/labflow/Brand'

const links = [
  ['How it works', '/#how-it-works'],
  ['Instruments', '/instruments'],
  ['Pricing', '/pricing'],
]

const resources = [
  ['Product overview', '/product'],
  ['Getting started', '/docs'],
  ['AI agent', '/agents'],
  ['Test protocols', '/protocols'],
  ['Changelog', '/changelog'],
  ['Contact', '/contact'],
]

export default function SecondaryNavbar() {
  const path = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const nav = useRef(null)
  const menuButton = useRef(null)
  const resourcesButton = useRef(null)

  function closeMenus() {
    setExpanded(false)
    setMobileOpen(false)
  }

  useEffect(() => {
    if (!expanded && !mobileOpen) return
    function outside(event) {
      if (!nav.current?.contains(event.target)) closeMenus()
    }
    function escape(event) {
      if (event.key !== 'Escape') return
      if (expanded) {
        setExpanded(false)
        resourcesButton.current?.focus()
      } else {
        closeMenus()
        menuButton.current?.focus()
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [expanded, mobileOpen])

  const renderLink = ([label, href]) => (
    <Link key={href} href={href} onClick={closeMenus} aria-current={path === href ? 'page' : undefined}>
      {label}
    </Link>
  )

  return (
    <header className="lf-header">
      <nav className="lf-nav container" aria-label="Main" ref={nav}>
        <Brand onClick={closeMenus} />
        <button
          type="button"
          className="lf-menu-toggle"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          aria-controls="navigation-links"
          ref={menuButton}
          onClick={() => {
            setExpanded(false)
            setMobileOpen(!mobileOpen)
          }}>
          {mobileOpen ? <X /> : <Menu />}
        </button>
        <div className="lf-links" id="navigation-links" data-open={mobileOpen}>
          {links.map(renderLink)}
          <div
            className="lf-resources"
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setExpanded(false)
            }}>
            <button
              type="button"
              ref={resourcesButton}
              aria-expanded={expanded}
              aria-controls="resource-links"
              onClick={() => setExpanded(!expanded)}>
              Resources <ChevronDown size={15} aria-hidden />
            </button>
            <div className="lf-dropdown" id="resource-links" hidden={!expanded}>
              {resources.map(renderLink)}
            </div>
          </div>
        </div>
        <Link className="btn solid lf-book" href="/request-demo" onClick={closeMenus}>
          Book a demo <ArrowUpRight size={17} aria-hidden />
        </Link>
      </nav>
    </header>
  )
}
