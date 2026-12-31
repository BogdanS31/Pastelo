-- v338: orele la care intră jucătorii fără cont (coloana vis: ultimele 60 de intrări). O intrare nouă = după cel puțin 30 de minute de pauză.
-- d.fin = 1 vine la închiderea paginii și nu se numără ca intrare. Nu șterge nimic; restul funcțiilor rămâne ca înainte.
alter table public.guests add column if not exists vis timestamptz[] not null default '{}';

create or replace function public.guest_ping(gid uuid, d jsonb) returns void
language plpgsql security definer set search_path to 'public' as $function$
declare v_ip text; v_hr timestamptz := date_trunc('hour', now()); v_cnt int; v_fin boolean;
begin
  if gid is null or d is null or jsonb_typeof(d) <> 'object' or length(d::text) > 3000 then return; end if;
  v_fin := coalesce(d->>'fin', '') = '1';
  if not exists (select 1 from public.guests g where g.id = gid) then
    v_ip := public.req_ip();
    insert into public.rl_ip as r (ip, hr, n) values (v_ip, v_hr, 1)
      on conflict (ip, hr) do update set n = r.n + 1 returning r.n into v_cnt;
    if v_cnt > 30 then return; end if;
    if random() < 0.02 then delete from public.rl_ip r2 where r2.hr < now() - interval '2 days'; end if;
  end if;
  insert into public.guests as g (id, data, vis) values (gid, public.guest_clean(d - 'fin'), array[now()])
  on conflict (id) do update
    set data = excluded.data, last_seen = now(),
        visits = g.visits + case when g.last_seen < now() - interval '30 minutes' and not v_fin then 1 else 0 end,
        vis = case when g.last_seen < now() - interval '30 minutes' and not v_fin then (g.vis || now())[greatest(1, cardinality(g.vis) - 58):] else g.vis end
    where g.last_seen < now() - interval '1 minute';
end $function$;

create or replace function public.admin_guests() returns jsonb
language plpgsql stable security definer set search_path to 'public' as $function$
begin
  if not public.is_admin() then raise exception 'not_admin' using errcode = '42501'; end if;
  return jsonb_build_object(
    'total', (select count(*) from public.guests),
    'active_today', (select count(*) from public.guests where last_seen > now() - interval '1 day'),
    'active_7d', (select count(*) from public.guests where last_seen > now() - interval '7 days'),
    'new_7d', (select count(*) from public.guests where first_seen > now() - interval '7 days'),
    'src', (select coalesce(jsonb_agg(s order by s.n desc), '[]') from (
      select left(coalesce(nullif(data->>'src',''), 'direct'), 20) as k, count(*) as n,
        count(*) filter (where coalesce(data->>'b_games','0') <> '0' or coalesce(data->>'w_played','0') <> '0' or coalesce(data->>'n_games','0') <> '0') as played,
        count(*) filter (where (last_seen at time zone 'Europe/Chisinau')::date > (first_seen at time zone 'Europe/Chisinau')::date) as back,
        count(*) filter (where (first_seen at time zone 'Europe/Chisinau')::date < (now() at time zone 'Europe/Chisinau')::date) as old
      from public.guests where first_seen > now() - interval '30 days' group by 1 order by 2 desc limit 30) s),
    'list', (select coalesce(jsonb_agg(t order by t.last_seen desc), '[]') from (
      select id, data, first_seen, last_seen, visits, vis from public.guests order by last_seen desc limit 500) t));
end $function$;
