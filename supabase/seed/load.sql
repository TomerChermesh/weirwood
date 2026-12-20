-- Loads supabase/seed/*.json into the tables.
-- Usage: put each JSON file's contents into a temporary table `seed_files(name text primary key, body jsonb)`
-- (name = file name without .json), then run this script. It wipes and reloads all lore tables.

begin;

truncate public.event_participants, public.events, public.dragon_riders, public.dragons, public.sword_wielders,
  public.marriages, public.characters, public.swords, public.houses, public.locations, public.regions, public.eras,
  public.sources restart identity cascade;

insert into public.sources (code, title, kind, published_year, sort)
select code, title, kind, published_year, sort
from jsonb_to_recordset((select body from seed_files where name = 'sources'))
  as x(code text, title text, kind text, published_year int, sort int);

insert into public.eras (slug, name, start_year, end_year, summary, sort)
select slug, name, start_year, end_year, summary, sort
from jsonb_to_recordset((select body from seed_files where name = 'eras'))
  as x(slug text, name text, start_year int, end_year int, summary text, sort int);

insert into public.regions (slug, name, capital, summary, sort)
select slug, name, capital, summary, sort
from jsonb_to_recordset((select body from seed_files where name = 'regions'))
  as x(slug text, name text, capital text, summary text, sort int);

insert into public.locations (slug, name, kind, region_id, summary, wiki_url)
select x.slug, x.name, x.kind::public.location_kind, r.id, x.summary, x.wiki_url
from jsonb_to_recordset((select body from seed_files where name = 'locations'))
  as x(slug text, name text, kind text, region_slug text, summary text, wiki_url text)
left join public.regions r on r.slug = x.region_slug;

create temp table seed_houses on commit drop as
select * from jsonb_to_recordset((select body from seed_files where name = 'houses')) as x(
  slug text, name text, words text, words_are_unofficial boolean, sigil text, blazon text, colors text[], seat text,
  seat_location_slug text, region_slug text, is_great boolean, is_royal boolean, is_extinct boolean, religion text,
  culture text, founded text, founder_slug text, overlord_slug text, cadet_of_slug text, titles text[],
  ancestral_weapon text, summary text, sigil_image_url text, wiki_url text, sources text[], notes text, legacy_sheet_id int);

insert into public.houses (slug, name, words, words_are_unofficial, sigil, blazon, colors, seat, seat_location_id, region_id,
  is_great, is_royal, is_extinct, religion, culture, founded, titles, ancestral_weapon, summary, sigil_image_url, wiki_url,
  sources, notes, legacy_sheet_id)
select x.slug, x.name, x.words, coalesce(x.words_are_unofficial, false), x.sigil, x.blazon, coalesce(x.colors, '{}'), x.seat,
  l.id, r.id, coalesce(x.is_great, false), coalesce(x.is_royal, false), coalesce(x.is_extinct, false), x.religion, x.culture,
  x.founded, coalesce(x.titles, '{}'), x.ancestral_weapon, x.summary, x.sigil_image_url, x.wiki_url, coalesce(x.sources, '{}'),
  x.notes, x.legacy_sheet_id
from seed_houses x
left join public.locations l on l.slug = x.seat_location_slug
left join public.regions r on r.slug = x.region_slug;

update public.houses h set overlord_house_id = o.id from seed_houses x join public.houses o on o.slug = x.overlord_slug where h.slug = x.slug;
update public.houses h set cadet_of_house_id = o.id from seed_houses x join public.houses o on o.slug = x.cadet_of_slug where h.slug = x.slug;

insert into public.swords (slug, name, is_valyrian_steel, house_id, summary, wiki_url, sources, canon, legacy_sheet_id)
select x.slug, x.name, x.is_valyrian_steel, h.id, x.summary, x.wiki_url, coalesce(x.sources, '{}'), x.canon::public.canon_status, x.legacy_sheet_id
from jsonb_to_recordset((select body from seed_files where name = 'swords')) as x(
  slug text, name text, is_valyrian_steel boolean, reforged_from_slug text, house_slug text, summary text, wiki_url text,
  sources text[], canon text, legacy_sheet_id int)
left join public.houses h on h.slug = x.house_slug;

update public.swords s set reforged_from_id = f.id
from jsonb_to_recordset((select body from seed_files where name = 'swords')) as x(slug text, reforged_from_slug text)
join public.swords f on f.slug = x.reforged_from_slug
where s.slug = x.slug;

create temp table seed_characters on commit drop as
select * from jsonb_to_recordset((select body from seed_files where name = 'characters')) as x(
  slug text, name text, aliases text[], gender text, house_slug text, allegiances text[], culture text, father_slug text,
  mother_slug text, is_westeros_monarch boolean, is_local_monarch boolean, is_lord boolean, is_bastard boolean, is_pov boolean,
  titles text[], tv_only_titles text[], sword_slug text, birth_year int, birth_year_approx boolean, birth_place text,
  death_year int, death_year_approx boolean, death_place text, is_alive_in_books boolean, summary text, portrait_url text,
  wiki_url text, book_appearances text[], sources text[], canon text, notes text, legacy_sheet_id int);

insert into public.characters (slug, name, aliases, gender, house_id, allegiances, culture, is_westeros_monarch, is_local_monarch,
  is_lord, is_bastard, is_pov, titles, tv_only_titles, sword_id, birth_year, birth_year_approx, birth_place, death_year,
  death_year_approx, death_place, is_alive_in_books, summary, portrait_url, wiki_url, book_appearances, sources, canon, notes,
  legacy_sheet_id)
select x.slug, x.name, coalesce(x.aliases, '{}'), x.gender::public.gender, h.id, coalesce(x.allegiances, '{}'), x.culture,
  coalesce(x.is_westeros_monarch, false), coalesce(x.is_local_monarch, false), coalesce(x.is_lord, false),
  coalesce(x.is_bastard, false), coalesce(x.is_pov, false), coalesce(x.titles, '{}'), coalesce(x.tv_only_titles, '{}'), s.id,
  x.birth_year, coalesce(x.birth_year_approx, false), x.birth_place, x.death_year, coalesce(x.death_year_approx, false),
  x.death_place, x.is_alive_in_books, x.summary, x.portrait_url, x.wiki_url, coalesce(x.book_appearances, '{}'),
  coalesce(x.sources, '{}'), x.canon::public.canon_status, x.notes, x.legacy_sheet_id
from seed_characters x
left join public.houses h on h.slug = x.house_slug
left join public.swords s on s.slug = x.sword_slug;

update public.characters c set father_id = p.id from seed_characters x join public.characters p on p.slug = x.father_slug where c.slug = x.slug;
update public.characters c set mother_id = p.id from seed_characters x join public.characters p on p.slug = x.mother_slug where c.slug = x.slug;
update public.houses h set founder_id = c.id from seed_houses x join public.characters c on c.slug = x.founder_slug where h.slug = x.slug;

insert into public.marriages (character_id, spouse_id, spouse_name, year)
select a.id, b.id, x.spouse_name, x.year
from jsonb_to_recordset((select body from seed_files where name = 'marriages')) as x(character_slug text, spouse_slug text, spouse_name text, year int)
join public.characters a on a.slug = x.character_slug
left join public.characters b on b.slug = x.spouse_slug
on conflict do nothing;

insert into public.sword_wielders (sword_id, character_id, from_year, to_year)
select s.id, c.id, x.from_year, x.to_year
from jsonb_to_recordset((select body from seed_files where name = 'sword_wielders')) as x(sword_slug text, character_slug text, from_year int, to_year int)
join public.swords s on s.slug = x.sword_slug
join public.characters c on c.slug = x.character_slug
on conflict do nothing;

insert into public.dragons (slug, name, colors, hatched_year, death_year, death_place, summary, wiki_url, sources, canon)
select slug, name, colors, hatched_year, death_year, death_place, summary, wiki_url, coalesce(sources, '{}'), canon::public.canon_status
from jsonb_to_recordset((select body from seed_files where name = 'dragons')) as x(
  slug text, name text, colors text, hatched_year int, death_year int, death_place text, summary text, wiki_url text, sources text[], canon text);

insert into public.dragon_riders (dragon_id, character_id, from_year, to_year)
select d.id, c.id, x.from_year, x.to_year
from jsonb_to_recordset((select body from seed_files where name = 'dragon_riders')) as x(dragon_slug text, character_slug text, from_year int, to_year int)
join public.dragons d on d.slug = x.dragon_slug
join public.characters c on c.slug = x.character_slug
on conflict do nothing;

insert into public.events (slug, name, kind, year, end_year, year_approx, era_id, location, summary, outcome, importance, wiki_url, sources, canon)
select x.slug, x.name, x.kind::public.event_kind, x.year, x.end_year, coalesce(x.year_approx, false), e.id, x.location, x.summary,
  x.outcome, x.importance, x.wiki_url, coalesce(x.sources, '{}'), x.canon::public.canon_status
from jsonb_to_recordset((select body from seed_files where name = 'events')) as x(
  slug text, name text, kind text, year int, end_year int, year_approx boolean, era_slug text, parent_slug text, location text,
  summary text, outcome text, importance smallint, wiki_url text, sources text[], canon text)
left join public.eras e on e.slug = x.era_slug;

update public.events ev set parent_event_id = p.id
from jsonb_to_recordset((select body from seed_files where name = 'events')) as x(slug text, parent_slug text)
join public.events p on p.slug = x.parent_slug
where ev.slug = x.slug;

insert into public.event_participants (event_id, character_id, house_id, side, role)
select ev.id, c.id, h.id, x.side, x.role
from jsonb_to_recordset((select body from seed_files where name = 'event_participants')) as x(
  event_slug text, character_slug text, house_slug text, side text, role text)
join public.events ev on ev.slug = x.event_slug
left join public.characters c on c.slug = x.character_slug
left join public.houses h on h.slug = x.house_slug
where c.id is not null or h.id is not null
on conflict do nothing;

commit;
