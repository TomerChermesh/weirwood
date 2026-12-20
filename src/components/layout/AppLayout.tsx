import { MenuIcon, MoonIcon, SunIcon, XIcon } from 'lucide-react'
import { useState } from 'react'
import type * as React from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { NAV_ITEMS } from '@/constants/navigation'
import { useTheme } from '@/hooks/use-theme'
import { cn } from '@/utils/cn'

const Brand: React.FC = () => (
  <Link to="/" className="group flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
    <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
      <circle cx="16" cy="16" r="15" fill="var(--bark)" stroke="var(--gold)" strokeWidth="1.5" />
      <path d="M16 27 V14 M16 18 L10 12 M16 16 L22 10 M16 21 L21 17" stroke="#8f877a" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <g fill="var(--weirwood)">
        <circle cx="10" cy="10" r="3.2" />
        <circle cx="22" cy="8.5" r="3.4" />
        <circle cx="16" cy="7" r="3" />
        <circle cx="22" cy="15" r="2.6" />
        <circle cx="9" cy="15" r="2.4" />
      </g>
    </svg>
    <span className="font-decorative text-xl font-bold tracking-wider text-ink transition-colors group-hover:text-primary">Weirwood</span>
  </Link>
)

const ThemeToggle: React.FC = () => {
  const { theme, toggle } = useTheme()
  const dark = theme === 'dark'
  return (
    <Button variant="ghost" size="icon" onClick={toggle} aria-label={dark ? 'Switch to parchment (light) theme' : 'Switch to night (dark) theme'}>
      {dark ? <SunIcon aria-hidden /> : <MoonIcon aria-hidden />}
    </Button>
  )
}

export const AppLayout: React.FC = () => {
  const location = useLocation()
  // The menu belongs to the page it was opened on, so navigating closes it without an effect.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === location.pathname
  const setOpen = (fn: (open: boolean) => boolean) => setOpenOn(fn(open) ? location.pathname : null)

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-gold/30 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Brand />
          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'rounded-md px-3 py-2 font-display text-sm font-semibold tracking-wider uppercase transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
                    isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
            <ThemeToggle />
          </nav>
          <div className="flex items-center md:hidden">
            <ThemeToggle />
            <Button variant="ghost" size="icon" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen((v) => !v)} aria-label={open ? 'Close menu' : 'Open menu'}>
              {open ? <XIcon aria-hidden /> : <MenuIcon aria-hidden />}
            </Button>
          </div>
        </div>
        {open && (
          <nav id="mobile-nav" aria-label="Main" className="border-t border-gold/30 px-4 py-2 md:hidden">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn('block rounded-md px-3 py-2.5 font-display text-sm font-semibold tracking-wider uppercase', isActive ? 'text-primary' : 'text-foreground')
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>

      <main id="main" className="flex-1">
        <Outlet />
      </main>

      <footer className="mt-24 border-t border-gold/30 bg-card/40">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 text-sm text-muted-foreground sm:px-6 md:grid-cols-[1fr_auto]">
          <div className="space-y-2">
            <p>
              <span className="font-display text-ink">Weirwood</span> is an unofficial fan chronicle of George R. R. Martin&rsquo;s{' '}
              <i>A Song of Ice and Fire</i>. The books are the canon; material found only in the TV series is marked as such.
            </p>
            <p>
              Facts are drawn from the books with help from{' '}
              <a className="text-primary underline-offset-4 hover:underline" href="https://awoiaf.westeros.org" target="_blank" rel="noopener noreferrer">
                A Wiki of Ice and Fire
              </a>{' '}
              (CC BY-SA). House arms are fan-drawn by the wiki&rsquo;s heraldry artists and used under CC BY-SA 3.0.{' '}
              <Link to="/about" className="text-primary underline-offset-4 hover:underline">
                Credits &amp; sources
              </Link>
              .
            </p>
          </div>
          <p className="self-end font-display text-xs tracking-widest uppercase">What is dead may never die</p>
        </div>
      </footer>
      <ScrollRestoration />
    </div>
  )
}
