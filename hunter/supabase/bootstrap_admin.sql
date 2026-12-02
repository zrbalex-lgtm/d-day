-- OWNER-ONLY PROCEDURE. Run in Supabase SQL Editor as postgres.
-- Replace the one email below after verifying the parent's account.
-- Does not create Auth users, change passwords, or grant any other application's role.
begin;
do $$
declare target_email text := 'REPLACE_WITH_CONFIRMED_PARENT_EMAIL'; target_id uuid;
begin
select id into strict target_id from auth.users where lower(email)=lower(target_email) and email_confirmed_at is not null;
insert into learning_rpg.admins(user_id,language) values(target_id,'ru') on conflict(user_id) do nothing;
insert into learning_rpg.audit(actor,action,detail) values(target_id,'owner_bootstrap_admin',jsonb_build_object('user_id',target_id));
end $$;
commit;
-- Revoke later using an owner-only SQL operation:
-- delete from learning_rpg.admins where user_id = 'VERIFIED_USER_UUID';
