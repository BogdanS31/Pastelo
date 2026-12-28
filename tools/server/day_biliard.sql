-- v312: Biliard în clasamentul zilei (migrarea day_scores_biliard)
-- a = lovituri (fiecare indiciu sau albă căzută a adăugat deja una), b = secunde; contează primul rezultat
do $m$
declare s text; t text;
begin
  s := pg_get_functiondef('public.day_board(text,text,date,uuid)'::regprocedure);
  t := replace(s, '''schite'',''parking''', '''schite'',''parking'',''biliard'''); if t = s then raise exception 'day_board neschimbat'; end if; execute t;
  s := pg_get_functiondef('public.day_submit(text,text,date,integer,integer,uuid)'::regprocedure);
  t := replace(s, '  elsif g = ''picaturi'' then', '  elsif g = ''biliard'' then   -- a = lovituri (fiecare indiciu sau albă căzută a adăugat deja una), b = secunde; contează primul rezultat
    if vv <> '''' or a < 1 or a > 500 or coalesce(b,0) < 2 then return ''{}''::jsonb; end if; kk := -(a::bigint * 100000 + least(coalesce(b,0), 99999));
  elsif g = ''picaturi'' then'); if t = s then raise exception 'day_submit neschimbat'; end if; execute t;
  s := pg_get_functiondef('public.guest_plays(uuid)'::regprocedure);
  t := replace(s, '''q_games'',', '''q_games'',''i_games'','); if t = s then raise exception 'guest_plays neschimbat'; end if; execute t;
  alter table public.bonuses drop constraint bonuses_hg_check;
  alter table public.bonuses add constraint bonuses_hg_check check (hg = any (array['all','cuvinte','nuante','suma10','trio','puzzle','noua','schite','parking','biliard']));
end $m$;
