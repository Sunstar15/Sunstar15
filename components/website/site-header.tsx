"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { Menu, X, ArrowUpRight } from "lucide-react"
import { ADULLAM_EVENT, SITE } from "@/lib/site"

const links = [
  ["Home", "/"],
  ["About", "/about"],
  ["Programmes", "/programs"],
  ["Events", "/events"],
  ["Messages", "/messages"],
  ["Gallery", "/gallery"],
  ["Contact", "/contact"],
] as const

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  return (
    <header className="site-header">
      <div className="topline">
        <span>{SITE.name.toUpperCase()}</span>
        <span>{SITE.declaration}</span>
        <a href={SITE.youtube} target="_blank" rel="noreferrer">
          WATCH A MESSAGE <ArrowUpRight size={13} />
        </a>
      </div>
      <div className="nav-wrap">
        <Link href="/" className="brand" aria-label={`${SITE.name} home`}>
          <img src={SITE.logo} alt={SITE.name} />
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map(([label, href]) => (
            <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </nav>
        <Link href={ADULLAM_EVENT.path} className="nav-cta">
          Register for Adullam <ArrowUpRight size={15} />
        </Link>
        <button
          type="button"
          className="menu-toggle"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <nav id="mobile-navigation" className="mobile-nav" aria-label="Mobile navigation">
          {links.map(([label, href]) => (
            <Link onClick={() => setOpen(false)} key={href} href={href}>
              {label}
            </Link>
          ))}
          <Link onClick={() => setOpen(false)} href={ADULLAM_EVENT.path} className="mobile-cta">
            Register for Adullam <ArrowUpRight size={16} />
          </Link>
        </nav>
      )}
    </header>
  )
}
