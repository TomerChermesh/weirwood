import { MenuIcon, MoonIcon, SunIcon, XIcon } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import type * as React from 'react'
import { Outlet, ScrollRestoration, useLocation, useNavigation, useNavigationType } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Link, NavLink } from '@/components/ui/link'
import { NAV_ITEMS } from '@/constants/navigation'
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'
import { useTheme } from '@/hooks/use-theme'
import { cn } from '@/utils/cn'
import { isLinkNavigation } from '@/utils/navigation'

const Brand: React.FC = () => (
  <Link to="/" className="group flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/50" aria-label="Weirwood - home">
    <img
      src="/logo-96.webp"
      srcSet="/logo-96.webp 1x, /logo-192.webp 2x"
      alt=""
      width={36}
      height={36}
      className="size-9 transition-transform duration-500 group-hover:rotate-[-6deg] group-hover:scale-105 motion-reduce:transition-none"
      style={{ viewTransitionName: 'site-logo' }}
    />
    <img
      src="/wordmark-320.webp"
      srcSet="/wordmark-320.webp 1x, /wordmark-640.webp 2x"
      alt=""
      width={142}
      height={28}
      // The letters sit above the flourish, so nudge the image down to line the letters up with the emblem's centre.
      className="wordmark hidden h-7 w-auto translate-y-[4px] sm:block"
    />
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
  const navigationType = useNavigationType()
  const loading = useNavigation().state !== 'idle'
  const reduced = usePrefersReducedMotion()
  // The menu belongs to the page it was opened on, so navigating closes it without an effect.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === location.pathname
  const setOpen = (fn: (open: boolean) => boolean) => setOpenOn(fn(open) ? location.pathname : null)

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">
        Skip to content
      </a>
      <header style={{ viewTransitionName: 'site-header' }} className="sticky top-0 z-40 border-b border-gold/30 bg-background/85 pt-[env(safe-area-inset-top)] ps-[env(safe-area-inset-left)] pe-[env(safe-area-inset-right)] backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Brand />
          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'relative rounded-md px-2.5 py-2 font-display text-[0.8rem] font-semibold tracking-[5px] uppercase transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
                    isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-underline"
                        className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-primary"
                        transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    )}
                  </>
                )}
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
        {/* A raven's-flight progress line while the next page's records are fetched. */}
        <AnimatePresence>
          {loading && (
            <motion.div
              role="progressbar"
              aria-label="Loading page"
              className="absolute inset-x-0 -bottom-px h-0.5 origin-left bg-gradient-to-r from-primary via-gold to-primary"
              initial={{ scaleX: 0, opacity: 1 }}
              animate={{ scaleX: 0.85, transition: { duration: reduced ? 0 : 2.4, ease: 'easeOut' } }}
              exit={{ scaleX: 1, opacity: 0, transition: { duration: 0.25 } }}
            />
          )}
        </AnimatePresence>
        <AnimatePresence initial={false}>
        {open && (
          <motion.nav
            id="mobile-nav"
            aria-label="Main"
            className="overflow-hidden border-t border-gold/30 px-4 md:hidden"
            initial={reduced ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduced ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            <div className="py-2">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn('block rounded-md px-3 py-2.5 font-display text-sm font-semibold tracking-[6px] uppercase', isActive ? 'text-primary' : 'text-foreground')
                }
              >
                {item.label}
              </NavLink>
            ))}
            </div>
          </motion.nav>
        )}
        </AnimatePresence>
      </header>

      <main id="main" className="flex-1">
        {/* Link clicks animate through the View Transitions API; this covers the browser's back/forward buttons. */}
        <motion.div
          key={location.pathname}
          initial={reduced || navigationType !== 'POP' || isLinkNavigation() ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        >
          <Outlet />
        </motion.div>
      </main>

      <footer className="mt-24 border-t border-gold/30 bg-card/40 pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 text-sm text-muted-foreground sm:px-6 md:grid-cols-[1fr_auto]">
          <div className="space-y-2">
            <img src="/wordmark-320.webp" srcSet="/wordmark-320.webp 1x, /wordmark-640.webp 2x" alt="Weirwood" width={160} height={32} className="wordmark mb-3 h-8 w-auto" loading="lazy" />
            <p>
              Weirwood is an unofficial fan chronicle of George R. R. Martin&rsquo;s{' '}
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
          <p className="brand-caps self-end text-xs text-ivory/70">Winter is coming</p>
        </div>
      </footer>
      <ScrollRestoration />
    </div>
  )
}
