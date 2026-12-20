import type * as React from 'react'
import { SectionHeading } from '@/components/decor/Ornament'
import { PageContainer } from '@/components/lore/chips'
import { Card } from '@/components/ui/misc'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { useSources } from '@/hooks/use-lore'

const ExternalLink: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary underline-offset-4 hover:underline">
    {children}
  </a>
)

export const AboutPage: React.FC = () => {
  useDocumentTitle('About')
  const sources = useSources()

  return (
    <PageContainer className="max-w-3xl">
      <SectionHeading as="h1" eyebrow="About this chronicle" title="Of Maesters and Sources" />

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
          exists only on screen is marked <b>TV only</b> and kept apart from book facts. Where the maesters themselves disagree, dates are
          marked &ldquo;c.&rdquo; (circa).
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
            Character portraits were painted for Weirwood with AI image tools, following the books&rsquo; descriptions rather than the
            TV series, and belong to the project. Characters without one show a placeholder.
          </li>
          <li>The Weirwood emblem belongs to the project. The sword and dragon drawings are original illustrations made for it.</li>
        </ul>
        <p className="text-base text-muted-foreground">
          A Song of Ice and Fire and all related names are the property of George R. R. Martin. Game of Thrones and House of the Dragon are
          trademarks of Home Box Office, Inc. This site is not affiliated with either.
        </p>
      </div>
    </PageContainer>
  )
}
