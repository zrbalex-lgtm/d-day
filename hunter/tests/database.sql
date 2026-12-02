-- Run as postgres in a trusted SQL console. Every fixture and permission change rolls back.
begin;
do $$
declare u uuid; p uuid; task uuid; sub uuid; dev uuid; out jsonb; idem uuid:=gen_random_uuid(); tok text:=repeat('a',64); eid bigint; n int; failed boolean; ver int; old_rules bigint; bad_token text; new_rule bigint;
begin
select id into u from auth.users order by created_at limit 1;
if u is null then raise exception 'Test requires one existing Auth account; no new user is created.'; end if;
insert into learning_rpg.admins(user_id) values(u) on conflict do nothing;
perform set_config('request.jwt.claim.sub',u::text,true);
out:=learning_rpg.api('admin_profile','{"name":"__HUNTER_TEST_ROLLBACK__","language":"de"}',null,gen_random_uuid());p:=(out->>'id')::uuid;
if learning_rpg.total(p)<>0 then raise exception 'initial XP'; end if;
select rules_id into old_rules from learning_rpg.profiles where id=p;
out:=learning_rpg.api('admin_task',jsonb_build_object('profile_id',p,'skill_id','math','title','Test','y',8,'max_xp',40),null,gen_random_uuid());task:=(out->>'id')::uuid;
if out->>'code'<>'MAT-001' then raise exception 'auto code'; end if;
perform set_config('request.jwt.claim.sub','',true);
out:=learning_rpg.api('register_device',jsonb_build_object('profile_id',p,'label','Test device'),tok,gen_random_uuid());dev:=(out->>'device_id')::uuid;
begin perform learning_rpg.api('settings',jsonb_build_object('profile_id',p,'language','en'),tok,gen_random_uuid());raise exception 'FAIL pending device settings'; exception when others then if sqlerrm<>'device_required' then raise; end if; end;
begin perform learning_rpg.api('admin_state','{}',null,null);raise exception 'FAIL anonymous admin';exception when others then if sqlerrm<>'forbidden' then raise; end if;end;
out:=learning_rpg.api('submit',jsonb_build_object('profile_id',p,'task_id',task,'x',6,'comment','private student comment'),null,idem);sub:=(out->>'id')::uuid;
if learning_rpg.api('submit',jsonb_build_object('profile_id',p,'task_id',task,'x',6,'comment','private student comment'),null,idem)<>out then raise exception 'submit idempotence'; end if;
if learning_rpg.total(p)<>0 then raise exception 'pending XP'; end if;
perform set_config('request.jwt.claim.sub',u::text,true);
perform learning_rpg.api('admin_device',jsonb_build_object('id',dev,'status','approved'),null,gen_random_uuid());
idem:=gen_random_uuid();
out:=learning_rpg.api('admin_decide',jsonb_build_object('id',sub,'version',1,'decision','accepted','admin_note','private note'),null,idem);
if (out->>'delta')::int<>30 or learning_rpg.total(p)<>30 or learning_rpg.total(p,'math')<>30 then raise exception '6/8 arithmetic'; end if;
if learning_rpg.api('admin_decide',jsonb_build_object('id',sub,'version',1,'decision','accepted','admin_note','private note'),null,idem)<>out or learning_rpg.total(p)<>30 then raise exception 'approval idempotence'; end if;
begin perform learning_rpg.api('admin_decide',jsonb_build_object('id',sub,'version',1,'decision','accepted'),null,gen_random_uuid());raise exception 'FAIL stale approval';exception when others then if sqlerrm<>'version_conflict' then raise; end if;end;
perform set_config('request.jwt.claim.sub','',true);
out:=learning_rpg.api('state',jsonb_build_object('profile_id',p),tok,null);
if out::text like '%private note%' or out::text like '%private student comment%' or out::text like '%token_hash%' or out::text like '%admin_note%' then raise exception 'public leak'; end if;
perform learning_rpg.api('settings',jsonb_build_object('profile_id',p,'language','en'),tok,gen_random_uuid());
if learning_rpg.total(p)<>30 or (select theme_at from learning_rpg.profiles where id=p) is not null then raise exception 'language XP/cooldown';end if;
perform learning_rpg.api('theme',jsonb_build_object('profile_id',p,'theme','solo'),tok,gen_random_uuid());
if (select theme_at from learning_rpg.profiles where id=p) is not null then raise exception 'same theme timer';end if;
begin perform learning_rpg.api('theme',jsonb_build_object('profile_id',p,'theme','fake'),tok,gen_random_uuid());raise exception 'FAIL theme allowlist';exception when others then if sqlerrm<>'theme_unavailable' then raise;end if;end;
out:=learning_rpg.api('submit',jsonb_build_object('profile_id',p,'task_id',task,'x',8),tok,gen_random_uuid());sub:=(out->>'id')::uuid;
perform set_config('request.jwt.claim.sub',u::text,true);
perform learning_rpg.api('admin_decide',jsonb_build_object('id',sub,'version',1,'decision','returned','feedback','Try again'),null,gen_random_uuid());
if learning_rpg.total(p)<>30 then raise exception 'return erased prior XP';end if;
perform set_config('request.jwt.claim.sub','',true);
out:=learning_rpg.api('submit',jsonb_build_object('profile_id',p,'task_id',task,'x',8),tok,gen_random_uuid());sub:=(out->>'id')::uuid;
perform set_config('request.jwt.claim.sub',u::text,true);
perform learning_rpg.api('admin_decide',jsonb_build_object('id',sub,'version',1,'decision','rejected'),null,gen_random_uuid());
if learning_rpg.total(p)<>30 then raise exception 'reject erased prior XP';end if;
perform set_config('request.jwt.claim.sub','',true);
out:=learning_rpg.api('submit',jsonb_build_object('profile_id',p,'task_id',task,'x',8),tok,gen_random_uuid());sub:=(out->>'id')::uuid;
perform set_config('request.jwt.claim.sub',u::text,true);
out:=learning_rpg.api('admin_decide',jsonb_build_object('id',sub,'version',1,'decision','accepted'),null,gen_random_uuid());
if (out->>'delta')::int<>10 or learning_rpg.total(p)<>40 then raise exception '8/8 delta';end if;
if (select count(*) from learning_rpg.tasks where profile_id=p and first_positive_at is not null)<>1 then raise exception 'unique positive lesson count';end if;
select version into ver from learning_rpg.tasks where id=task;
perform learning_rpg.api('admin_correct',jsonb_build_object('id',task,'version',ver,'x',4,'reason','Data entry error'),null,gen_random_uuid());
if learning_rpg.total(p)<>20 then raise exception 'correction';end if;
begin perform learning_rpg.api('admin_correct',jsonb_build_object('id',task,'version',ver,'x',4,'reason','Retry'),null,gen_random_uuid());raise exception 'FAIL stale correction';exception when others then if sqlerrm<>'version_conflict' then raise;end if;end;
-- Locked branches, cycles, permanent unlocks, cross-skill thresholds.
perform learning_rpg.api('admin_profile_skill',jsonb_build_object('profile_id',p,'skill_id','sport','enabled',true,'condition','{"mode":"AND","items":[{"type":"total","value":30}]}'::jsonb),null,gen_random_uuid());
begin perform learning_rpg.api('admin_task',jsonb_build_object('profile_id',p,'skill_id','sport','title','Locked','y',1,'max_xp',20),null,gen_random_uuid());raise exception 'FAIL locked task';exception when others then if sqlerrm<>'skill_locked' then raise;end if;end;
select version into ver from learning_rpg.tasks where id=task;
perform learning_rpg.api('admin_correct',jsonb_build_object('id',task,'version',ver,'x',8,'reason','Verified original'),null,gen_random_uuid());
if not exists(select 1 from learning_rpg.profile_skills where profile_id=p and skill_id='sport' and unlocked_at is not null) then raise exception 'XP unlock';end if;
perform learning_rpg.api('admin_profile_skill',jsonb_build_object('profile_id',p,'skill_id','sport','enabled',true,'condition','{"mode":"AND","items":[{"type":"manual"}]}'::jsonb),null,gen_random_uuid());
if not exists(select 1 from learning_rpg.profile_skills where profile_id=p and skill_id='sport' and unlocked_at is not null) then raise exception 'sticky unlock';end if;
perform learning_rpg.api('admin_profile_skill',jsonb_build_object('profile_id',p,'skill_id','german','enabled',true,'condition','{"mode":"AND","items":[{"type":"skill","skill":"math","value":2}]}'::jsonb),null,gen_random_uuid());
begin perform learning_rpg.api('admin_profile_skill',jsonb_build_object('profile_id',p,'skill_id','math','enabled',true,'condition','{"mode":"OR","items":[{"type":"skill","skill":"german","value":2}]}'::jsonb),null,gen_random_uuid());raise exception 'FAIL cycle';exception when others then if sqlerrm<>'condition_cycle' then raise;end if;end;
-- Reward scene lease, acknowledgement, revocation.
select min(id) into eid from learning_rpg.events where profile_id=p;
perform set_config('request.jwt.claim.sub','',true);
perform learning_rpg.api('claim_event',jsonb_build_object('profile_id',p,'event_id',eid),tok,gen_random_uuid());
begin perform learning_rpg.api('claim_event',jsonb_build_object('profile_id',p,'event_id',eid),tok,gen_random_uuid());raise exception 'FAIL event race';exception when others then if sqlerrm<>'event_claimed' then raise;end if;end;
perform learning_rpg.api('ack_event',jsonb_build_object('profile_id',p,'event_id',eid),tok,gen_random_uuid());
if (select seen_at is null from learning_rpg.events where id=eid) then raise exception 'event ack';end if;
perform set_config('request.jwt.claim.sub',u::text,true);
perform learning_rpg.api('admin_device',jsonb_build_object('id',dev,'status','revoked'),null,gen_random_uuid());
perform set_config('request.jwt.claim.sub','',true);
begin perform learning_rpg.api('settings',jsonb_build_object('profile_id',p,'language','ru'),tok,gen_random_uuid());raise exception 'FAIL revoked device';exception when others then if sqlerrm<>'device_required' then raise;end if;end;
-- Unknown, null and expired capabilities must all fail closed (SQL NULL regression).
foreach bad_token in array array[null::text,'invalid',repeat('f',64)] loop
begin perform learning_rpg.api('settings',jsonb_build_object('profile_id',p,'language','ru'),bad_token,gen_random_uuid());raise exception 'FAIL unknown capability';exception when others then if sqlerrm<>'device_required' then raise;end if;end;
begin perform learning_rpg.api('claim_event',jsonb_build_object('profile_id',p,'event_id',eid),bad_token,gen_random_uuid());raise exception 'FAIL unknown claim';exception when others then if sqlerrm<>'device_required' then raise;end if;end;
end loop;
update learning_rpg.devices set status='approved',expires_at=now()-interval '1 day' where id=dev;
begin perform learning_rpg.api('settings',jsonb_build_object('profile_id',p,'language','ru'),tok,gen_random_uuid());raise exception 'FAIL expired capability';exception when others then if sqlerrm<>'device_required' then raise;end if;end;
update learning_rpg.devices set expires_at=now()+interval '1 day' where id=dev;
-- Many levels and max-cap awards use the same real approval path.
perform set_config('request.jwt.claim.sub',u::text,true);
out:=learning_rpg.api('admin_task',jsonb_build_object('profile_id',p,'skill_id','math','title','Large boundary fixture','y',1,'max_xp',20000),null,gen_random_uuid());task:=(out->>'id')::uuid;
perform set_config('request.jwt.claim.sub','',true);
out:=learning_rpg.api('submit',jsonb_build_object('profile_id',p,'task_id',task,'x',1),tok,gen_random_uuid());sub:=(out->>'id')::uuid;
perform set_config('request.jwt.claim.sub',u::text,true);
perform learning_rpg.api('admin_decide',jsonb_build_object('id',sub,'version',1,'decision','accepted'),null,gen_random_uuid());
if learning_rpg.total(p)<>20040 or not exists(select 1 from learning_rpg.achievements where profile_id=p and key='title:100') then raise exception 'multi-level max award';end if;
perform learning_rpg.api('admin_reward',jsonb_build_object('id','qa_math_title','skill_id','math','level',2,'names','{"ru":"Тестовый титул","de":"Testtitel","en":"Test title"}'::jsonb),null,gen_random_uuid());
if not exists(select 1 from learning_rpg.achievements where profile_id=p and key='reward:qa_math_title') then raise exception 'custom reward';end if;
out:=learning_rpg.api('admin_rules','{"hero_step":500,"skill_step":200,"skill_max":100}',null,gen_random_uuid());new_rule:=(out->>'id')::bigint;
if (select rules_id from learning_rpg.profiles where id=p)<>old_rules then raise exception 'rules changed old profile';end if;
out:=learning_rpg.api('admin_rebalance_preview',jsonb_build_object('profile_id',p,'rules_id',new_rule),null,gen_random_uuid());
if (out->>'new_level')::int<>41 or (select rules_id from learning_rpg.profiles where id=p)<>old_rules then raise exception 'preview mutated profile';end if;
perform learning_rpg.api('admin_rebalance',jsonb_build_object('profile_id',p,'rules_id',new_rule,'expected_rules_id',old_rules,'expected_xp',20040,'reason','Explicit balance test'),null,gen_random_uuid());
if learning_rpg.total(p)<>20040 or not exists(select 1 from learning_rpg.achievements where profile_id=p and key='title:100') then raise exception 'rebalance changed XP/collection';end if;
-- Exercise the future theme gate with a test-only current-pack marker; only solo is installable.
update learning_rpg.profiles set theme='test-only',theme_at=now(),theme_count=2 where id=p;
perform set_config('request.jwt.claim.sub','',true);
begin perform learning_rpg.api('theme',jsonb_build_object('profile_id',p,'theme','solo'),tok,gen_random_uuid());raise exception 'FAIL premature theme';exception when others then if sqlerrm<>'theme_wait' then raise;end if;end;
update learning_rpg.profiles set theme_at=now()-interval '8 days' where id=p;
perform learning_rpg.api('theme',jsonb_build_object('profile_id',p,'theme','solo'),tok,gen_random_uuid());
if learning_rpg.total(p)<>20040 or (select language from learning_rpg.profiles where id=p)<>'en' then raise exception 'theme changed XP/language';end if;

-- Authenticated without game role is not admin.
delete from learning_rpg.admins where user_id=u;
perform set_config('request.jwt.claim.sub',u::text,true);
begin perform learning_rpg.api('admin_state','{}',null,null);raise exception 'FAIL nonadmin auth';exception when others then if sqlerrm<>'forbidden' then raise;end if;end;
if has_table_privilege('anon','learning_rpg.ledger','INSERT') or has_table_privilege('authenticated','learning_rpg.tasks','UPDATE') or has_function_privilege('anon','learning_rpg.unlocks(uuid)','EXECUTE') then raise exception 'privilege leak';end if;
if learning_rpg.level(149,150,100)<>1 or learning_rpg.level(150,150,100)<>2 or learning_rpg.level(1000,150,100)<>7 or learning_rpg.level(999999,150,100)<>100 or learning_rpg.rank(76)<>'S+' or learning_rpg.rank(100)<>'Monarch' or learning_rpg.xp(1,8,20)<>3 then raise exception 'level/round boundary';end if;
raise notice 'PASS: full workflow, partial deltas, idempotency, stale decisions, return/reject, corrections, device auth, privacy, unlocks, cycles, events, roles, boundaries';
end $$;
rollback;
