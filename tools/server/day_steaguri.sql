-- v329: Steaguri în clasamentul zilei (migrarea day_scores_steaguri)
-- a = puncte (cinci steaguri a câte cel mult 100, din zece în zece), b = secunde; mai multe puncte, apoi mai puține secunde; contează primul rezultat
do $m$
declare s text; t text;
begin
  s := pg_get_functiondef('public.day_board(text,text,date,uuid)'::regprocedure);
  t := replace(s, '''golf'',''pefir'')', '''golf'',''pefir'',''steaguri'')'); if t = s then raise exception 'day_board neschimbat'; end if; execute t;
  s := pg_get_functiondef('public.day_submit(text,text,date,integer,integer,uuid)'::regprocedure);
  t := replace(s, '  elsif g = ''picaturi'' then', '  elsif g = ''steaguri'' then   -- a = puncte (cinci steaguri a câte cel mult 100), b = secunde; contează primul rezultat
    if vv <> '''' or a > 500 or a % 10 <> 0 or coalesce(b,0) < 5 then return ''{}''::jsonb; end if; kk := a::bigint * 100000 - least(coalesce(b,0), 99999);
  elsif g = ''picaturi'' then'); if t = s then raise exception 'day_submit neschimbat'; end if; execute t;
  s := pg_get_functiondef('public.guest_plays(uuid)'::regprocedure);
  t := replace(s, '''f_games'',', '''f_games'',''l_games'','); if t = s then raise exception 'guest_plays neschimbat'; end if; execute t;
  alter table public.bonuses drop constraint bonuses_hg_check;
  alter table public.bonuses add constraint bonuses_hg_check check (hg = any (array['all','cuvinte','nuante','suma10','trio','puzzle','noua','schite','parking','biliard','golf','pefir','steaguri']));
end $m$;
