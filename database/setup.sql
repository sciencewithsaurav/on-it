-- On it: votes, leaderboards, team weeks and anonymous counts, for a Supabase project.
-- To set up your own copy, run this once in the SQL editor. Running it again is safe and keeps the data.
-- The tables sit in a private schema. The website can only call the functions at the bottom,
-- which return totals, and scores under made-up names. They never return a player's id or answers.

create schema if not exists onit;
revoke all on schema onit from public;

create table if not exists onit.votes (
  dilemma text not null, player uuid not null, choice smallint not null check (choice between 0 and 2),
  at timestamptz not null default now(), primary key (dilemma, player));
create table if not exists onit.counts (
  day date not null default current_date, event text not null, n integer not null default 0, primary key (day, event));
create table if not exists onit.teams (code text primary key, made date not null default current_date);
create table if not exists onit.members (
  team text not null references onit.teams on delete cascade, player uuid not null,
  lines jsonb not null default '{}', skills jsonb not null default '{}', primary key (team, player));

create table if not exists onit.types (player uuid primary key, type text not null);
-- board: 'd20261229' is the daily shift of that date, 'b20261228' the boss round of the week that starts on that Monday.
-- name: the number of a made-up name (the list is in game.js), so nobody can type one. tie: words used; fewer is better, down to 20.
create table if not exists onit.scores (
  board text not null, player uuid not null, name smallint not null check (name between 0 and 1599),
  pts integer not null, tie smallint not null default 0, at timestamptz not null default now(), primary key (board, player));

alter table onit.votes enable row level security;
alter table onit.counts enable row level security;
alter table onit.teams enable row level security;
alter table onit.members enable row level security;
alter table onit.types enable row level security;
alter table onit.scores enable row level security;

create or replace function onit.bump(e text) returns void language sql set search_path = '' as $$
  insert into onit.counts as c (event, n) values (e, 1) on conflict (day, event) do update set n = c.n + 1 $$;

create or replace function onit.tally(d text) returns json language sql stable set search_path = '' as $$
  select json_build_array(count(*) filter (where choice = 0), count(*) filter (where choice = 1), count(*) filter (where choice = 2))
  from onit.votes where dilemma = d $$;

-- one vote per player and dilemma; answers with the totals
create or replace function public.onit_vote(d text, p uuid, c integer) returns json
language plpgsql security definer set search_path = '' as $$
begin
  if d is null or p is null or c is null or d !~ '^[a-z0-9]{3,14}$' or c not between 0 and 2 then return null; end if;
  if exists (select 1 from onit.votes where dilemma = d and player = p) then
    update onit.votes set choice = c where dilemma = d and player = p;
  else
    insert into onit.votes (dilemma, player, choice) values (d, p, c) on conflict do nothing;
    perform onit.bump('dilemma');
  end if;
  return onit.tally(d);
end $$;

-- adds one to a daily total; only names on this list are counted
create or replace function public.onit_hit(e text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if e in ('new','open','first_done','returned','week_later','day_done','week_done','share','link_open','habit_tried','type_start','type_done','type_play') then perform onit.bump(e); end if;
end $$;

-- the latest PM type of each player; answers with [how many share this type, how many have taken the test]
create or replace function public.onit_type(p uuid, t text) returns json
language plpgsql security definer set search_path = '' as $$
begin
  if p is null or t is null or t !~ '^(all|[carod][01])$' then return null; end if;
  insert into onit.types as x (player, type) values (p, t) on conflict (player) do update set type = excluded.type;
  return (select json_build_array(count(*) filter (where type = t), count(*)) from onit.types);
end $$;

-- the top 8, your own place with one neighbour on each side, how many played, and the last winner
-- a row is [place, name, points, words, is it you, position in the list]
create or replace function onit.board(b text, p uuid) returns json language sql stable set search_path = '' as $$
  with r as (select player, name, pts, tie, rank() over (order by pts desc, greatest(tie, 20)) as place, row_number() over (order by pts desc, greatest(tie, 20), at) as seq
      from onit.scores where board = b),
    me as (select seq from r where player = p)
  select json_build_object('n', (select count(*) from r),
    'me', (select json_build_array(place, name, pts, tie, true, seq) from r where player = p),
    'rows', coalesce((select json_agg(json_build_array(place, name, pts, tie, coalesce(player = p, false), seq) order by seq) from r
      where seq <= 8 or seq between (select seq - 1 from me) and (select seq + 1 from me)), '[]'),
    'last', (select json_build_array(name, pts, tie) from onit.scores
      where board = left(b, 1) || to_char(to_date(substr(b, 2), 'YYYYMMDD') - case left(b, 1) when 'd' then 1 else 7 end, 'YYYYMMDD')
      order by pts desc, greatest(tie, 20), at limit 1)) $$;

create or replace function public.onit_board(b text, p uuid) returns json
language plpgsql stable security definer set search_path = '' as $$
begin
  if b is null or b !~ '^[db]20[0-9]{6}$' then return null; end if;
  return onit.board(b, p);
end $$;

-- the first score a player sends for a board is the one that counts; answers with the board
create or replace function public.onit_score(b text, p uuid, n integer, s integer, t integer) returns json
language plpgsql security definer set search_path = '' as $$
declare d date;
begin
  if b is null or p is null or n is null or s is null or t is null or b !~ '^[db]20[0-9]{6}$' or n not between 0 and 1599
    or t not between 0 and 400 or s not between 0 and (case left(b, 1) when 'd' then 12000 else 100 end) then return null; end if;
  d := to_date(substr(b, 2), 'YYYYMMDD');
  -- today or this week, wherever in the world the player is
  if left(b, 1) = 'd' and d not between current_date - 1 and current_date + 1 then return null; end if;
  if left(b, 1) = 'b' and (extract(isodow from d) <> 1 or d not between current_date - 7 and current_date + 1) then return null; end if;
  if (select count(*) from onit.scores where board = b) < 20000 then
    insert into onit.scores (board, player, name, pts, tie) values (b, p, n, s, t) on conflict do nothing;
    if found then
      perform onit.bump(case left(b, 1) when 'd' then 'score_daily' else 'score_boss' end);
      delete from onit.scores where at < now() - interval '60 days';
    end if;
  end if;
  return onit.board(b, p);
end $$;

create or replace function public.onit_board_name(p uuid, n integer) returns void
language sql security definer set search_path = '' as $$ update onit.scores set name = n where player = p and n between 0 and 1599 $$;

create or replace function public.onit_board_leave(p uuid) returns void
language sql security definer set search_path = '' as $$ delete from onit.scores where player = p $$;

create or replace function public.onit_team_new(p uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare
  a text[] := array['amber','brave','bright','calm','clever','coral','eager','gentle','golden','happy','jolly','kind','lively','lucky','merry','mint','proud','quick','quiet','ruby','silver','sunny','swift','witty'];
  b text[] := array['badger','beaver','bison','crane','dolphin','falcon','ferret','fox','gecko','heron','koala','lemur','lynx','magpie','marten','otter','owl','panda','puffin','robin','seal','stork','tiger','walrus'];
  t text;
begin
  if p is null then return null; end if;
  for i in 1..20 loop
    t := a[1 + floor(random()*24)::int] || '-' || b[1 + floor(random()*24)::int] || '-' || (100 + floor(random()*900)::int);
    insert into onit.teams (code) values (t) on conflict do nothing;
    if found then
      insert into onit.members (team, player) values (t, p);
      perform onit.bump('team_new');
      return t;
    end if;
  end loop;
  return null;
end $$;

create or replace function public.onit_team_join(t text, p uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if p is null or not exists (select 1 from onit.teams where code = t) then return false; end if;
  if exists (select 1 from onit.members where team = t and player = p) then return true; end if;
  if (select count(*) from onit.members where team = t) >= 200 then return false; end if;
  insert into onit.members (team, player) values (t, p) on conflict do nothing;
  perform onit.bump('team_join');
  return true;
end $$;

-- l: project lines, {"est": 1, "own": 0.5, "dep": 0}; s: skill scores, {"c": 80}. Anything else is dropped.
create or replace function public.onit_team_put(t text, p uuid, l jsonb, s jsonb) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if jsonb_typeof(l) is distinct from 'object' or jsonb_typeof(s) is distinct from 'object' then return false; end if;
  update onit.members m set
    lines = m.lines || coalesce((select jsonb_object_agg(key, value) from jsonb_each(l)
      where key in ('est','own','dep','sign','com','out','val','rel') and value in ('0'::jsonb, '0.5'::jsonb, '1'::jsonb)), '{}'),
    skills = m.skills || coalesce((select jsonb_object_agg(key, value) from jsonb_each(s)
      where key in ('c','a','r','o','d') and value::text ~ '^(100|[0-9]{1,2})$'), '{}')
  where m.team = t and m.player = p;
  return found;
end $$;

-- totals only, and only for things at least three people have done
create or replace function public.onit_team_get(t text) returns json
language sql stable security definer set search_path = '' as $$
  select case when exists (select 1 from onit.teams where code = t) then json_build_object(
    'joined', (select count(*) from onit.members where team = t),
    'played', (select count(*) from onit.members where team = t and skills <> '{}'),
    'lines', coalesce((select json_object_agg(key, early) from (
       select key, round(100.0*count(*) filter (where value = '1'::jsonb)/count(*)) as early
       from onit.members, jsonb_each(lines) where team = t group by key having count(*) >= 3) x), '{}'),
    'skills', coalesce((select json_object_agg(key, score) from (
       select key, round(avg(value::text::numeric)) as score
       from onit.members, jsonb_each(skills) where team = t group by key having count(*) >= 3) x), '{}')) end $$;

create or replace function public.onit_team_leave(t text, p uuid) returns void
language sql security definer set search_path = '' as $$ delete from onit.members where team = t and player = p $$;

create or replace function public.onit_numbers() returns json
language sql stable security definer set search_path = '' as $$
  select coalesce(json_object_agg(event, json_build_array(week, month, total)), '{}') from (
    select event, coalesce(sum(n) filter (where day > current_date - 7), 0) as week,
      coalesce(sum(n) filter (where day > current_date - 30), 0) as month, sum(n) as total
    from onit.counts group by event) x $$;

do $$ declare f text; begin
  foreach f in array array['onit_vote(text,uuid,integer)','onit_hit(text)','onit_type(uuid,text)','onit_team_new(uuid)','onit_team_join(text,uuid)',
    'onit_board(text,uuid)','onit_score(text,uuid,integer,integer,integer)','onit_board_name(uuid,integer)','onit_board_leave(uuid)',
    'onit_team_put(text,uuid,jsonb,jsonb)','onit_team_get(text)','onit_team_leave(text,uuid)','onit_numbers()'] loop
    execute format('revoke all on function public.%s from public, authenticated', f);
    execute format('grant execute on function public.%s to anon', f);
  end loop;
end $$;
