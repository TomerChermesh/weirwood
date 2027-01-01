-- Spoiler shield: the main-series book (1 = A Game of Thrones ... 5 = A Dance with Dragons) from which a detail may be
-- shown; 0 = known before the story starts. Filled by data-pipeline/spoilers.py (supabase/seed/spoilers.sql).
alter table public.events
  add column revealed_in smallint not null default 0 check (revealed_in between 0 and 5);

alter table public.characters
  add column death_revealed_in smallint check (death_revealed_in between 0 and 5),
  add column story_until smallint not null default 0 check (story_until between 0 and 5);

alter table public.houses
  add column story_until smallint not null default 0 check (story_until between 0 and 5);

comment on column public.events.revealed_in is 'Latest main-series book among the sources (0 = history before the story).';
comment on column public.characters.death_revealed_in is 'Book that reveals the death; null while alive.';
comment on column public.characters.story_until is 'How far the summary and titles reach: death book, 5 if alive in the story, 0 for earlier ages.';
comment on column public.houses.story_until is 'Latest book touched by the summary (events and members'' deaths).';
