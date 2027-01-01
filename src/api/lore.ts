import type { PostgrestSingleResponse } from '@supabase/supabase-js'
import { getSupabase } from '@/api/supabase'
import type {
  CharacterDetails,
  CharacterSummary,
  Dragon,
  DragonDetails,
  Era,
  HouseDetails,
  HouseSummary,
  Journey,
  JourneyStep,
  Region,
  Source,
  Sword,
  SwordDetails,
  TimelineEntry,
} from '@/types/lore'
import { NotFoundError } from '@/utils/error'

export const HOUSE_SUMMARY_COLUMNS =
  'id, slug, name, words, sigil, colors, seat, region_id, is_great, is_royal, is_extinct, sigil_image_url, overlord_house_id'
export const CHARACTER_SUMMARY_COLUMNS =
  'id, slug, name, house_id, father_id, mother_id, gender, birth_year, birth_year_approx, death_year, death_year_approx, titles, is_pov, is_westeros_monarch, is_bastard, portrait_url, canon, death_revealed_in, story_until, fate'
const SWORD_SUMMARY_COLUMNS = 'id, slug, name, is_valyrian_steel'

const PAGE_SIZE = 1000

/** PostgREST caps responses at 1000 rows, so long lists are read page by page. */
const fetchAllPages = async <T>(
  run: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
): Promise<T[]> => {
  const rows: T[] = []
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await run(from, from + PAGE_SIZE - 1)
    if (error) throw new Error(error.message)
    rows.push(...(data ?? []))
    if (!data || data.length < PAGE_SIZE) return rows
  }
}

/** Unwraps a PostgREST response: throws on error, and NotFoundError when a single row is missing. */
const unwrap = <T>(res: PostgrestSingleResponse<T>, what: string): NonNullable<T> => {
  if (res.error) throw new Error(res.error.message)
  if (res.data === null || res.data === undefined) throw new NotFoundError(`${what} not found`)
  return res.data as NonNullable<T>
}

// ---------- reference data ----------

export const listEras = async (): Promise<Era[]> =>
  unwrap(await getSupabase().from('eras').select('*').order('sort'), 'Eras')

export const listRegions = async (): Promise<Region[]> =>
  unwrap(await getSupabase().from('regions').select('*').order('sort'), 'Regions')

export const listSources = async (): Promise<Source[]> =>
  unwrap(await getSupabase().from('sources').select('*').order('sort'), 'Sources')

// ---------- houses ----------

export const listHouses = async (): Promise<HouseSummary[]> =>
  fetchAllPages<HouseSummary>((from, to) =>
    getSupabase().from('houses').select(HOUSE_SUMMARY_COLUMNS).order('is_great', { ascending: false }).order('name').range(from, to),
  )

export const getHouse = async (slug: string): Promise<HouseDetails> => {
  const db = getSupabase()
  const house = unwrap(await db.from('houses').select('*').eq('slug', slug).maybeSingle(), 'House')

  const [region, overlord, cadetOf, vassals, cadetBranches, members, swords, events] = await Promise.all([
    house.region_id ? db.from('regions').select('*').eq('id', house.region_id).maybeSingle() : null,
    house.overlord_house_id
      ? db.from('houses').select(HOUSE_SUMMARY_COLUMNS).eq('id', house.overlord_house_id).maybeSingle()
      : null,
    house.cadet_of_house_id
      ? db.from('houses').select(HOUSE_SUMMARY_COLUMNS).eq('id', house.cadet_of_house_id).maybeSingle()
      : null,
    db.from('houses').select(HOUSE_SUMMARY_COLUMNS).eq('overlord_house_id', house.id).order('name'),
    db.from('houses').select(HOUSE_SUMMARY_COLUMNS).eq('cadet_of_house_id', house.id).order('name'),
    fetchAllPages<CharacterSummary>((from, to) =>
      db
        .from('characters')
        .select(CHARACTER_SUMMARY_COLUMNS)
        .eq('house_id', house.id)
        .order('birth_year', { ascending: true, nullsFirst: false })
        .range(from, to),
    ),
    db.from('swords').select(SWORD_SUMMARY_COLUMNS).eq('house_id', house.id).order('name'),
    listEventsFor({ houseId: house.id }),
  ])

  return {
    ...house,
    region: region?.data ?? null,
    overlord: overlord?.data ?? null,
    cadetOf: cadetOf?.data ?? null,
    vassals: vassals.data ?? [],
    cadetBranches: cadetBranches.data ?? [],
    members,
    swords: swords.data ?? [],
    events,
  }
}

// ---------- characters ----------

export const listCharacters = async (): Promise<CharacterSummary[]> =>
  fetchAllPages<CharacterSummary>((from, to) =>
    getSupabase().from('characters').select(CHARACTER_SUMMARY_COLUMNS).order('name').range(from, to),
  )

export const getCharacter = async (slug: string): Promise<CharacterDetails> => {
  const db = getSupabase()
  const c = unwrap(await db.from('characters').select('*').eq('slug', slug).maybeSingle(), 'Character')

  const byId = (id: number | null) =>
    id ? db.from('characters').select(CHARACTER_SUMMARY_COLUMNS).eq('id', id).maybeSingle() : null

  const siblingFilter = [c.father_id && `father_id.eq.${c.father_id}`, c.mother_id && `mother_id.eq.${c.mother_id}`]
    .filter(Boolean)
    .join(',')

  const [house, father, mother, children, siblings, marriagesA, marriagesB, sword, riders, events] = await Promise.all([
    c.house_id ? db.from('houses').select(HOUSE_SUMMARY_COLUMNS).eq('id', c.house_id).maybeSingle() : null,
    byId(c.father_id),
    byId(c.mother_id),
    db
      .from('characters')
      .select(CHARACTER_SUMMARY_COLUMNS)
      .or(`father_id.eq.${c.id},mother_id.eq.${c.id}`)
      .order('birth_year', { ascending: true, nullsFirst: false }),
    siblingFilter
      ? db
          .from('characters')
          .select(CHARACTER_SUMMARY_COLUMNS)
          .or(siblingFilter)
          .neq('id', c.id)
          .order('birth_year', { ascending: true, nullsFirst: false })
      : null,
    db.from('marriages').select('spouse_id, spouse_name, year').eq('character_id', c.id),
    db.from('marriages').select('character_id, year').eq('spouse_id', c.id),
    c.sword_id ? db.from('swords').select(SWORD_SUMMARY_COLUMNS).eq('id', c.sword_id).maybeSingle() : null,
    db.from('dragon_riders').select('dragon:dragons(id, slug, name, colors)').eq('character_id', c.id),
    listEventsFor({ characterId: c.id }),
  ])

  const spouseIds = [
    ...(marriagesA.data ?? []).map((m) => m.spouse_id),
    ...(marriagesB.data ?? []).map((m) => m.character_id),
  ].filter((id): id is number => id !== null)
  const spouseRows = spouseIds.length
    ? ((await db.from('characters').select(CHARACTER_SUMMARY_COLUMNS).in('id', spouseIds)).data ?? [])
    : []
  const spouseById = new Map(spouseRows.map((s) => [s.id, s]))

  const spouses = [
    ...(marriagesA.data ?? []).map((m) => ({
      spouse: m.spouse_id ? (spouseById.get(m.spouse_id) ?? null) : null,
      spouseName: m.spouse_name,
      year: m.year,
    })),
    ...(marriagesB.data ?? []).map((m) => ({ spouse: spouseById.get(m.character_id) ?? null, spouseName: null, year: m.year })),
  ]

  return {
    ...c,
    house: house?.data ?? null,
    father: father?.data ?? null,
    mother: mother?.data ?? null,
    children: children.data ?? [],
    siblings: siblings?.data ?? [],
    spouses,
    sword: sword?.data ?? null,
    dragons: (riders.data ?? []).flatMap((r) => (r.dragon ? [r.dragon] : [])),
    events,
  }
}

// ---------- events / timeline ----------

interface EventRow {
  id: number
  slug: string
  name: string
  kind: TimelineEntry['kind']
  year: number | null
  end_year: number | null
  year_approx: boolean
  era_id: number | null
  location: string | null
  summary: string | null
  outcome: string | null
  importance: number
  canon: TimelineEntry['canon']
  sources: string[]
  wiki_url: string | null
  revealed_in: number
  event_participants: { house_id: number | null; character_id: number | null }[]
}

const EVENT_COLUMNS =
  'id, slug, name, kind, year, end_year, year_approx, era_id, location, summary, outcome, importance, canon, sources, wiki_url, revealed_in, event_participants(house_id, character_id)'

export const toTimelineEntry = (e: EventRow): TimelineEntry => ({
  id: e.id,
  slug: e.slug,
  name: e.name,
  kind: e.kind,
  year: e.year,
  endYear: e.end_year,
  yearApprox: e.year_approx,
  eraId: e.era_id,
  location: e.location,
  summary: e.summary,
  outcome: e.outcome,
  importance: e.importance,
  canon: e.canon,
  sources: e.sources,
  wikiUrl: e.wiki_url,
  revealedIn: e.revealed_in,
  houseIds: [...new Set(e.event_participants.flatMap((p) => (p.house_id ? [p.house_id] : [])))],
  characterIds: [...new Set(e.event_participants.flatMap((p) => (p.character_id ? [p.character_id] : [])))],
})

export const listEvents = async (): Promise<TimelineEntry[]> => {
  const rows = await fetchAllPages<EventRow>((from, to) =>
    getSupabase()
      .from('events')
      .select(EVENT_COLUMNS)
      .order('year', { ascending: true, nullsFirst: false })
      .order('importance')
      .range(from, to),
  )
  return rows.map(toTimelineEntry)
}

const listEventsFor = async ({ houseId, characterId }: { houseId?: number; characterId?: number }): Promise<TimelineEntry[]> => {
  const db = getSupabase()
  let q = db.from('event_participants').select('event_id')
  if (houseId) q = q.eq('house_id', houseId)
  if (characterId) q = q.eq('character_id', characterId)
  const { data: links, error } = await q
  if (error) throw new Error(error.message)
  const ids = [...new Set((links ?? []).map((l) => l.event_id))]
  if (!ids.length) return []
  const { data, error: eventsError } = await db
    .from('events')
    .select(EVENT_COLUMNS)
    .in('id', ids)
    .order('year', { ascending: true, nullsFirst: false })
  if (eventsError) throw new Error(eventsError.message)
  return (data as EventRow[]).map(toTimelineEntry)
}

// ---------- swords & dragons ----------

export const listSwords = async (): Promise<Sword[]> =>
  unwrap(await getSupabase().from('swords').select('*').order('name'), 'Swords')

export const getSword = async (slug: string): Promise<SwordDetails> => {
  const db = getSupabase()
  const s = unwrap(await db.from('swords').select('*').eq('slug', slug).maybeSingle(), 'Sword')
  const [house, reforgedFrom, reforgedInto, wielders] = await Promise.all([
    s.house_id ? db.from('houses').select(HOUSE_SUMMARY_COLUMNS).eq('id', s.house_id).maybeSingle() : null,
    s.reforged_from_id ? db.from('swords').select('id, slug, name').eq('id', s.reforged_from_id).maybeSingle() : null,
    db.from('swords').select('id, slug, name').eq('reforged_from_id', s.id),
    db
      .from('sword_wielders')
      .select(`from_year, to_year, character:characters(${CHARACTER_SUMMARY_COLUMNS})`)
      .eq('sword_id', s.id)
      .order('from_year', { ascending: true, nullsFirst: false }),
  ])
  return {
    ...s,
    house: house?.data ?? null,
    reforgedFrom: reforgedFrom?.data ?? null,
    reforgedInto: reforgedInto.data ?? [],
    wielders: (wielders.data ?? []).flatMap((w) =>
      w.character ? [{ character: w.character, fromYear: w.from_year, toYear: w.to_year }] : [],
    ),
  }
}

export const listDragons = async (): Promise<Dragon[]> =>
  unwrap(await getSupabase().from('dragons').select('*').order('hatched_year', { ascending: true, nullsFirst: false }), 'Dragons')

export const getDragon = async (slug: string): Promise<DragonDetails> => {
  const db = getSupabase()
  const d = unwrap(await db.from('dragons').select('*').eq('slug', slug).maybeSingle(), 'Dragon')
  const { data, error } = await db
    .from('dragon_riders')
    .select(`from_year, to_year, character:characters(${CHARACTER_SUMMARY_COLUMNS})`)
    .eq('dragon_id', d.id)
    .order('from_year', { ascending: true, nullsFirst: false })
  if (error) throw new Error(error.message)
  return {
    ...d,
    riders: (data ?? []).flatMap((r) => (r.character ? [{ character: r.character, fromYear: r.from_year, toYear: r.to_year }] : [])),
  }
}

// ---------- journeys ----------

interface JourneyRow extends JourneyStep {
  character: Journey['character'] | null
}

/** Every curated journey, steps in order, grouped by character (sorted by name). */
export const listJourneys = async (): Promise<Journey[]> => {
  const rows = unwrap(
    await getSupabase()
      .from('journey_steps')
      .select('seq, book, place, place_name, x, y, note, character:characters(id, slug, name, house_id)')
      .order('character_id')
      .order('seq'),
    'Journeys',
  ) as unknown as JourneyRow[]
  const byCharacter = new Map<number, Journey>()
  for (const { character, ...step } of rows) {
    if (!character) continue
    const journey = byCharacter.get(character.id) ?? { character, steps: [] }
    journey.steps.push(step)
    byCharacter.set(character.id, journey)
  }
  return [...byCharacter.values()].sort((a, b) => a.character.name.localeCompare(b.character.name))
}
