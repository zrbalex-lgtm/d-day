-- The requested first player; no assignments, accepted results or invented history.
do $$ declare p uuid; begin
if not exists(select 1 from learning_rpg.profiles) then
insert into learning_rpg.profiles(name,language,rules_id) values('Миша','ru',(select min(id) from learning_rpg.rules)) returning id into p;
insert into learning_rpg.profile_skills(profile_id,skill_id,enabled,unlocked_at) select p,id,sort<=5,case when sort<=5 then now() end from learning_rpg.skills;
end if; end $$;
