/**
 * The Westerosi calendar counts years from Aegon's Conquest.
 * We store years as integers: positive = AC (After the Conquest), negative = BC (Before the Conquest).
 * There is no year zero in our data model's display: 0 is shown as "the Conquest".
 */

export interface YearSpan {
  start: number | null
  end: number | null
}

export const formatYear = (year: number | null | undefined, approx = false): string => {
  if (year === null || year === undefined) return 'Unknown'
  const prefix = approx ? 'c. ' : ''
  if (year === 0) return `${prefix}1 AC`
  if (year < 0) return `${prefix}${Math.abs(year).toLocaleString('en-US')} BC`
  return `${prefix}${year.toLocaleString('en-US')} AC`
}

export const formatSpan = ({ start, end }: YearSpan, approx = false): string => {
  if (start === null && end === null) return 'Unknown'
  if (start !== null && end !== null && start !== end) {
    // Same side of the Conquest: "129–131 AC"; across it: "2 BC – 3 AC".
    if (Math.sign(start) === Math.sign(end) && start !== 0 && end !== 0) {
      const suffix = start < 0 ? 'BC' : 'AC'
      return `${approx ? 'c. ' : ''}${Math.abs(start).toLocaleString('en-US')}–${Math.abs(end).toLocaleString('en-US')} ${suffix}`
    }
    return `${formatYear(start, approx)} – ${formatYear(end, approx)}`
  }
  return formatYear(start ?? end, approx)
}

/** Age at a given year, or at death. Returns null when either side is unknown or the result is nonsense. */
export const ageAt = (birthYear: number | null, atYear: number | null): number | null => {
  if (birthYear === null || atYear === null) return null
  const age = atYear - birthYear
  return age >= 0 && age < 200 ? age : null
}

export const lifespanLabel = (
  birthYear: number | null,
  deathYear: number | null,
  { birthApprox = false, deathApprox = false }: { birthApprox?: boolean; deathApprox?: boolean } = {},
): string => {
  const born = birthYear === null ? '?' : formatYear(birthYear, birthApprox)
  if (deathYear === null) return birthYear === null ? 'Dates unknown' : `Born ${born}`
  const died = formatYear(deathYear, deathApprox)
  const age = ageAt(birthYear, deathYear)
  return age === null ? `${born} – ${died}` : `${born} – ${died} (aged ${age})`
}

/**
 * Timeline scale: the deep past (Dawn Age, ~12,000 BC) would dwarf everything after the Conquest,
 * so positions are compressed logarithmically before the Conquest and linear after it.
 */
export const timelinePosition = (year: number, { minYear, maxYear }: { minYear: number; maxYear: number }): number => {
  const squash = (y: number) => (y < 0 ? -Math.log10(1 + Math.abs(y)) * 60 : y)
  const lo = squash(minYear)
  const hi = squash(maxYear)
  if (hi === lo) return 0
  return Math.min(1, Math.max(0, (squash(year) - lo) / (hi - lo)))
}
