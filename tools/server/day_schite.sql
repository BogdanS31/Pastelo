-- v293: Schițe în clasamentul zilei (migrarea day_scores_schite)
-- a = secunde (fiecare greșeală sau indiciu a adăugat deja 30), b = greșeli + indicii; contează primul rezultat
do $m$
declare s text; t text;
begin
  s := pg_get_functiondef('public.day_board(text,text,date,uuid)'::regprocedure);
  t := replace(s, '''trio'',''noua'')', '''trio'',''noua'',''schite'')'); if t = s then raise exception 'day_board neschimbat'; end if; execute t;
  s := pg_get_functiondef('public.day_submit(text,text,date,integer,integer,uuid)'::regprocedure);
  t := replace(s, '  elsif g = ''picaturi'' then', '  elsif g = ''schite'' then   -- a = secunde (fiecare greșeală sau indiciu a adăugat deja 30), b = greșeli + indicii; contează primul rezultat
    if vv <> '''' or a > 86400 or coalesce(b,0) > 400 or a < 10 + coalesce(b,0) * 30 then return ''{}''::jsonb; end if; kk := -(a::bigint * 1000 + least(coalesce(b,0), 999));
  elsif g = ''picaturi'' then'); if t = s then raise exception 'day_submit neschimbat'; end if; execute t;
  s := pg_get_functiondef('public.guest_plays(uuid)'::regprocedure);
  t := replace(s, '''u_games'',', '''u_games'',''k_games'','); if t = s then raise exception 'guest_plays neschimbat'; end if; execute t;
  alter table public.bonuses drop constraint bonuses_hg_check;
  alter table public.bonuses add constraint bonuses_hg_check check (hg = any (array['all','cuvinte','nuante','suma10','trio','puzzle','noua','schite']));
end $m$;
