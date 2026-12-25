-- The fingerprint wall. Run once in the Supabase SQL editor. Safe to run again.
-- The table itself is closed to the outside. The site can only use the three functions below,
-- so the list never includes emails and nobody can edit or delete prints with the public key.

create table if not exists public.wall_prints (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 40),
  seed bigint not null check (seed between 1 and 4294967295),
  wpm smallint check (wpm between 1 and 250),
  linkedin text unique check (char_length(linkedin) <= 200 and linkedin ~ '^https://www\.linkedin\.com/in/[^/?#\s<>"'']{3,}$'),
  email text unique check (char_length(email) <= 120 and email ~ '^[^\s@<>"''?&/\\:]+@[^\s@<>"''?&/\\:]+\.[^\s@<>"''?&/\\:]{2,}$'),
  at timestamptz not null default now(),
  check (num_nonnulls(linkedin, email) = 1)
);
create index if not exists wall_prints_at on public.wall_prints (at desc);

alter table public.wall_prints enable row level security;
revoke all on public.wall_prints from public, anon, authenticated;

-- Everything the wall shows, without contact details. The newest 1,000, oldest first.
create or replace function public.wall_list()
returns table (id uuid, name text, seed bigint, wpm smallint, via text, at timestamptz)
language sql stable security definer set search_path = '' as $$
  select n.id, n.name, n.seed, n.wpm, case when n.linkedin is null then 'email' else 'linkedin' end, n.at
  from (select * from public.wall_prints p order by p.at desc limit 1000) n order by n.at;
$$;

-- One person's email or LinkedIn, for when someone opens their print.
create or replace function public.wall_contact(p_id uuid)
returns text language sql stable security definer set search_path = '' as $$
  select coalesce(p.linkedin, p.email) from public.wall_prints p where p.id = p_id;
$$;

-- Adds a print, or returns the one this person already left. Stops at 60 new prints in 10 minutes.
create or replace function public.wall_sign(p_name text, p_seed bigint, p_wpm smallint, p_linkedin text, p_email text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r public.wall_prints; again boolean := false;
begin
  select * into r from public.wall_prints p where p.email = p_email or p.linkedin = p_linkedin limit 1;
  if found then again := true;
  else
    if (select count(*) from public.wall_prints p where p.at > now() - interval '10 minutes') >= 60 then raise exception 'wall_busy'; end if;
    insert into public.wall_prints (name, seed, wpm, linkedin, email) values (p_name, p_seed, p_wpm, p_linkedin, p_email)
    on conflict do nothing returning * into r;
    if not found then again := true; select * into r from public.wall_prints p where p.email = p_email or p.linkedin = p_linkedin limit 1; end if;
  end if;
  return jsonb_build_object('repeat', again, 'print', jsonb_build_object('id', r.id, 'name', r.name, 'seed', r.seed, 'wpm', r.wpm,
    'via', case when r.linkedin is null then 'email' else 'linkedin' end, 'at', r.at));
end $$;

revoke all on function public.wall_list(), public.wall_contact(uuid), public.wall_sign(text, bigint, smallint, text, text) from public, anon, authenticated;
grant execute on function public.wall_list(), public.wall_contact(uuid), public.wall_sign(text, bigint, smallint, text, text) to anon;
notify pgrst, 'reload schema';
