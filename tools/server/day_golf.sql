-- v316: Golf în clasamentul zilei (migrarea day_scores_golf)
-- a = loviturile de la cele trei gropi (apa și indiciile au adăugat deja câte una), b = secunde; contează primul rezultat
do $m$
declare s text; t text;
begin
  s := pg_get_functiondef('public.day_board(text,text,date,uuid)'::regprocedure);
  t := replace(s, '''parking'',''biliard''', '''parking'',''biliard'',''golf'''); if t = s then raise exception 'day_board neschimbat'; end if; execute t;
  s := pg_get_functiondef('public.day_submit(text,text,date,integer,integer,uuid)'::regprocedure);
  t := replace(s, 'elsif g = ''biliard'' then', 'elsif g in (''biliard'',''golf'') then'); if t = s then raise exception 'day_submit neschimbat'; end if; execute t;
  s := pg_get_functiondef('public.guest_plays(uuid)'::regprocedure);
  t := replace(s, '''i_games'',', '''i_games'',''g_games'','); if t = s then raise exception 'guest_plays neschimbat'; end if; execute t;
  alter table public.bonuses drop constraint bonuses_hg_check;
  alter table public.bonuses add constraint bonuses_hg_check check (hg = any (array['all','cuvinte','nuante','suma10','trio','puzzle','noua','schite','parking','biliard','golf']));
end $m$;
