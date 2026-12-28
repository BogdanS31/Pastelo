-- v306: Parking în clasamentul zilei (migrarea day_scores_parking)
-- a = secunde (fiecare atingere sau indiciu a adăugat deja 10), b = atingeri + indicii; contează primul rezultat
do $m$
declare s text; t text;
begin
  s := pg_get_functiondef('public.day_board(text,text,date,uuid)'::regprocedure);
  t := replace(s, '''noua'',''schite'')', '''noua'',''schite'',''parking'')'); if t = s then raise exception 'day_board neschimbat'; end if; execute t;
  s := pg_get_functiondef('public.day_submit(text,text,date,integer,integer,uuid)'::regprocedure);
  t := replace(s, '  elsif g = ''picaturi'' then', '  elsif g = ''parking'' then   -- a = secunde (fiecare atingere sau indiciu a adăugat deja 10), b = atingeri + indicii; contează primul rezultat
    if vv <> '''' or a > 86400 or coalesce(b,0) > 400 or a < 3 + coalesce(b,0) * 10 then return ''{}''::jsonb; end if; kk := -(a::bigint * 1000 + least(coalesce(b,0), 999));
  elsif g = ''picaturi'' then'); if t = s then raise exception 'day_submit neschimbat'; end if; execute t;
  s := pg_get_functiondef('public.guest_plays(uuid)'::regprocedure);
  t := replace(s, '''k_games'',', '''k_games'',''q_games'','); if t = s then raise exception 'guest_plays neschimbat'; end if; execute t;
  alter table public.bonuses drop constraint bonuses_hg_check;
  alter table public.bonuses add constraint bonuses_hg_check check (hg = any (array['all','cuvinte','nuante','suma10','trio','puzzle','noua','schite','parking']));
end $m$;
