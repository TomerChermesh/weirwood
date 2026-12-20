-- The browser no longer talks to Supabase directly: all reads go through the server-side proxy
-- (server/db-proxy.ts) with the secret key. Remove every public grant and policy so the publishable/anon key
-- can read nothing. RLS stays enabled on every table (deny by default); the secret key bypasses RLS server-side.
do $$
declare t text;
begin
  foreach t in array array[
    'sources', 'eras', 'regions', 'locations', 'houses', 'swords', 'characters', 'marriages',
    'sword_wielders', 'dragons', 'dragon_riders', 'events', 'event_participants'
  ] loop
    execute format('drop policy if exists "public read" on public.%I', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;
