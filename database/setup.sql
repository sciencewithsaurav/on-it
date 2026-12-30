-- On it: votes, leaderboards, team weeks and anonymous counts, for a Supabase project.
-- To set up your own copy, run this once in the SQL editor. Running it again is safe and keeps the data.
-- The tables sit in a private schema. The website can only call the functions at the bottom,
-- which return totals, and the names and scores on the leaderboards. They never return a player's id or answers.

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
-- player: a random number made by the browser, a different one from the number next to votes and teams.
-- tie: seconds used in the boss round; fewer is better, down to 20.
create table if not exists onit.scores (
  board text not null, player uuid not null,
  pts integer not null, tie smallint not null default 0, at timestamptz not null default now(), primary key (board, player));
-- the name each player chose. Kept only for people on a leaderboard
create table if not exists onit.players (player uuid primary key, name text not null, at timestamptz not null default now());
-- words nobody can use as a name, in lower case. inside: also refuse it in the middle of a longer word.
-- The list is not in this file. Add your own: insert into onit.blocked values ('word', false);
create table if not exists onit.blocked (word text primary key, inside boolean not null default false);

alter table onit.votes enable row level security;
alter table onit.counts enable row level security;
alter table onit.teams enable row level security;
alter table onit.members enable row level security;
alter table onit.types enable row level security;
alter table onit.scores enable row level security;
alter table onit.players enable row level security;
alter table onit.blocked enable row level security;

create or replace function onit.bump(e text) returns void language sql set search_path = '' as $$
  insert into onit.counts as c (event, n) values (e, 1) on conflict (day, event) do update set n = c.n + 1 $$;

create or replace function onit.bump(e text, k integer) returns void language sql set search_path = '' as $$
  insert into onit.counts as c (event, n) values (e, k) on conflict (day, event) do update set n = c.n + excluded.n $$;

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
  if e in ('new','open','first_done','returned','week_later','day_done','week_done','share','link_open','habit_tried','type_start','type_done','type_play','named','first_answer','stay_1','stay_2','stay_5','stay_10','stay_20','xs','b:mon','b:tue','b:wed','b:thu','b:fri','b:daily') then perform onit.bump(e); end if;
end $$;

-- one visit per person and day. Each detail is a total of its own, so nothing links them to each other or to a person:
-- d: device, s: what kind of site they came from, w and h: weekday and two-hour block on their own clock, f: first visit ever.
-- The country is worked out by the host from the internet address. The address itself is not stored.
create or replace function public.onit_open(d text, s text, w integer, h integer, f boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare c text;
begin
  if d is null or s is null or w is null or h is null or d not in ('phone','tablet','computer') or w not between 1 and 7 or h not between 0 and 11
    or s not in ('friend','linkedin','whatsapp','social','search','github','mail','ai','direct','other') then return; end if;
  begin c := upper(nullif(current_setting('request.headers', true), '')::json ->> 'cf-ipcountry'); exception when others then c := null; end;
  perform onit.bump('open'); if f then perform onit.bump('new'); end if;
  perform onit.bump('d:' || d); perform onit.bump('s:' || s); perform onit.bump('t:' || w || '-' || h);
  perform onit.bump('c:' || case when c ~ '^[A-Z]{2}$' and c not in ('XX','T1') then c else '??' end);
end $$;

-- a finished day. d: which one, l: lost, m: the numbers of the messages in content.js, r: how each went (2 strong, 1 half right, 0 poor, -1 not answered)
create or replace function public.onit_day(d text, l boolean, m integer[], r integer[]) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if d is null or l is null or m is null or r is null or d not in ('mon','tue','wed','thu','fri','daily') or cardinality(m) <> cardinality(r) or cardinality(m) > 20
    or exists (select 1 from unnest(m) x where x is null or x not between 0 and 499) or exists (select 1 from unnest(r) x where x is null or x not between -1 and 2) then return; end if;
  perform onit.bump('day_done'); perform onit.bump('f:' || d); if l then perform onit.bump('l:' || d); end if;
  perform onit.bump('a:' || q, k::integer) from (select x as q, count(*) as k from unnest(r) x group by x) a;
  perform onit.bump('m:' || i || ':' || case when q = 2 then 1 else 0 end, count(*)::integer) from unnest(m, r) as z(i, q) group by i, case when q = 2 then 1 else 0 end;
end $$;

-- the latest PM type of each player; answers with [how many share this type, how many have taken the test]
create or replace function public.onit_type(p uuid, t text) returns json
language plpgsql security definer set search_path = '' as $$
begin
  if p is null or t is null or t !~ '^(all|[carod][01])$' then return null; end if;
  insert into onit.types as x (player, type) values (p, t) on conflict (player) do update set type = excluded.type;
  return (select json_build_array(count(*) filter (where type = t), count(*)) from onit.types);
end $$;

-- a tidy name of 2 to 24 characters, or null if it can't be shown: no links, code, invisible characters or blocked words
create or replace function onit.clean(n text) returns text language plpgsql stable set search_path = '' as $$
declare t text := btrim(regexp_replace(normalize(coalesce(n, ''), NFKC), '\s+', ' ', 'g')); k text; one text;
begin
  if char_length(t) not between 2 and 24 or t !~ '[[:alpha:]]' or t ~ '[<>{}\[\]\\/@#$%^&*=|~`":;!?+_]' or t ~* '\.(com|net|org|io|xyz|info|shop|ru)\M'
    or t ~ '[\u0001-\u001f\u007f-\u009f\u200b\u200e\u200f\u2028-\u202e\u2060-\u206f\ufeff]' then return null; end if;
  k := translate(lower(t), '013457', 'oieast');
  one := regexp_replace(k, '[^[:alpha:]]', '', 'g');
  if exists (select 1 from onit.blocked where word = one or (inside and position(word in one) > 0) or word = any (regexp_split_to_array(k, '[^[:alpha:]]+'))) then return null; end if;
  return t;
end $$;

-- the top 8, your own place with one neighbour on each side, how many played, and the last winner
-- a row is [place, name, points, seconds, is it you, position in the list]
create or replace function onit.board(b text, p uuid) returns json language sql stable set search_path = '' as $$
  with r as (select s.player, coalesce(n.name, 'Player') as name, pts, tie, rank() over (order by pts desc, greatest(tie, 20)) as place, row_number() over (order by pts desc, greatest(tie, 20), s.at) as seq
      from onit.scores s left join onit.players n on n.player = s.player where board = b),
    me as (select seq from r where player = p)
  select json_build_object('n', (select count(*) from r),
    'me', (select json_build_array(place, name, pts, tie, true, seq) from r where player = p),
    'rows', coalesce((select json_agg(json_build_array(place, name, pts, tie, coalesce(player = p, false), seq) order by seq) from r
      where seq <= 8 or seq between (select seq - 1 from me) and (select seq + 1 from me)), '[]'),
    'last', (select json_build_array(coalesce(n.name, 'Player'), pts, tie) from onit.scores s left join onit.players n on n.player = s.player
      where board = left(b, 1) || to_char(to_date(substr(b, 2), 'YYYYMMDD') - case left(b, 1) when 'd' then 1 else 7 end, 'YYYYMMDD')
      order by pts desc, greatest(tie, 20), s.at limit 1)) $$;

create or replace function public.onit_board(b text, p uuid) returns json
language plpgsql stable security definer set search_path = '' as $$
begin
  if b is null or b !~ '^[db]20[0-9]{6}$' then return null; end if;
  return onit.board(b, p);
end $$;

-- the first score a player sends for a board is the one that counts; answers with the board
create or replace function public.onit_score(b text, p uuid, n text, s integer, t integer) returns json
language plpgsql security definer set search_path = '' as $$
declare d date;
begin
  if b is null or p is null or s is null or t is null or b !~ '^[db]20[0-9]{6}$'
    or t not between 0 and 400 or s not between 0 and (case left(b, 1) when 'd' then 12000 else 100 end) then return null; end if;
  d := to_date(substr(b, 2), 'YYYYMMDD');
  -- today or this week, wherever in the world the player is
  if left(b, 1) = 'd' and d not between current_date - 1 and current_date + 1 then return null; end if;
  if left(b, 1) = 'b' and (extract(isodow from d) <> 1 or d not between current_date - 7 and current_date + 1) then return null; end if;
  if (select count(*) from onit.scores where board = b) < 20000 then
    insert into onit.scores (board, player, pts, tie) values (b, p, s, t) on conflict do nothing;
    if found then
      insert into onit.players as x (player, name) values (p, coalesce(onit.clean(n), 'Player'))
        on conflict (player) do update set name = excluded.name where excluded.name <> 'Player';
      perform onit.bump(case left(b, 1) when 'd' then 'score_daily' else 'score_boss' end);
      delete from onit.scores where at < now() - interval '60 days';
      delete from onit.players x where not exists (select 1 from onit.scores where player = x.player);
    end if;
  end if;
  return onit.board(b, p);
end $$;

-- can this name be used? If it can, it also replaces the name of someone who is on a board
create or replace function public.onit_board_name(p uuid, n text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare c text := onit.clean(n);
begin
  if c is null then return false; end if;
  update onit.players set name = c where player = p;
  return true;
end $$;

create or replace function public.onit_board_leave(p uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from onit.scores where player = p;
  delete from onit.players where player = p;
end $$;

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

-- every total as [last 7 days, last 30 days, all, the 7 days before, the 30 days before], plus
-- how far a new player got: the steps a to b were reached since the last call. The list is WALK in game.js
create or replace function public.onit_step(a integer, b integer) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if a is null or b is null or a < 1 or b > 10 or a > b then return; end if;
  perform onit.bump('w:' || i) from generate_series(a, b) i;
end $$;

-- are they learning? g: which day of theirs it was (4: the fourth or fifth, 5: later), r: how each message went,
-- v: the third day against their own first one (0 worse, 1 the same, 2 better), s: a message they once got wrong, on its second try (1: strong)
create or replace function public.onit_learn(g integer, r integer[], v integer, s integer) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if r is null or cardinality(r) > 20 or exists (select 1 from unnest(r) x where x is null or x not between -1 and 2) then return; end if;
  if g between 1 and 5 then perform onit.bump('g' || g || ':' || q, k::integer) from (select x as q, count(*) as k from unnest(r) x group by x) a; end if;
  if v between 0 and 2 then perform onit.bump('v:' || v); end if;
  if s between 0 and 1 then perform onit.bump('r2:' || s); end if;
end $$;

-- a one-tap answer. qs1: how was that day, after the first one; qs2: after a later one; qn: would you play again tomorrow; qw: what would make it better
create or replace function public.onit_say(q text, a integer) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if q is null or a is null or q not in ('qs1','qs2','qn','qw') or a not between 0 and (case q when 'qw' then 4 else 2 end) then return; end if;
  perform onit.bump(q || ':' || a);
end $$;

-- the kind of browser of a visit, and how long the game took to load: 0 under a second, 1 under two, 2 under four, 3 under eight, 4 longer
create or replace function public.onit_load(o text, b text, k integer) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if o is null or b is null or o not in ('iphone','ipad','android','windows','mac','other') or b not in ('chrome','safari','samsung','edge','firefox','inapp','other') then return; end if;
  perform onit.bump('o:' || o || '-' || b); if k between 0 and 4 then perform onit.bump('p:' || k); end if;
end $$;

-- something broke. v: version, f, l, c: file, line and column in the game's own code, k: kind of error, n: the first one of this visit.
-- At most 200 different places a day, so nobody can fill the table with made-up ones
create or replace function public.onit_broke(v integer, f text, l integer, c integer, k text, o text, b text, n boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare e text;
begin
  if v is null or f is null or l is null or c is null or k is null or o is null or b is null or n is null or v not between 0 and 9999 or l not between 0 and 99999 or c not between 0 and 99999
    or f !~ '^(watch|config|fonts|content|dilemmas|types|habits|projects|situations|game)\.js$|^style\.css$' or k !~ '^(Type|Reference|Syntax|Range|Load)?Error$'
    or o not in ('iphone','ipad','android','windows','mac','other') or b not in ('chrome','safari','samsung','edge','firefox','inapp','other') then return; end if;
  if n then perform onit.bump('x:' || o || '-' || b); end if;
  e := concat_ws(':', 'xe', v, f, l, c, k, o || '-' || b);
  if exists (select 1 from onit.counts where day = current_date and event = e) or (select count(*) from onit.counts where day = current_date and event like 'xe:%') < 200 then perform onit.bump(e); end if;
end $$;

-- _days: [day, visits, new players] for the last half year, _hard: [message, answers, strong ones] for the messages that go wrong most,
-- _broke: [version:file:line:column:kind:browser, 7 days, 30 days, all, last day] for what broke, and _since: the first day
create or replace function public.onit_numbers() returns json
language sql stable security definer set search_path = '' as $$
  with c as (select day, event, n from onit.counts where event not like 'before-reset-%'),
    t as (select event, json_build_array(coalesce(sum(n) filter (where day > current_date - 7), 0), coalesce(sum(n) filter (where day > current_date - 30), 0), sum(n),
        coalesce(sum(n) filter (where day > current_date - 14 and day <= current_date - 7), 0), coalesce(sum(n) filter (where day > current_date - 60 and day <= current_date - 30), 0)) as v
      from c where event not like 'm:%' and event not like 'xe:%' group by event),
    e as (select substr(event, 4) as p, coalesce(sum(n) filter (where day > current_date - 7), 0) as a, coalesce(sum(n) filter (where day > current_date - 30), 0) as b, sum(n) as k, max(day) as d from c where event like 'xe:%' group by event),
    h as (select split_part(event, ':', 2)::integer as m, sum(n) as k, coalesce(sum(n) filter (where event like '%:1'), 0) as s from c where event like 'm:%' group by 1)
  select (coalesce((select jsonb_object_agg(event, v) from t), '{}') || jsonb_build_object(
    '_days', coalesce((select jsonb_agg(jsonb_build_array(day, o, f) order by day) from (select day, coalesce(sum(n) filter (where event = 'open'), 0) as o, coalesce(sum(n) filter (where event = 'new'), 0) as f
      from c where event in ('open','new') and day > current_date - 182 group by day) x), '[]'),
    '_hard', coalesce((select jsonb_agg(jsonb_build_array(m, k, s) order by s::numeric/k, k desc) from (select * from h where k >= 5 and s < k order by s::numeric/k, k desc limit 5) y), '[]'),
    '_broke', coalesce((select jsonb_agg(jsonb_build_array(p, a, b, k, d) order by d desc, k desc) from (select * from e order by d desc, k desc limit 40) z), '[]'),
    '_since', (select min(day) from c)))::json $$;

do $$ declare f text; begin
  foreach f in array array['onit_vote(text,uuid,integer)','onit_hit(text)','onit_open(text,text,integer,integer,boolean)','onit_day(text,boolean,integer[],integer[])','onit_step(integer,integer)','onit_learn(integer,integer[],integer,integer)','onit_say(text,integer)','onit_load(text,text,integer)',
    'onit_broke(integer,text,integer,integer,text,text,text,boolean)','onit_type(uuid,text)','onit_team_new(uuid)','onit_team_join(text,uuid)',
    'onit_board(text,uuid)','onit_score(text,uuid,text,integer,integer)','onit_board_name(uuid,text)','onit_board_leave(uuid)',
    'onit_team_put(text,uuid,jsonb,jsonb)','onit_team_get(text)','onit_team_leave(text,uuid)','onit_numbers()'] loop
    execute format('revoke all on function public.%s from public, authenticated', f);
    execute format('grant execute on function public.%s to anon', f);
  end loop;
end $$;
