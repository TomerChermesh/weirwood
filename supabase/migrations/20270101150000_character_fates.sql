-- Some deaths in the data are not deaths in the books: the character vanished, or was only reported or presumed dead.
-- fate marks those (null = the recorded death, or none, is plain); fate_note explains it in a sentence.
-- For 'missing' characters death_year holds the year they were last seen.
alter table public.characters
  add column fate text check (fate in ('missing', 'presumed_dead')),
  add column fate_note text;

comment on column public.characters.fate is 'missing = vanished, fate unknown; presumed_dead = reported or presumed dead, not shown in the books.';
comment on column public.characters.fate_note is 'One sentence, in our own words, on what the books say about the fate.';
