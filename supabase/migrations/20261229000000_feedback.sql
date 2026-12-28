-- Notes readers send from the site's feedback form. Written only by server/feedback.ts with the secret key.
-- RLS is on and anon/authenticated have no grants, so the table can't be read or written from the browser.
-- It is deliberately not in READABLE_TABLES: the db proxy never serves it.
create table if not exists public.feedback (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  message text not null check (char_length(message) between 1 and 1000),
  -- The page the note was sent from, e.g. /houses/stark
  page text check (char_length(page) <= 200),
  -- Salted hash of the IP and the day, only for rate limiting; can't be turned back into the IP
  sender text not null
);

create index if not exists feedback_sender_time on public.feedback (sender, created_at);

alter table public.feedback enable row level security;
revoke all on public.feedback from anon, authenticated;
