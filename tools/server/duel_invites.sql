-- v322 (29 decembrie 2026): provocarea între prieteni merge la toate cele șase jocuri online.
-- Aplicat ca migrarea „duel_invites_all_games”. Un joc nou cu duel se adaugă în amândouă locurile.
alter table public.duel_invites drop constraint duel_invites_game_check;
alter table public.duel_invites add constraint duel_invites_game_check check (game in ('blocuri','nuante','parking','golf','biliard','xo'));
-- în public.invite_send(other, g, c): if g not in ('blocuri','nuante','parking','golf','biliard','xo') ... raise exception 'bad'
