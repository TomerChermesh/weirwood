import { SearchIcon } from 'lucide-react'
import { useId, useMemo, useRef, useState } from 'react'
import type * as React from 'react'
import { Input } from '@/components/ui/misc'
import { KIND_LABELS, searchPlaces, type Place } from '@/lib/world-map'

interface PlaceSearchProps {
  places: Place[]
  onPick: (slug: string) => void
}

/** Finds a place by name. Every place on the map can be reached from here, so the map works without a pointer. */
export const PlaceSearch: React.FC<PlaceSearchProps> = ({ places, onPick }) => {
  const id = useId()
  const [query, setQuery] = useState('')
  const list = useRef<HTMLUListElement>(null)
  const results = useMemo(() => searchPlaces(places, query), [places, query])

  const pick = (slug: string) => {
    onPick(slug)
    setQuery('')
  }

  const focusResult = (index: number) => {
    const buttons = list.current?.querySelectorAll('button')
    buttons?.[Math.max(0, Math.min(index, buttons.length - 1))]?.focus()
  }

  return (
    <div className="relative w-full sm:w-72">
      <label htmlFor={`${id}-input`} className="sr-only">
        Find a place
      </label>
      <SearchIcon className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <Input
        id={`${id}-input`}
        type="search"
        placeholder="Find a place"
        autoComplete="off"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && results[0]) {
            e.preventDefault()
            pick(results[0].slug)
          }
          if (e.key === 'ArrowDown') {
            e.preventDefault()
            focusResult(0)
          }
          if (e.key === 'Escape') setQuery('')
        }}
        aria-controls={`${id}-results`}
        aria-describedby={`${id}-count`}
        className="ps-9"
      />
      <p id={`${id}-count`} className="sr-only" aria-live="polite">
        {query.trim() ? `${results.length} ${results.length === 1 ? 'place' : 'places'} found` : ''}
      </p>
      {results.length > 0 && (
        <ul
          ref={list}
          id={`${id}-results`}
          className="absolute inset-x-0 top-full z-[1000] mt-1 max-h-72 overflow-auto rounded-md border border-border bg-popover p-1 shadow-lg"
        >
          {results.map((p, i) => (
            <li key={p.slug}>
              <button
                type="button"
                className="flex w-full items-baseline justify-between gap-3 rounded-sm px-3 py-1.5 text-start hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
                onClick={() => pick(p.slug)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault()
                    focusResult(i + 1)
                  }
                  if (e.key === 'ArrowUp') {
                    e.preventDefault()
                    if (i === 0) document.getElementById(`${id}-input`)?.focus()
                    else focusResult(i - 1)
                  }
                  if (e.key === 'Escape') {
                    setQuery('')
                    document.getElementById(`${id}-input`)?.focus()
                  }
                }}
              >
                <span className="font-display text-sm font-semibold text-ink">{p.name}</span>
                <span className="text-xs text-muted-foreground">{KIND_LABELS[p.kind] ?? 'Place'}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
