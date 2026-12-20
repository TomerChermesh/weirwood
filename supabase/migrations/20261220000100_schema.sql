-- Weirwood schema.
-- Years are integers on the AC calendar: positive = After the Conquest, negative = Before the Conquest (BC).
-- Canon: the books (ASOIAF, Fire & Blood, Tales of Dunk and Egg, The World of Ice & Fire, The Rise of the Dragon)
-- are the primary source. Anything that exists only in the TV shows is kept but flagged (`tv_only_*` columns).

create type public.gender as enum ('male', 'female', 'unknown');
create type public.canon_status as enum ('books', 'books_disputed', 'tv_only');
create type public.event_kind as enum (
  'war', 'battle', 'rebellion', 'coronation', 'reign', 'founding', 'conquest', 'catastrophe',
  'wedding', 'tournament', 'death', 'birth', 'treaty', 'migration', 'other'
);
create type public.location_kind as enum ('region', 'castle', 'city', 'town', 'island', 'ruin', 'landmark', 'other');

-- Book and media sources a fact can cite (e.g. AGOT, FAB, TWOIAF, TV).
create table public.sources (
  code text primary key,
  title text not null,
  kind text not null check (kind in ('novel', 'novella', 'history', 'companion', 'tv')),
  published_year int,
  sort int not null default 0
);

create table public.eras (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  start_year int,
  end_year int,
  summary text,
  sort int not null default 0
);

create table public.regions (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  summary text,
  capital text,
  sort int not null default 0
);

create table public.locations (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  kind public.location_kind not null default 'other',
  region_id bigint references public.regions (id) on delete set null,
  summary text,
  wiki_url text
);

create table public.houses (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  words text,
  words_are_unofficial boolean not null default false,
  sigil text,
  blazon text,
  colors text[] not null default '{}',
  seat text,
  seat_location_id bigint references public.locations (id) on delete set null,
  region_id bigint references public.regions (id) on delete set null,
  is_great boolean not null default false,
  is_royal boolean not null default false,
  is_extinct boolean not null default false,
  religion text,
  culture text,
  founded text,
  founder_id bigint,
  overlord_house_id bigint references public.houses (id) on delete set null,
  cadet_of_house_id bigint references public.houses (id) on delete set null,
  titles text[] not null default '{}',
  ancestral_weapon text,
  summary text,
  sigil_image_url text,
  wiki_url text,
  sources text[] not null default '{}',
  notes text,
  legacy_sheet_id int unique
);

create table public.swords (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  is_valyrian_steel boolean not null default false,
  reforged_from_id bigint references public.swords (id) on delete set null,
  house_id bigint references public.houses (id) on delete set null,
  summary text,
  wiki_url text,
  sources text[] not null default '{}',
  canon public.canon_status not null default 'books',
  legacy_sheet_id int unique
);

create table public.characters (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  aliases text[] not null default '{}',
  gender public.gender not null default 'unknown',
  house_id bigint references public.houses (id) on delete set null,
  allegiances text[] not null default '{}',
  culture text,
  father_id bigint references public.characters (id) on delete set null,
  mother_id bigint references public.characters (id) on delete set null,
  is_westeros_monarch boolean not null default false,
  is_local_monarch boolean not null default false,
  is_lord boolean not null default false,
  is_bastard boolean not null default false,
  is_pov boolean not null default false,
  titles text[] not null default '{}',
  tv_only_titles text[] not null default '{}',
  sword_id bigint references public.swords (id) on delete set null,
  birth_year int,
  birth_year_approx boolean not null default false,
  birth_place text,
  death_year int,
  death_year_approx boolean not null default false,
  death_place text,
  is_alive_in_books boolean,
  summary text,
  portrait_url text,
  wiki_url text,
  book_appearances text[] not null default '{}',
  sources text[] not null default '{}',
  canon public.canon_status not null default 'books',
  notes text,
  legacy_sheet_id int unique
);

alter table public.houses
  add constraint houses_founder_id_fkey foreign key (founder_id) references public.characters (id) on delete set null;

create table public.marriages (
  id bigint generated always as identity primary key,
  character_id bigint not null references public.characters (id) on delete cascade,
  spouse_id bigint references public.characters (id) on delete cascade,
  spouse_name text,
  year int,
  unique (character_id, spouse_id)
);

create table public.sword_wielders (
  sword_id bigint not null references public.swords (id) on delete cascade,
  character_id bigint not null references public.characters (id) on delete cascade,
  from_year int,
  to_year int,
  primary key (sword_id, character_id)
);

create table public.dragons (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  colors text,
  hatched_year int,
  death_year int,
  death_place text,
  summary text,
  wiki_url text,
  sources text[] not null default '{}',
  canon public.canon_status not null default 'books'
);

create table public.dragon_riders (
  dragon_id bigint not null references public.dragons (id) on delete cascade,
  character_id bigint not null references public.characters (id) on delete cascade,
  from_year int,
  to_year int,
  primary key (dragon_id, character_id)
);

create table public.events (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  kind public.event_kind not null default 'other',
  year int,
  end_year int,
  year_approx boolean not null default false,
  era_id bigint references public.eras (id) on delete set null,
  parent_event_id bigint references public.events (id) on delete set null,
  location text,
  location_id bigint references public.locations (id) on delete set null,
  summary text,
  outcome text,
  importance smallint not null default 2 check (importance between 1 and 3),
  wiki_url text,
  sources text[] not null default '{}',
  canon public.canon_status not null default 'books'
);

create table public.event_participants (
  event_id bigint not null references public.events (id) on delete cascade,
  character_id bigint references public.characters (id) on delete cascade,
  house_id bigint references public.houses (id) on delete cascade,
  side text,
  role text,
  check (character_id is not null or house_id is not null)
);
create unique index event_participants_unique
  on public.event_participants (event_id, coalesce(character_id, 0), coalesce(house_id, 0));

-- Indexes for the foreign keys the app filters and joins on.
create index on public.characters (house_id);
create index on public.characters (father_id);
create index on public.characters (mother_id);
create index on public.characters (birth_year);
create index on public.characters (death_year);
create index on public.characters (sword_id);
create index on public.houses (region_id);
create index on public.houses (overlord_house_id);
create index on public.houses (cadet_of_house_id);
create index on public.houses (seat_location_id);
create index on public.houses (founder_id);
create index on public.locations (region_id);
create index on public.swords (house_id);
create index on public.swords (reforged_from_id);
create index on public.events (year);
create index on public.events (era_id);
create index on public.events (parent_event_id);
create index on public.events (location_id);
create index on public.event_participants (character_id);
create index on public.event_participants (house_id);
create index on public.marriages (character_id);
create index on public.marriages (spouse_id);
create index on public.sword_wielders (character_id);
create index on public.dragon_riders (character_id);

-- Public, read-only access: everyone can read, nobody can write through the API.
-- Writes happen only through migrations / the service role.
do $$
declare t text;
begin
  foreach t in array array[
    'sources', 'eras', 'regions', 'locations', 'houses', 'swords', 'characters', 'marriages',
    'sword_wielders', 'dragons', 'dragon_riders', 'events', 'event_participants'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "public read" on public.%I for select to anon, authenticated using (true)', t);
    execute format('revoke insert, update, delete, truncate on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to anon, authenticated', t);
  end loop;
end $$;
