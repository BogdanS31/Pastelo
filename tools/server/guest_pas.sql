-- v341: pasul invitatului (data.st: 0 deschis, 1 atins, 2 a început un joc, 3 a terminat unul). Un pas mai mare se scrie imediat,
-- fără să aștepte minutul dintre două semne; cel mult trei astfel de scrieri de om. Restul funcției e ca în guest_visits.sql.
create or replace function public.guest_ping(gid uuid, d jsonb) returns void
language plpgsql security definer set search_path to 'public' as $function$
declare v_ip text; v_hr timestamptz := date_trunc('hour', now()); v_cnt int; v_fin boolean; v_d jsonb;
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
  v_d := public.guest_clean(d - 'fin');
  insert into public.guests as g (id, data, vis) values (gid, v_d, array[now()])
  on conflict (id) do update
    set data = excluded.data, last_seen = now(),
        visits = g.visits + case when g.last_seen < now() - interval '30 minutes' and not v_fin then 1 else 0 end,
        vis = case when g.last_seen < now() - interval '30 minutes' and not v_fin then (g.vis || now())[greatest(1, cardinality(g.vis) - 58):] else g.vis end
    where g.last_seen < now() - interval '1 minute'
       or least(coalesce((excluded.data->>'st')::numeric, 0), 3) > least(coalesce((g.data->>'st')::numeric, 0), 3);
end $function$;
