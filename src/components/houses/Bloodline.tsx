import { ArrowRightIcon, SearchIcon } from 'lucide-react'
import { LayoutGroup, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import type * as React from 'react'
import { useSearchParams } from 'react-router-dom'
import { Portrait } from '@/components/characters/Portrait'
import { Input } from '@/components/ui/misc'
import { Link } from '@/components/ui/link'
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'
import { useSpoilerShield } from '@/hooks/use-spoiler-shield'
import { bloodline, foldAncestors, keyFigures } from '@/lib/family-tree'
import { transitionName } from '@/lib/navigation'
import { isHidden, shieldedLifespan } from '@/lib/spoilers'
import type { CharacterSummary } from '@/types/lore'
import { cn } from '@/utils/cn'

interface NodeProps {
  person: CharacterSummary
  onFocus: (person: CharacterSummary) => void
  className?: string
}

/** A relative in the chart: pressing it re-centres the chart on them. */
const ChartNode: React.FC<NodeProps> = ({ person, onFocus, className }) => {
  const reduced = usePrefersReducedMotion()
  const { readUpTo } = useSpoilerShield()
  return (
    <motion.button
      type="button"
      layoutId={reduced ? undefined : `bloodline-${person.id}`}
      onClick={() => onFocus(person)}
      aria-label={`Centre the chart on ${person.name}`}
      className={cn(
        'flex w-52 items-center gap-2 rounded-lg border border-gold/30 bg-card/80 p-1.5 text-start transition-colors hover:border-gold hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none',
        className,
      )}
    >
      <Portrait character={person} size="sm" className="w-9" />
      <span className="min-w-0">
        <span className="block font-display text-sm leading-tight font-semibold text-ink">{person.name}</span>
        <span className="block text-xs text-muted-foreground">{shieldedLifespan(person, readUpTo)}</span>
      </span>
    </motion.button>
  )
}

/** A short vertical line joining one generation to the next. */
const Stem: React.FC<{ className?: string }> = ({ className }) => <span className={cn('mx-auto block h-6 w-px bg-gold/60', className)} aria-hidden />

const Row: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div role="group" aria-label={label}>
    <p className="small-caps mb-2 text-center font-display text-xs text-muted-foreground">{label}</p>
    <div className="flex flex-wrap justify-center gap-2">{children}</div>
  </div>
)

export interface BloodlineProps {
  members: CharacterSummary[]
  houseName: string
}

/**
 * The house's people around one person at a time: key figures to start from, then a chart of the chosen
 * person's direct line, siblings and children. Any relative can be pressed to move the chart to them.
 */
export const BloodlineExplorer: React.FC<BloodlineProps> = ({ members, houseName }) => {
  const reduced = usePrefersReducedMotion()
  const { readUpTo } = useSpoilerShield()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [unfoldedFor, setUnfoldedFor] = useState<number | null>(null)

  const figures = useMemo(() => keyFigures(members), [members])
  const focusSlug = params.get('member')
  const focus = members.find((m) => m.slug === focusSlug) ?? figures[0] ?? null
  const line = useMemo(() => (focus ? bloodline(members, focus.id) : null), [members, focus])
  if (!focus || !line) return null

  const choose = (person: CharacterSummary) => {
    const next = new URLSearchParams(params)
    next.set('member', person.slug)
    setParams(next, { replace: true, preventScrollReset: true })
  }

  const find = (value: string) => {
    setQuery(value)
    const match = members.find((m) => m.name.toLowerCase() === value.trim().toLowerCase())
    if (match) {
      choose(match)
      setQuery('')
    }
  }

  const folded = foldAncestors(line.ancestors)
  const unfolded = unfoldedFor === focus.id
  const shownAncestors = unfolded || folded.hidden === 0 ? line.ancestors : null
  const older = line.siblings.filter((s) => (s.birth_year ?? Infinity) <= (focus.birth_year ?? Infinity))
  const younger = line.siblings.filter((s) => !older.includes(s))

  return (
    <div className="space-y-8">
      {figures.length > 1 && (
        <div role="group" aria-label={`Key figures of ${houseName}`}>
          <p className="small-caps mb-3 font-display text-sm text-muted-foreground">Key figures</p>
          <ul className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2">
            {figures.map((f) => (
              <li key={f.id}>
                <button
                  type="button"
                  onClick={() => choose(f)}
                  aria-pressed={f.id === focus.id}
                  className={cn(
                    'group flex w-20 flex-col items-center gap-1.5 rounded-lg p-1.5 text-center outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
                    f.id === focus.id && 'bg-accent/60',
                  )}
                >
                  <Portrait
                    character={f}
                    size="md"
                    className={cn('w-16 transition-transform group-hover:-translate-y-0.5', f.id === focus.id && 'ring-2 ring-primary ring-offset-2 ring-offset-background')}
                  />
                  <span className="text-xs leading-tight text-muted-foreground group-hover:text-primary">{f.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <label className="relative block max-w-sm">
        <span className="sr-only">Find someone in {houseName}</span>
        <SearchIcon className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          type="search"
          list="bloodline-members"
          value={query}
          onChange={(e) => find(e.target.value)}
          placeholder={`Find anyone in ${houseName}…`}
          className="ps-9"
        />
        <datalist id="bloodline-members">
          {members.map((m) => (
            <option key={m.id} value={m.name} />
          ))}
        </datalist>
      </label>

      <LayoutGroup>
        <section aria-label={`Bloodline of ${focus.name}`} aria-live="polite" className="rounded-xl border border-gold/30 bg-card/40 px-3 py-6 sm:px-6">
          {line.ancestors.length > 0 && (
            <>
              <div role="group" aria-label="Direct line" className="flex flex-col items-center">
                {(shownAncestors ?? folded.start).map((a) => (
                  <div key={a.id} className="flex flex-col items-center">
                    <ChartNode person={a} onFocus={choose} />
                    <Stem className="h-4" />
                  </div>
                ))}
                {!shownAncestors && (
                  <>
                    <button
                      type="button"
                      onClick={() => setUnfoldedFor(focus.id)}
                      className="rounded-full border border-dashed border-gold/60 px-3 py-1 font-display text-xs text-muted-foreground hover:text-primary focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                    >
                      {folded.hidden} more generations
                    </button>
                    <Stem className="h-4" />
                    {folded.end.map((a) => (
                      <div key={a.id} className="flex flex-col items-center">
                        <ChartNode person={a} onFocus={choose} />
                        <Stem className="h-4" />
                      </div>
                    ))}
                  </>
                )}
              </div>
            </>
          )}

          <div className="grid items-center gap-4 sm:grid-cols-[1fr_auto_1fr]">
            <div role="group" aria-label={older.length ? 'Older siblings' : undefined} className="order-2 flex flex-wrap justify-center gap-2 sm:order-none sm:flex-col sm:items-end">
              {older.map((s) => (
                <ChartNode key={s.id} person={s} onFocus={choose} className="opacity-85" />
              ))}
            </div>
            <motion.div
              layoutId={reduced ? undefined : `bloodline-${focus.id}`}
              className="order-1 mx-auto flex w-full max-w-xs flex-col items-center gap-3 rounded-xl border-2 border-gold bg-card p-4 text-center shadow-[0_10px_30px_-12px_rgb(0_0_0/0.6)] sm:order-none sm:w-60"
            >
              <Portrait character={focus} size="lg" className="w-28" transitionName={transitionName('portrait', focus.slug)} />
              <div>
                <p className="font-display text-lg leading-tight text-ink">{focus.name}</p>
                <p className="text-sm text-muted-foreground">{shieldedLifespan(focus, readUpTo)}</p>
                {focus.titles[0] && !isHidden(focus.story_until, readUpTo) && <p className="mt-1 text-sm italic">{focus.titles[0]}</p>}
              </div>
              <Link
                to={`/characters/${focus.slug}`}
                className="inline-flex items-center gap-1 font-display text-sm text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                Read about {focus.name.split(' ')[0]} <ArrowRightIcon className="size-4" aria-hidden />
              </Link>
            </motion.div>
            <div role="group" aria-label={younger.length ? 'Younger siblings' : undefined} className="order-3 flex flex-wrap justify-center gap-2 sm:order-none sm:flex-col sm:items-start">
              {younger.map((s) => (
                <ChartNode key={s.id} person={s} onFocus={choose} className="opacity-85" />
              ))}
            </div>
          </div>

          {line.children.length > 0 && (
            <>
              <Stem className="mt-1" />
              <Row label={line.children.length === 1 ? 'Child' : `Children (${line.children.length})`}>
                {line.children.map((c) => (
                  <ChartNode key={c.id} person={c} onFocus={choose} />
                ))}
              </Row>
            </>
          )}
        </section>
      </LayoutGroup>
    </div>
  )
}
