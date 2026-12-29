-- Fotbal în clasamentul zilei și în provocarea între prieteni (migrarea day_scores_fotbal)
-- a = mutările de la cele trei lovituri (indiciile au adăugat deja câte una), b = secunde; mai puține mutări, apoi mai puține secunde; contează primul rezultat
do $m$
declare s text; t text;
begin
  s := pg_get_functiondef('public.day_board(text,text,date,uuid)'::regprocedure);
  t := replace(s, '''golf'',''pefir'',''steaguri'')', '''golf'',''pefir'',''steaguri'',''fotbal'')'); if t = s then raise exception 'day_board neschimbat'; end if; execute t;
  s := pg_get_functiondef('public.day_submit(text,text,date,integer,integer,uuid)'::regprocedure);
  t := replace(s, 'elsif g in (''biliard'',''golf'') then', 'elsif g in (''biliard'',''golf'',''fotbal'') then'); if t = s then raise exception 'day_submit neschimbat'; end if; execute t;
  s := pg_get_functiondef('public.guest_plays(uuid)'::regprocedure);
  t := replace(s, '''l_games'',', '''l_games'',''o_games'','); if t = s then raise exception 'guest_plays neschimbat'; end if; execute t;
  s := pg_get_functiondef((select p.oid from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'invite_send' limit 1));
  t := replace(s, '''golf'',''biliard'',''xo'')', '''golf'',''biliard'',''xo'',''fotbal'')'); if t = s then raise exception 'invite_send neschimbat'; end if; execute t;
  alter table public.duel_invites drop constraint duel_invites_game_check;
  alter table public.duel_invites add constraint duel_invites_game_check check (game in ('blocuri','nuante','parking','golf','biliard','xo','fotbal'));
  alter table public.bonuses drop constraint bonuses_hg_check;
  alter table public.bonuses add constraint bonuses_hg_check check (hg = any (array['all','cuvinte','nuante','suma10','trio','puzzle','noua','schite','parking','biliard','golf','pefir','steaguri','fotbal']));
end $m$;
