import type * as React from 'react'
import { BuyMeACoffee } from '@/components/layout/BuyMeACoffee'
import { FeedbackButton } from '@/components/layout/FeedbackButton'
import { InstallButton } from '@/components/layout/InstallButton'
import { Link } from '@/components/ui/link'
import { NAV_ITEMS } from '@/constants/navigation'
import { AWOIAF_URL, CC_BY_NC_SA_URL, CC_BY_SA_URL, LICENSE_URL, SOURCE_CODE_URL } from '@/constants/support'

const linkClass = 'rounded-sm hover:text-primary focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none'

const External: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className={`${linkClass} underline-offset-4 hover:underline`}>
    {children}
  </a>
)

const Column: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className }) => (
  <div className={className}>
    <h2 className="small-caps mb-3 font-display text-sm tracking-normal text-ink">{title}</h2>
    <ul className="space-y-2">{children}</ul>
  </div>
)

export const SiteFooter: React.FC = () => (
  <footer className="mt-24 border-t border-gold/30 bg-card/40 pb-[env(safe-area-inset-bottom)] text-sm text-muted-foreground">
    <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
      <div className="col-span-2 space-y-4 lg:col-span-1">
        <img
          src="/wordmark-320.webp"
          srcSet="/wordmark-320.webp 1x, /wordmark-640.webp 2x"
          alt="Weirwood"
          width={160}
          height={32}
          className="wordmark h-8 w-auto"
          loading="lazy"
        />
        <p className="max-w-sm">An illustrated guide to George R. R. Martin&rsquo;s world of Ice and Fire, based on the books.</p>
        <p className="max-w-sm">Weirwood is free and has no ads. If you enjoy it, you can help keep it going.</p>
        <div className="flex flex-wrap gap-3">
          <BuyMeACoffee />
          <FeedbackButton />
          <InstallButton />
        </div>
      </div>

      <nav aria-label="Footer">
        <Column title="Explore">
          {NAV_ITEMS.filter((item) => item.to !== '/about').map((item) => (
            <li key={item.to}>
              <Link to={item.to} className={linkClass}>
                {item.label}
              </Link>
            </li>
          ))}
        </Column>
      </nav>

      <Column title="Project">
        <li>
          <Link to="/about" className={linkClass}>
            About Weirwood
          </Link>
        </li>
        <li>
          <Link to="/about#credits" className={linkClass}>
            Credits and sources
          </Link>
        </li>
        <li>
          <External href={SOURCE_CODE_URL}>Source code on GitHub</External>
        </li>
        <li>
          <External href={LICENSE_URL}>Licence</External>
        </li>
      </Column>

      <Column title="Sources and art" className="col-span-2 lg:col-span-1">
        <li>
          Facts from the books, gathered with help from <External href={AWOIAF_URL}>A Wiki of Ice and Fire</External> (
          <External href={CC_BY_SA_URL}>CC BY-SA 3.0</External>)
        </li>
        <li>House arms by the wiki&rsquo;s heraldry artists (CC BY-SA 3.0)</li>
        <li>
          Map coasts from the wiki&rsquo;s Known World map by Abjiklam (CC BY-SA 3.0); places, rivers and roads from the
          speculative world map by cadaei, theMountainGoat and Tear (<External href={CC_BY_NC_SA_URL}>CC BY-NC-SA 3.0</External>)
        </li>
        <li>Character portraits are AI-generated for Weirwood</li>
        <li>Dragon and sword drawings are original to Weirwood</li>
      </Column>
    </div>

    <div className="border-t border-gold/20">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs sm:px-6 md:flex-row md:items-center md:justify-between">
        <p>&copy; {new Date().getFullYear()} Tomer Chermesh. An unofficial fan project.</p>
        <p>
          Not affiliated with George R. R. Martin or HBO. The books are canon; details found only in the TV series are marked
          &ldquo;TV only&rdquo;.
        </p>
      </div>
    </div>
  </footer>
)
