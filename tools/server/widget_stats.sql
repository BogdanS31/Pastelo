-- Widgetul de pe telefon: câți oameni au intrat azi și în ultimele 7 zile (ziua Chișinăului). Întoarce doar numere, nimic despre cineva anume.
-- O cheamă numai funcția de server widget-stats (service_role); jucătorii și vizitatorii nu au drept la ea.
-- Conturi: fiecare zi în care se vede o urmă (progres salvat, sesiune, conectare, scor al zilei); pentru zilele trecute numărul poate fi puțin mai mic.
create or replace function public.widget_stats() returns jsonb
language sql stable security definer set search_path to 'public' as $function$
  with t as (select (now() at time zone 'Europe/Chisinau')::date as azi),
  g as (
    select distinct g.id, (v.at at time zone 'Europe/Chisinau')::date as zi, (g.first_seen at time zone 'Europe/Chisinau')::date as prima
    from public.guests g cross join lateral unnest(g.vis || g.first_seen || g.last_seen) as v(at)
    where coalesce(g.data->>'bot', '0') <> '1' and v.at > now() - interval '8 days'),
  c as (
    select distinct user_id, (at at time zone 'Europe/Chisinau')::date as zi from (
      select user_id, srv_at as at from public.progress
      union all select user_id, created_at from auth.sessions
      union all select user_id, refreshed_at at time zone 'UTC' from auth.sessions where refreshed_at is not null
      union all select user_id, at from public.login_log
      union all select user_id, at from public.day_scores where user_id is not null) s
    where at > now() - interval '8 days')
  select jsonb_build_object(
    'zi', t.azi,
    'conturi', (select count(*) from c where c.zi = t.azi),
    'invitati', (select count(*) from g where g.zi = t.azi),
    'noi', (select count(*) from g where g.zi = t.azi and g.prima = t.azi),
    'zile', (select jsonb_agg(jsonb_build_object('d', t.azi - k, 'n',
        (select count(*) from g where g.zi = t.azi - k) + (select count(*) from c where c.zi = t.azi - k)) order by k desc) from generate_series(0, 6) k))
  from t
$function$;
revoke all on function public.widget_stats() from public, anon, authenticated;
grant execute on function public.widget_stats() to service_role;
