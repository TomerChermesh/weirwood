import { useEffect } from 'react'
import type * as React from 'react'
import { useLocation } from 'react-router-dom'
import { SectionHeading } from '@/components/decor/Ornament'
import { BuyMeACoffee } from '@/components/layout/BuyMeACoffee'
import { FeedbackButton } from '@/components/layout/FeedbackButton'
import { PageContainer } from '@/components/lore/chips'
import { Card } from '@/components/ui/misc'
import { Link } from '@/components/ui/link'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { useSources } from '@/hooks/use-lore'
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'
import { scrollToId } from '@/utils/scroll'

const ExternalLink: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary underline-offset-4 hover:underline">
    {children}
  </a>
)

export const AboutPage: React.FC = () => {
  useDocumentTitle('About')
  const sources = useSources()
  const { hash } = useLocation()
  const reduced = usePrefersReducedMotion()

  // Links such as /about#credits land on their section once the page has its content (DOM only, no state).
  useEffect(() => {
    if (hash && sources.isSuccess) scrollToId(hash.slice(1), { smooth: !reduced })
  }, [hash, sources.isSuccess, reduced])

  return (
    <PageContainer className="max-w-3xl">
      <SectionHeading as="h1" title="About Weirwood" />

      <div className="mt-10 space-y-6 text-lg">
        <p className="drop-cap">
          Weirwood is an unofficial, non-commercial fan project about George R. R. Martin&rsquo;s world of Ice and Fire. It tells the
          history of Westeros and Essos through its houses, people, dragons and swords, on a single timeline counted from
          Aegon&rsquo;s Conquest.
        </p>

        <h2 className="pt-4 text-2xl">The canon</h2>
        <p>
          The books are the source of truth: the five novels of <i>A Song of Ice and Fire</i>, the Tales of Dunk and Egg,{' '}
          <i>Fire &amp; Blood</i>, <i>The World of Ice &amp; Fire</i> and the novellas. The TV series are a secondary source. Anything that
          exists only on screen is marked <b>TV only</b> and kept apart from book facts. Where a date is uncertain, it is marked
          &ldquo;c.&rdquo; (circa).
        </p>

        <h2 className="pt-4 text-2xl">The works</h2>
        <Card className="p-5">
          <ul className="grid gap-x-6 gap-y-1 text-base sm:grid-cols-2">
            {(sources.data ?? []).map((s) => (
              <li key={s.code}>
                <i>{s.title}</i>
                {s.published_year && <span className="text-muted-foreground"> ({s.published_year})</span>}
              </li>
            ))}
          </ul>
        </Card>

        <h2 id="credits" className="scroll-mt-24 pt-4 text-2xl">
          Credits
        </h2>
        <ul className="list-disc space-y-3 ps-6">
          <li>
            Dates, family ties, titles and battle participants were gathered with the help of{' '}
            <ExternalLink href="https://awoiaf.westeros.org">A Wiki of Ice and Fire</ExternalLink>, whose content is licensed{' '}
            <ExternalLink href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</ExternalLink>. Every entry links back to its wiki
            page. Chronicle summaries are written for Weirwood.
          </li>
          <li>
            House coats of arms are fan-drawn SVGs by the wiki&rsquo;s heraldry artists (among them Abjiklam, Lord Evermore and Robot
            Baratheon), used under CC BY-SA 3.0. The full per-file list is in <code>public/sigils/ATTRIBUTION.md</code> in the source code.
          </li>
          <li>
            Character portraits are AI-generated for Weirwood. They follow the books&rsquo; descriptions, not the TV series, and belong to
            the project. Characters without one show a placeholder.
          </li>
          <li>
            The <Link to="/map" className="underline hover:text-primary">map</Link> combines two fan-made maps. Coasts and islands come from
            the Known World map by Abjiklam on A Wiki of Ice and Fire (
            <ExternalLink href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</ExternalLink>). Places, rivers, roads, forests,
            mountains and region names come from &ldquo;A Song of Ice and Fire Speculative World Map&rdquo; by cadaei, theMountainGoat and
            Tear (<ExternalLink href="https://creativecommons.org/licenses/by-nc-sa/3.0/">CC BY-NC-SA 3.0</ExternalLink>). We bent the second
            map to fit the coasts of the first, simplified both and moved a few places onto land; the map data in the source code stays
            under those licences. Character journeys are written for Weirwood.
          </li>
          <li>The Weirwood emblem belongs to the project. The sword and dragon drawings are original illustrations made for it.</li>
        </ul>
        <p className="text-base text-muted-foreground">
          A Song of Ice and Fire and all related names are the property of George R. R. Martin. Game of Thrones and House of the Dragon are
          trademarks of Home Box Office, Inc. This site is not affiliated with either.
        </p>

        <h2 id="spoilers" className="scroll-mt-24 pt-4 text-2xl">
          Spoiler shield
        </h2>
        <p>
          Use the shield at the top of the page to choose the last book you have finished. Details first revealed in later books
          are hidden on character and house pages, on the timeline and on the map&rsquo;s journeys: deaths, summaries, titles and events. You can still show any
          of them with one click.
        </p>
        <p>
          Events are dated by the books they come from. For the deaths of main characters we note the book that reveals them; for
          everyone else a death in 299 AC stays hidden until <i>A Storm of Swords</i>, and a death in 300 AC until{' '}
          <i>A Dance with Dragons</i>. So something may stay hidden a little longer than needed, but it should not show too early.
          The setting is saved in your browser only.
        </p>

        <h2 id="support" className="scroll-mt-24 pt-4 text-2xl">
          Support Weirwood
        </h2>
        <p>
          Weirwood is made by Tomer Chermesh. It is free and has no ads. If you enjoy it, you can buy him a coffee.
        </p>
        <BuyMeACoffee />

        <h2 id="feedback" className="scroll-mt-24 pt-4 text-2xl">
          Feedback
        </h2>
        <p>Spotted a wrong date, a missing character or something that doesn&rsquo;t work? Send a note and it will be looked at.</p>
        <FeedbackButton />
      </div>
    </PageContainer>
  )
}
