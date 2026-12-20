/** Human-readable names for the source codes used in citations, e.g. "ASOS 29" → "A Storm of Swords, ch. 29". */
const SOURCE_NAMES: Record<string, string> = {
  AGOT: 'A Game of Thrones',
  ACOK: 'A Clash of Kings',
  ASOS: 'A Storm of Swords',
  AFFC: 'A Feast for Crows',
  ADWD: 'A Dance with Dragons',
  TWOW: 'The Winds of Winter (sample)',
  THK: 'The Hedge Knight',
  TSS: 'The Sworn Sword',
  TMK: 'The Mystery Knight',
  TPATQ: 'The Princess and the Queen',
  TRP: 'The Rogue Prince',
  TSOD: 'The Sons of the Dragon',
  TWOIAF: 'The World of Ice & Fire',
  FAB: 'Fire & Blood',
  TROD: 'The Rise of the Dragon',
  GOT_TV: 'Game of Thrones (TV)',
  HOTD_TV: 'House of the Dragon (TV)',
}

export const sourceName = (code: string): string => {
  const [book, ...rest] = code.split(' ')
  const name = SOURCE_NAMES[book] ?? book
  return rest.length ? `${name}, ${/^\d+$/.test(rest[0]) ? `ch. ${rest.join(' ')}` : rest.join(' ')}` : name
}
