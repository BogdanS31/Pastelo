-- v309: duelurile de la Parking se scriu și ele în jurnalul din admin (migrarea duel_log_parking)
do $m$
declare s text; t text;
begin
  s := pg_get_functiondef((select p.oid from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'duel_log_add'));
  t := replace(s, 'not in (''blocuri'', ''nuante'')', 'not in (''blocuri'', ''nuante'', ''parking'')'); if t = s then raise exception 'duel_log_add neschimbat'; end if; execute t;
end $m$;
