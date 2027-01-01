import type { Database } from '@/types/database'

type Tables = Database['public']['Tables']
type Row<T extends keyof Tables> = Tables[T]['Row']

export type CanonStatus = Database['public']['Enums']['canon_status']
export type EventKind = Database['public']['Enums']['event_kind']
export type Gender = Database['public']['Enums']['gender']

export type Era = Row<'eras'>
export type Region = Row<'regions'>
export type Source = Row<'sources'>
export type House = Row<'houses'>
export type Character = Row<'characters'>
export type Sword = Row<'swords'>
export type Dragon = Row<'dragons'>
export type LoreEvent = Row<'events'>
export type JourneyStepRow = Row<'journey_steps'>

/** The slim shape used in lists, grids and pickers. */
export type HouseSummary = Pick<
  House,
  'id' | 'slug' | 'name' | 'words' | 'sigil' | 'colors' | 'seat' | 'region_id' | 'is_great' | 'is_royal' | 'is_extinct' | 'sigil_image_url' | 'overlord_house_id'
>

export type CharacterSummary = Pick<
  Character,
  | 'id'
  | 'slug'
  | 'name'
  | 'house_id'
  | 'father_id'
  | 'mother_id'
  | 'gender'
  | 'birth_year'
  | 'birth_year_approx'
  | 'death_year'
  | 'death_year_approx'
  | 'titles'
  | 'is_pov'
  | 'is_westeros_monarch'
  | 'is_bastard'
  | 'portrait_url'
  | 'canon'
  | 'death_revealed_in'
  | 'story_until'
  | 'fate'
>

export interface CharacterDetails extends Character {
  house: HouseSummary | null
  father: CharacterSummary | null
  mother: CharacterSummary | null
  children: CharacterSummary[]
  siblings: CharacterSummary[]
  spouses: { spouse: CharacterSummary | null; spouseName: string | null; year: number | null }[]
  sword: Pick<Sword, 'id' | 'slug' | 'name' | 'is_valyrian_steel'> | null
  dragons: Pick<Dragon, 'id' | 'slug' | 'name' | 'colors'>[]
  events: TimelineEntry[]
}

export interface HouseDetails extends House {
  region: Region | null
  overlord: HouseSummary | null
  cadetOf: HouseSummary | null
  vassals: HouseSummary[]
  cadetBranches: HouseSummary[]
  members: CharacterSummary[]
  swords: Pick<Sword, 'id' | 'slug' | 'name' | 'is_valyrian_steel'>[]
  events: TimelineEntry[]
}

export interface TimelineEntry {
  id: number
  slug: string
  name: string
  kind: EventKind
  year: number | null
  endYear: number | null
  yearApprox: boolean
  eraId: number | null
  location: string | null
  summary: string | null
  outcome: string | null
  importance: number
  canon: CanonStatus
  sources: string[]
  wikiUrl: string | null
  houseIds: number[]
  characterIds: number[]
  /** Main-series book that reveals this event (0 = history before the story). */
  revealedIn: number
}

export interface SwordDetails extends Sword {
  house: HouseSummary | null
  reforgedFrom: Pick<Sword, 'id' | 'slug' | 'name'> | null
  reforgedInto: Pick<Sword, 'id' | 'slug' | 'name'>[]
  wielders: { character: CharacterSummary; fromYear: number | null; toYear: number | null }[]
}

export interface DragonDetails extends Dragon {
  riders: { character: CharacterSummary; fromYear: number | null; toYear: number | null }[]
}

/** One stop on a character's journey (map units from public/map). */
export type JourneyStep = Pick<JourneyStepRow, 'seq' | 'book' | 'place' | 'place_name' | 'x' | 'y' | 'note'>

export interface Journey {
  character: Pick<Character, 'id' | 'slug' | 'name' | 'house_id'>
  steps: JourneyStep[]
}
