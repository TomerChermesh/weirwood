-- Where the main characters go, book by book, for the journey lines on the Map page.
-- Rows come from data-pipeline/journeys.py (supabase/seed/journeys.sql). x and y are map units from public/map.
create table public.journey_steps (
  id bigint generated always as identity primary key,
  character_id bigint not null references public.characters (id) on delete cascade,
  seq smallint not null,
  book smallint not null check (book between 1 and 5),
  place text not null,
  place_name text not null,
  x real not null,
  y real not null,
  note text not null,
  unique (character_id, seq)
);

create index journey_steps_character_idx on public.journey_steps (character_id);

comment on table public.journey_steps is 'Ordered stops on a character''s journey. book (1-5) is the main novel the stop happens in and decides what the spoiler shield hides.';

alter table public.journey_steps enable row level security;
revoke all on public.journey_steps from anon, authenticated;
