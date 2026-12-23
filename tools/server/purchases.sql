-- Pastelo – cumpărături ținute pe server (v224).
-- Doar serverul scrie aici: funcția paddle-webhook (cu semnătura verificată) și administratorul (cadouri).
create table if not exists public.purchases (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete set null,   -- contul șters nu șterge evidența plății
  sku text not null check (sku ~ '^(plus|noads|theme:[a-z0-9_]{1,24}|fig:[a-z0-9_]{1,24})$'),
  src text not null check (src in ('paddle','gift')),
  env text not null default 'live' check (env in ('live','test')),
  txn text,
  amount integer,          -- în cea mai mică unitate (cenți)
  currency text,
  status text not null default 'paid' check (status in ('paid','refunded')),
  note text,
  created_at timestamptz not null default now(),
  changed_at timestamptz not null default now()
);
create unique index if not exists purchases_txn on public.purchases(txn, sku) where txn is not null;
create unique index if not exists purchases_gift on public.purchases(user_id, sku) where src = 'gift';
create index if not exists purchases_user on public.purchases(user_id);
alter table public.purchases enable row level security;
revoke all on public.purchases from anon, authenticated;

-- fiecare mesaj Paddle, o singură dată; fără date personale (doar ce ne trebuie ca să știm starea plății)
create table if not exists public.pay_events (
  id text primary key,
  type text not null,
  env text not null check (env in ('live','test')),
  txn text,
  at timestamptz not null,
  data jsonb not null default '{}'::jsonb,
  problem text,
  got_at timestamptz not null default now()
);
create index if not exists pay_events_txn on public.pay_events(txn);
alter table public.pay_events enable row level security;
revoke all on public.pay_events from anon, authenticated;

-- starea unei plăți după ultima rambursare / contestare (mesajele pot veni în orice ordine)
create or replace function public.pay_recalc(t text) returns void
language plpgsql security definer set search_path to 'public' as $$
declare s text;
begin
  select case when data->>'act' in ('refund','chargeback') and data->>'st' = 'approved' then 'refunded' else 'paid' end into s
  from public.pay_events
  where txn = t and type like 'adjustment.%' and (data->>'full')::boolean
    and ((data->>'act' in ('refund','chargeback','chargeback_reverse') and data->>'st' = 'approved')
      or (data->>'act' in ('refund','chargeback') and data->>'st' = 'reversed'))
  order by at desc, got_at desc limit 1;
  if s is not null then
    update public.purchases set status = s, changed_at = now() where txn = t and status <> s;
  end if;
end $$;

-- un mesaj Paddle cu semnătura deja verificată de funcția paddle-webhook
create or replace function public.pay_apply(ev jsonb, e text) returns text
language plpgsql security definer set search_path to 'public', 'auth' as $$
declare
  eid text := ev->>'event_id'; ty text := ev->>'event_type'; d jsonb := ev->'data';
  t text; u uuid; it jsonb; sk text; bad text; n int; full_ boolean; cnt int := 0;
begin
  if eid is null or ty is null or d is null then raise exception 'bad_event'; end if;
  if ty not in ('transaction.completed','adjustment.created','adjustment.updated') then return 'ignored'; end if;
  t := case when ty = 'transaction.completed' then d->>'id' else d->>'transaction_id' end;
  if t is null then raise exception 'bad_event'; end if;
  perform pg_advisory_xact_lock(hashtext(t));

  if ty = 'transaction.completed' then
    insert into public.pay_events(id, type, env, txn, at) values (eid, ty, e, t, (ev->>'occurred_at')::timestamptz) on conflict do nothing;
    get diagnostics n = row_count; if n = 0 then return 'duplicate'; end if;
    begin u := (d->'custom_data'->>'user_id')::uuid; exception when others then u := null; end;
    if u is not null and not exists (select 1 from auth.users where id = u) then u := null; end if;
    if u is null then bad := 'plată fără cont Pastelo'; end if;
    for it in select * from jsonb_array_elements(coalesce(d->'items','[]'::jsonb)) loop
      sk := it->'price'->'custom_data'->>'sku';
      if sk is null or sk !~ '^(plus|noads|theme:[a-z0-9_]{1,24}|fig:[a-z0-9_]{1,24})$' then bad := concat_ws('; ', bad, 'produs necunoscut'); continue; end if;
      insert into public.purchases(user_id, sku, src, env, txn, amount, currency)
        values (u, sk, 'paddle', e, t, nullif(d->'details'->'totals'->>'grand_total','')::int, d->>'currency_code')
        on conflict do nothing;
      cnt := cnt + 1;
    end loop;
    if cnt = 0 and bad is null then bad := 'plată fără produse'; end if;
  else
    -- rambursare întreagă: tip „full”, sau „partial” în care fiecare produs e rambursat complet
    full_ := d->>'type' = 'full' or (jsonb_array_length(coalesce(d->'items','[]'::jsonb)) > 0
      and jsonb_array_length(d->'items') >= (select count(*) from public.purchases where txn = t)
      and not exists (select 1 from jsonb_array_elements(d->'items') x where x->>'type' is distinct from 'full'));
    insert into public.pay_events(id, type, env, txn, at, data) values (eid, ty, e, t, (ev->>'occurred_at')::timestamptz,
      jsonb_build_object('act', d->>'action', 'st', d->>'status', 'full', full_)) on conflict do nothing;
    get diagnostics n = row_count; if n = 0 then return 'duplicate'; end if;
    if d->>'action' in ('refund','chargeback') and d->>'status' = 'approved' and not full_ then bad := 'rambursare parțială, de verificat'; end if;
  end if;

  perform public.pay_recalc(t);
  if bad is not null then
    update public.pay_events set problem = bad where id = eid;
    perform public.srv_alert('Pastelo: plată de verificat', bad || ' (' || t || ', ' || e || ')');
    return 'problem';
  end if;
  return 'ok';
end $$;

-- ce are contul conectat; plățile de probă contează doar pentru administrator
create or replace function public.my_purchases() returns jsonb
language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(distinct sku), '[]'::jsonb) from public.purchases
  where user_id = auth.uid() and status = 'paid' and (env = 'live' or public.is_admin());
$$;

create or replace function public.admin_buys(target uuid) returns jsonb
language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not public.is_admin() then raise exception 'not_admin' using errcode = '42501'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('sku', sku, 'src', src, 'env', env, 'status', status, 'amount', amount, 'currency', currency, 'txn', txn, 'at', created_at) order by created_at desc), '[]'::jsonb)
    from public.purchases where user_id = target);
end $$;

-- cadou de la administrator: dat (g = true) sau retras; nu atinge cumpărăturile plătite
create or replace function public.admin_gift(target uuid, s text, g boolean) returns jsonb
language plpgsql security definer set search_path to 'public', 'auth' as $$
begin
  if not public.is_admin() then raise exception 'not_admin' using errcode = '42501'; end if;
  if not exists (select 1 from auth.users where id = target) then raise exception 'no_user'; end if;
  if g then
    insert into public.purchases(user_id, sku, src) values (target, s, 'gift') on conflict do nothing;
  else
    delete from public.purchases where user_id = target and sku = s and src = 'gift';
  end if;
  return public.admin_buys(target);
end $$;

revoke all on function public.pay_recalc(text), public.pay_apply(jsonb, text), public.my_purchases(), public.admin_buys(uuid), public.admin_gift(uuid, text, boolean) from public, anon, authenticated;
grant execute on function public.pay_apply(jsonb, text) to service_role;
grant execute on function public.my_purchases(), public.admin_buys(uuid), public.admin_gift(uuid, text, boolean) to authenticated;

-- v225: ce are contul, cu semnul „cadou”; „new” = cadou încă neanunțat jucătorului
alter table public.purchases add column if not exists seen_at timestamptz;
create or replace function public.my_items() returns jsonb
language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object('sku', sku, 'gift', gift, 'new', fresh)), '[]'::jsonb) from (
    select sku, bool_and(src = 'gift') gift, bool_or(src = 'gift' and seen_at is null) fresh from public.purchases
    where user_id = auth.uid() and status = 'paid' and (env = 'live' or public.is_admin()) group by sku) q;
$$;
create or replace function public.gift_seen() returns void
language sql security definer set search_path to 'public' as $$
  update public.purchases set seen_at = now() where user_id = auth.uid() and src = 'gift' and seen_at is null;
$$;
revoke all on function public.my_items(), public.gift_seen() from public, anon, authenticated;
grant execute on function public.my_items(), public.gift_seen() to authenticated;
