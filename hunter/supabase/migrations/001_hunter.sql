-- Hunter is isolated. The only shared addition is public.hunter_api, a narrow RPC wrapper.
create schema if not exists learning_rpg;
revoke all on schema learning_rpg from public, anon, authenticated;
create table learning_rpg.admins(user_id uuid primary key references auth.users(id), language text not null default 'ru' check(language in ('ru','de','en')));
create table learning_rpg.rules(id bigint generated always as identity primary key, hero_step int not null check(hero_step between 1 and 100000), skill_step int not null check(skill_step between 1 and 100000), hero_max int not null default 100 check(hero_max=100), skill_max int not null default 100 check(skill_max between 1 and 100), created_at timestamptz not null default now());
insert into learning_rpg.rules(hero_step,skill_step) values(150,100);
create table learning_rpg.profiles(id uuid primary key default gen_random_uuid(), name text not null check(length(name) between 1 and 60), language text not null default 'ru' check(language in ('ru','de','en')), rules_id bigint not null references learning_rpg.rules, theme text not null default 'solo', theme_at timestamptz, theme_count int not null default 0, theme_days int not null default 7 check(theme_days between 0 and 365), theme_tasks int not null default 10 check(theme_tasks between 0 and 10000), theme_mode text not null default 'OR' check(theme_mode in ('AND','OR')), active_title text, archived boolean not null default false, created_at timestamptz not null default now());
create table learning_rpg.skills(id text primary key check(id ~ '^[a-z][a-z0-9_]{1,39}$'), names jsonb not null, color text not null check(color ~ '^#[0-9A-Fa-f]{6}$'), icon text not null default 'spark', sort int not null default 0, archived boolean not null default false, default_y int not null default 8 check(default_y between 1 and 100000), default_xp int not null default 40 check(default_xp between 1 and 100000));
insert into learning_rpg.skills(id,names,color,icon,sort) values
('math','{"ru":"Математика","de":"Mathematik","en":"Mathematics"}','#69d7ff','number',1),('german','{"ru":"Немецкий","de":"Deutsch","en":"German"}','#bb9bff','rune',2),('russian','{"ru":"Русский","de":"Russisch","en":"Russian"}','#ffadcb','book',3),('french','{"ru":"Французский","de":"Französisch","en":"French"}','#ffce87','flame',4),('english','{"ru":"Английский","de":"Englisch","en":"English"}','#8cf0c9','compass',5),('sport','{"ru":"Спорт","de":"Sport","en":"Sport"}','#ff8c80','bolt',6),('creative','{"ru":"Исследования и творчество","de":"Forschen und Gestalten","en":"Exploration and creativity"}','#b6afff','star',7);
create table learning_rpg.profile_skills(profile_id uuid references learning_rpg.profiles, skill_id text references learning_rpg.skills, enabled boolean not null default true, condition jsonb not null default '{"mode":"AND","items":[]}', unlocked_at timestamptz, primary key(profile_id,skill_id));
create table learning_rpg.tasks(id uuid primary key default gen_random_uuid(), profile_id uuid not null references learning_rpg.profiles, skill_id text not null references learning_rpg.skills, code text not null check(length(code) between 1 and 40), title text not null check(length(title) between 1 and 200), y int not null check(y between 1 and 100000), max_xp int not null check(max_xp between 1 and 100000), snapshot jsonb not null, accepted_x int not null default 0, accepted_xp int not null default 0, version int not null default 1, first_positive_at timestamptz, archived boolean not null default false, created_at timestamptz not null default now(), unique(profile_id,code), check(accepted_x between 0 and y), check(accepted_xp between 0 and max_xp));
create index tasks_profile on learning_rpg.tasks(profile_id,skill_id);
create table learning_rpg.devices(id uuid primary key default gen_random_uuid(), profile_id uuid not null references learning_rpg.profiles, token_hash text not null unique, label text not null check(length(label) between 1 and 80), pairing_code text not null, status text not null default 'pending' check(status in ('pending','approved','revoked')), created_at timestamptz not null default now(), expires_at timestamptz not null default now()+interval '365 days');
create table learning_rpg.submissions(id uuid primary key default gen_random_uuid(), task_id uuid not null references learning_rpg.tasks, x int not null check(x>=0), comment text not null default '' check(length(comment)<=2000), device_id uuid references learning_rpg.devices, status text not null default 'pending' check(status in ('pending','accepted','returned','rejected')), version int not null default 1, feedback text not null default '' check(length(feedback)<=2000), admin_note text not null default '' check(length(admin_note)<=2000), created_at timestamptz not null default now(), decided_at timestamptz);
create unique index one_pending on learning_rpg.submissions(task_id) where status='pending';
create table learning_rpg.ledger(id bigint generated always as identity primary key, profile_id uuid not null references learning_rpg.profiles, skill_id text not null references learning_rpg.skills, task_id uuid references learning_rpg.tasks, submission_id uuid references learning_rpg.submissions, kind text not null check(kind in ('lesson_accepted','correction')), delta int not null, target_x int not null, target_xp int not null, actor uuid not null references auth.users, reason text, snapshot jsonb not null, created_at timestamptz not null default now());
create index ledger_progress on learning_rpg.ledger(profile_id,skill_id);
create table learning_rpg.achievements(profile_id uuid references learning_rpg.profiles, key text not null, created_at timestamptz not null default now(), primary key(profile_id,key));
create table learning_rpg.events(id bigint generated always as identity primary key, profile_id uuid not null references learning_rpg.profiles, kind text not null, payload jsonb not null, seen_at timestamptz, claim_device uuid references learning_rpg.devices, claim_until timestamptz, created_at timestamptz not null default now());
create index events_pending on learning_rpg.events(profile_id,id) where seen_at is null;
create table learning_rpg.requests(id uuid primary key, fingerprint text not null, response jsonb not null, created_at timestamptz not null default now());
create table learning_rpg.audit(id bigint generated always as identity primary key, actor uuid, action text not null, detail jsonb not null, created_at timestamptz not null default now());
create table learning_rpg.rate_limits(bucket text primary key, count int not null, window_at timestamptz not null);

create function learning_rpg.xp(p_x int,p_y int,p_max int) returns int language sql immutable set search_path='' as $$ select round(p_max::numeric*p_x/p_y)::int $$;
create function learning_rpg.level(p_xp bigint,p_step int,p_max int) returns int language sql immutable set search_path='' as $$ select least(p_max,1+greatest(0,p_xp)/p_step)::int $$;
create function learning_rpg.rank(p_level int) returns text language sql immutable set search_path='' as $$ select case when p_level<6 then 'E' when p_level<11 then 'D' when p_level<21 then 'C' when p_level<36 then 'B' when p_level<51 then 'A' when p_level<76 then 'S' when p_level<100 then 'S+' else 'Monarch' end $$;
create function learning_rpg.total(p uuid,s text default null) returns bigint language sql stable set search_path='' as $$ select coalesce(sum(delta),0) from learning_rpg.ledger where profile_id=p and (s is null or skill_id=s) $$;
create function learning_rpg.throttle(b text,lim int) returns void language plpgsql set search_path='' as $$
declare n int; begin
insert into learning_rpg.rate_limits(bucket,count,window_at) values(b,1,now()) on conflict(bucket) do update set count=case when learning_rpg.rate_limits.window_at<now()-interval '1 minute' then 1 else learning_rpg.rate_limits.count+1 end, window_at=case when learning_rpg.rate_limits.window_at<now()-interval '1 minute' then now() else learning_rpg.rate_limits.window_at end returning count into n;
if n>lim then raise exception 'rate_limit'; end if; end $$;

-- Flat AND/OR rules; graph validation catches even indirect cycles.
create function learning_rpg.validate_condition(p uuid,s text,c jsonb) returns void language plpgsql set search_path='' as $$
declare v jsonb; mx int; cycle_found boolean;
begin
if coalesce(c->>'mode','') not in ('AND','OR') or coalesce(jsonb_typeof(c->'items'),'')<>'array' or jsonb_array_length(c->'items')>10 then raise exception 'invalid_condition'; end if;
select r.skill_max into mx from learning_rpg.profiles p1 join learning_rpg.rules r on r.id=p1.rules_id where p1.id=p;
for v in select value from jsonb_array_elements(c->'items') loop
if v->>'type'='total' then if (v->>'value') is null or (v->>'value')::int not between 0 and 10000000 then raise exception 'invalid_condition'; end if;
elsif v->>'type'='skill' then
if (v->>'value') is null or (v->>'value')::int not between 1 and mx or v->>'skill'=s or not exists(select 1 from learning_rpg.profile_skills where profile_id=p and skill_id=v->>'skill' and enabled) then raise exception 'invalid_condition'; end if;
elsif coalesce(v->>'type','')<>'manual' then raise exception 'invalid_condition'; end if;
end loop;
with recursive edges as (
select ps.skill_id a,i->>'skill' b from learning_rpg.profile_skills ps cross join lateral jsonb_array_elements(case when ps.skill_id=s then c else ps.condition end->'items') i where ps.profile_id=p and i->>'type'='skill'
), walk(a,b,path,cycle) as (
select a,b,array[a,b],a=b from edges union all select w.a,e.b,w.path||e.b,e.b=any(w.path) from walk w join edges e on e.a=w.b where not w.cycle
) select coalesce(bool_or(cycle),false) into cycle_found from walk;
if cycle_found then raise exception 'condition_cycle'; end if;
end $$;
create function learning_rpg.condition_met(p uuid,c jsonb) returns boolean language plpgsql stable set search_path='' as $$
declare v jsonb; ok boolean; result boolean := c->>'mode'='AND'; r learning_rpg.rules;
begin
select rr.* into r from learning_rpg.rules rr join learning_rpg.profiles pp on pp.rules_id=rr.id where pp.id=p;
if jsonb_array_length(c->'items')=0 then return true; end if;
for v in select value from jsonb_array_elements(c->'items') loop
ok:=case v->>'type' when 'total' then learning_rpg.total(p)>=(v->>'value')::int when 'skill' then learning_rpg.level(learning_rpg.total(p,v->>'skill'),r.skill_step,r.skill_max)>=(v->>'value')::int else false end;
if c->>'mode'='AND' then result:=result and ok; else result:=result or ok; end if;
end loop; return result; end $$;
create function learning_rpg.unlocks(p uuid) returns void language plpgsql set search_path='' as $$
declare s record; lvl int; i int; r learning_rpg.rules;
begin
for s in select * from learning_rpg.profile_skills where profile_id=p and enabled and unlocked_at is null loop
if learning_rpg.condition_met(p,s.condition) then
update learning_rpg.profile_skills set unlocked_at=now() where profile_id=p and skill_id=s.skill_id;
insert into learning_rpg.achievements values(p,'skill:'||s.skill_id,now()) on conflict do nothing;
insert into learning_rpg.events(profile_id,kind,payload) values(p,'skill_unlocked',jsonb_build_object('skill',s.skill_id));
end if; end loop;
select rr.* into r from learning_rpg.rules rr join learning_rpg.profiles pp on pp.rules_id=rr.id where pp.id=p;
lvl:=learning_rpg.level(learning_rpg.total(p),r.hero_step,r.hero_max);
for i in 1..10 loop
if lvl>=i*10 then
insert into learning_rpg.achievements values(p,'title:'||(i*10),now()) on conflict do nothing;
if found then insert into learning_rpg.events(profile_id,kind,payload) values(p,'title_unlocked',jsonb_build_object('title','title:'||(i*10))); end if;
end if; end loop;
end $$;

create function learning_rpg.state(p uuid,d uuid default null) returns jsonb language sql stable set search_path='' as $$
select jsonb_build_object(
'profile',jsonb_build_object('id',pp.id,'name',pp.name,'language',pp.language,'theme',pp.theme,'active_title',pp.active_title,'theme_at',pp.theme_at,'theme_days',pp.theme_days,'theme_tasks',pp.theme_tasks,'theme_mode',pp.theme_mode,'theme_count',pp.theme_count),
'rules',to_jsonb(rr),'xp',learning_rpg.total(p),
'device',(select jsonb_build_object('id',id,'status',status,'pairing_code',pairing_code) from learning_rpg.devices where id=d),
'skills',coalesce((select jsonb_agg(to_jsonb(q) order by sort,id) from (select s.id,s.names,s.color,s.icon,s.sort,ps.condition,ps.unlocked_at,learning_rpg.total(p,s.id) xp from learning_rpg.profile_skills ps join learning_rpg.skills s on s.id=ps.skill_id where ps.profile_id=p and ps.enabled and not s.archived) q),'[]'::jsonb),
-- Public projection deliberately excludes submitted comments, admin notes, device identifiers and logs.
 'tasks',coalesce((select jsonb_agg(to_jsonb(q) order by created_at desc) from (select t.id,t.skill_id,t.code,t.title,t.y,t.max_xp,t.accepted_x,t.accepted_xp,t.version,t.created_at,(select jsonb_build_object('status',su.status,'x',su.x,'feedback',su.feedback,'created_at',su.created_at) from learning_rpg.submissions su where su.task_id=t.id order by su.created_at desc limit 1) latest from learning_rpg.tasks t where t.profile_id=p and not t.archived) q),'[]'::jsonb),
'collection',coalesce((select jsonb_agg(key order by key) from learning_rpg.achievements where profile_id=p),'[]'::jsonb),
'history',coalesce((select jsonb_agg(to_jsonb(q) order by id desc) from (select id,skill_id,kind,delta,created_at from learning_rpg.ledger where profile_id=p order by id desc limit 100) q),'[]'::jsonb),
'events',coalesce((select jsonb_agg(jsonb_build_object('id',id,'kind',kind,'payload',payload) order by id) from learning_rpg.events where profile_id=p and seen_at is null),'[]'::jsonb),
'positive_count',(select count(*) from learning_rpg.tasks where profile_id=p and first_positive_at is not null)
) from learning_rpg.profiles pp join learning_rpg.rules rr on rr.id=pp.rules_id where pp.id=p and not pp.archived $$;

create function learning_rpg.api(action text,body jsonb default '{}',device_token text default null,request_id uuid default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare
u uuid:=auth.uid(); adm boolean; p uuid; did uuid; bound boolean:=false; out jsonb; cached learning_rpg.requests; fp text; t learning_rpg.tasks; su learning_rpg.submissions; pr learning_rpg.profiles; r learning_rpg.rules; oldxp bigint; oldskill bigint; nx int; reward int; diff int; sid text; v jsonb; eid bigint; ds learning_rpg.devices; new_id uuid; v_code text; i int; lvl int;
begin
select exists(select 1 from learning_rpg.admins where user_id=u) into adm;
if octet_length(body::text)>20000 then raise exception 'invalid_input'; end if;
p:=nullif(body->>'profile_id','')::uuid;
if device_token is not null then
select * into ds from learning_rpg.devices where token_hash=encode(extensions.digest(device_token,'sha256'),'hex') and expires_at>now();
did:=ds.id; bound:=ds.status='approved' and ds.profile_id=p;
end if;
if action like 'admin_%' and not adm then raise exception 'forbidden'; end if;
if action='profiles' then return coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',name,'language',language) order by created_at) from learning_rpg.profiles where not archived),'[]'::jsonb); end if;
if action='state' then
out:=learning_rpg.state(p,case when ds.profile_id=p then did end);
if out is null then raise exception 'not_found'; end if; return out;
end if;
if action='admin_state' then return jsonb_build_object('language',(select language from learning_rpg.admins where user_id=u),'profiles',coalesce((select jsonb_agg(to_jsonb(q)) from (select * from learning_rpg.profiles order by created_at) q),'[]'::jsonb),'skills',(select jsonb_agg(to_jsonb(q) order by sort,id) from learning_rpg.skills q),'profile_skills',coalesce((select jsonb_agg(to_jsonb(q)) from learning_rpg.profile_skills q),'[]'::jsonb),'rules',(select jsonb_agg(to_jsonb(q) order by id desc) from learning_rpg.rules q),'tasks',coalesce((select jsonb_agg(to_jsonb(q) order by created_at desc) from learning_rpg.tasks q),'[]'::jsonb),'queue',coalesce((select jsonb_agg(to_jsonb(q) order by created_at desc) from learning_rpg.submissions q),'[]'::jsonb),'devices',coalesce((select jsonb_agg(to_jsonb(q)) from (select id,profile_id,label,pairing_code,status,created_at,expires_at from learning_rpg.devices order by created_at desc) q),'[]'::jsonb),'ledger',coalesce((select jsonb_agg(to_jsonb(q)) from (select * from learning_rpg.ledger order by id desc limit 200) q),'[]'::jsonb),'audit',coalesce((select jsonb_agg(to_jsonb(q)) from (select * from learning_rpg.audit order by id desc limit 100) q),'[]'::jsonb)); end if;
-- Tiny family workload: one transaction lock covers all writes, idempotency and dependency checks.
perform pg_advisory_xact_lock(742019306);
if request_id is null then raise exception 'request_required'; end if;
fp:=encode(extensions.digest(action||body::text||coalesce(u::text,'')||coalesce(device_token,''),'sha256'),'hex');
select * into cached from learning_rpg.requests where id=request_id;
if found then if cached.fingerprint<>fp then raise exception 'request_conflict'; end if; return cached.response; end if;
if p is not null then select * into pr from learning_rpg.profiles where id=p and not archived for update; if not found then raise exception 'not_found'; end if; end if;

if action='register_device' then
if device_token is null or length(device_token)<40 or length(device_token)>128 then raise exception 'invalid_token'; end if;
perform learning_rpg.throttle('pair:'||p,5);
if did is not null then raise exception 'device_exists'; end if;
insert into learning_rpg.devices(profile_id,token_hash,label,pairing_code) values(p,encode(extensions.digest(device_token,'sha256'),'hex'),body->>'label',upper(substr(encode(extensions.digest(device_token,'sha256'),'hex'),1,8))) returning id into did;
out:=jsonb_build_object('device_id',did);
elsif action='submit' then
select * into t from learning_rpg.tasks where id=(body->>'task_id')::uuid and profile_id=p and not archived for update;
if not found then raise exception 'not_found'; end if;
if not exists(select 1 from learning_rpg.profile_skills ps join learning_rpg.skills s on s.id=ps.skill_id where ps.profile_id=p and ps.skill_id=t.skill_id and ps.enabled and ps.unlocked_at is not null and not s.archived) then raise exception 'skill_locked'; end if;
nx:=(body->>'x')::int; if nx is null or nx<0 or nx>t.y or nx<t.accepted_x then raise exception 'invalid_result'; end if;
if exists(select 1 from learning_rpg.submissions where task_id=t.id and status='pending') then raise exception 'already_pending'; end if;
if nx=t.accepted_x and t.first_positive_at is not null then raise exception 'already_accepted'; end if;
perform learning_rpg.throttle('submit:'||p,10);
insert into learning_rpg.submissions(task_id,x,comment,device_id) values(t.id,nx,coalesce(body->>'comment',''),case when bound then did end) returning id into new_id;
out:=jsonb_build_object('id',new_id);
elsif action='settings' then
if not bound then raise exception 'device_required'; end if;
if body ? 'language' then update learning_rpg.profiles set language=body->>'language' where id=p; end if;
if body ? 'active_title' then
if body->>'active_title' is not null and not exists(select 1 from learning_rpg.achievements where profile_id=p and key=body->>'active_title' and key like 'title:%') then raise exception 'invalid_title'; end if;
update learning_rpg.profiles set active_title=body->>'active_title' where id=p; end if;
out:='{"ok":true}';
elsif action='theme' then
if not bound then raise exception 'device_required'; end if;
if body->>'theme'=pr.theme then out:='{"changed":false}';
else
-- Only installed packs are selectable. Extend this allowlist together with a complete theme package.
if body->>'theme' not in ('solo') then raise exception 'theme_unavailable'; end if;
select count(*) into i from learning_rpg.tasks where profile_id=p and first_positive_at is not null;
if pr.theme_at is not null and not(case when pr.theme_mode='OR' then now()>=pr.theme_at+make_interval(days=>pr.theme_days) or i-pr.theme_count>=pr.theme_tasks else now()>=pr.theme_at+make_interval(days=>pr.theme_days) and i-pr.theme_count>=pr.theme_tasks end) then raise exception 'theme_wait'; end if;
update learning_rpg.profiles set theme=body->>'theme',theme_at=now(),theme_count=i where id=p;
insert into learning_rpg.events(profile_id,kind,payload) values(p,'theme_changed',jsonb_build_object('theme',body->>'theme'));
out:='{"changed":true}'; end if;
elsif action in ('claim_event','ack_event') then
if not bound then raise exception 'device_required'; end if;
eid:=(body->>'event_id')::bigint;
if action='claim_event' then
update learning_rpg.events set claim_device=did,claim_until=now()+interval '45 seconds' where id=eid and profile_id=p and seen_at is null and (claim_until is null or claim_until<now()) returning jsonb_build_object('id',id,'kind',kind,'payload',payload) into out;
if out is null then raise exception 'event_claimed'; end if;
else
update learning_rpg.events set seen_at=now(),claim_until=null where id=eid and profile_id=p and claim_device=did and seen_at is null;
out:='{"ok":true}'; end if;
elsif action='admin_language' then update learning_rpg.admins set language=body->>'language' where user_id=u; out:='{"ok":true}';
elsif action='admin_profile' then
if p is null then
insert into learning_rpg.profiles(name,language,rules_id) values(body->>'name',body->>'language',(select max(id) from learning_rpg.rules)) returning id into p;
insert into learning_rpg.profile_skills(profile_id,skill_id,enabled,unlocked_at) select p,id,sort<=5,case when sort<=5 then now() end from learning_rpg.skills where not archived;
else update learning_rpg.profiles set name=coalesce(body->>'name',name),language=coalesce(body->>'language',language),archived=coalesce((body->>'archived')::boolean,archived),theme_days=coalesce((body->>'theme_days')::int,theme_days),theme_tasks=coalesce((body->>'theme_tasks')::int,theme_tasks),theme_mode=coalesce(body->>'theme_mode',theme_mode) where id=p; end if;
out:=jsonb_build_object('id',p);
elsif action='admin_skill' then
sid:=body->>'id';
if jsonb_typeof(body->'names')<>'object' or coalesce(length(body->'names'->>'ru'),0)<1 then raise exception 'invalid_input'; end if;
insert into learning_rpg.skills(id,names,color,icon,sort,archived) values(sid,body->'names',body->>'color',body->>'icon',(body->>'sort')::int,coalesce((body->>'archived')::boolean,false)) on conflict(id) do update set names=excluded.names,color=excluded.color,icon=excluded.icon,sort=excluded.sort,archived=excluded.archived;
insert into learning_rpg.profile_skills(profile_id,skill_id,enabled) select id,sid,false from learning_rpg.profiles on conflict do nothing;
out:='{"ok":true}';
elsif action='admin_profile_skill' then
sid:=body->>'skill_id';
insert into learning_rpg.profile_skills(profile_id,skill_id,enabled) values(p,sid,true) on conflict do nothing;
perform learning_rpg.validate_condition(p,sid,body->'condition');
if not coalesce((body->>'enabled')::boolean,true) and exists(select 1 from learning_rpg.profile_skills ps cross join lateral jsonb_array_elements(ps.condition->'items') x where ps.profile_id=p and ps.enabled and ps.unlocked_at is null and x->>'skill'=sid) then raise exception 'skill_dependency'; end if;
update learning_rpg.profile_skills set enabled=coalesce((body->>'enabled')::boolean,true),condition=body->'condition' where profile_id=p and skill_id=sid;
if coalesce((body->>'unlock')::boolean,false) then
update learning_rpg.profile_skills set unlocked_at=now() where profile_id=p and skill_id=sid and unlocked_at is null;
if found then insert into learning_rpg.achievements values(p,'skill:'||sid,now()) on conflict do nothing; insert into learning_rpg.events(profile_id,kind,payload) values(p,'skill_unlocked',jsonb_build_object('skill',sid)); end if; end if;
perform learning_rpg.unlocks(p); out:='{"ok":true}';
elsif action='admin_task' then
sid:=body->>'skill_id';
if not exists(select 1 from learning_rpg.profile_skills ps join learning_rpg.skills s on s.id=ps.skill_id where ps.profile_id=p and ps.skill_id=sid and ps.enabled and not s.archived and ps.unlocked_at is not null) then raise exception 'skill_locked'; end if;
v_code:=nullif(trim(body->>'code'),'');
if v_code is null then select count(*)+1 into i from learning_rpg.tasks where profile_id=p and skill_id=sid; loop v_code:=upper(left(sid,3))||'-'||lpad(i::text,3,'0'); exit when not exists(select 1 from learning_rpg.tasks where profile_id=p and tasks.code=v_code); i:=i+1; end loop; end if;
insert into learning_rpg.tasks(profile_id,skill_id,code,title,y,max_xp,snapshot) values(p,sid,v_code,body->>'title',(body->>'y')::int,(body->>'max_xp')::int,jsonb_build_object('version',1,'rounding','half_up','rules_id',pr.rules_id,'y',(body->>'y')::int,'max_xp',(body->>'max_xp')::int)) returning id into new_id;
update learning_rpg.skills set default_y=(body->>'y')::int,default_xp=(body->>'max_xp')::int where id=sid;
out:=jsonb_build_object('id',new_id,'code',v_code);
elsif action='admin_device' then
update learning_rpg.devices set status=body->>'status' where id=(body->>'id')::uuid and status<>'revoked'; out:='{"ok":true}';
elsif action in ('admin_decide','admin_correct') then
if action='admin_decide' then
select * into su from learning_rpg.submissions where id=(body->>'id')::uuid for update;
if not found then raise exception 'not_found'; end if;
if su.status<>'pending' or su.version is distinct from (body->>'version')::int then raise exception 'version_conflict'; end if;
select * into t from learning_rpg.tasks where id=su.task_id for update;
else select * into t from learning_rpg.tasks where id=(body->>'id')::uuid for update;
if not found then raise exception 'not_found'; end if;
if t.version is distinct from (body->>'version')::int then raise exception 'version_conflict'; end if;
if length(trim(coalesce(body->>'reason','')))<3 then raise exception 'reason_required'; end if;
end if;
p:=t.profile_id;
select rr.* into r from learning_rpg.rules rr join learning_rpg.profiles pp on pp.rules_id=rr.id where pp.id=p;
if action='admin_decide' and body->>'decision' in ('returned','rejected') then
if body->>'decision'='returned' and length(trim(coalesce(body->>'feedback','')))=0 then raise exception 'reason_required'; end if;
update learning_rpg.submissions set status=body->>'decision',version=version+1,feedback=coalesce(body->>'feedback',''),admin_note=coalesce(body->>'admin_note',''),decided_at=now() where id=su.id;
out:='{"ok":true}';
else
if action='admin_decide' and coalesce(body->>'decision','')<>'accepted' then raise exception 'invalid_input'; end if;
nx:=coalesce((body->>'x')::int,su.x); if nx is null or nx<0 or nx>t.y then raise exception 'invalid_result'; end if;
if action='admin_decide' and nx<t.accepted_x then raise exception 'correction_required'; end if;
reward:=learning_rpg.xp(nx,t.y,t.max_xp); diff:=reward-t.accepted_xp;
oldxp:=learning_rpg.total(p); oldskill:=learning_rpg.total(p,t.skill_id);
insert into learning_rpg.ledger(profile_id,skill_id,task_id,submission_id,kind,delta,target_x,target_xp,actor,reason,snapshot) values(p,t.skill_id,t.id,su.id,case when action='admin_correct' then 'correction' else 'lesson_accepted' end,diff,nx,reward,u,body->>'reason',t.snapshot);
update learning_rpg.tasks set accepted_x=nx,accepted_xp=reward,version=version+1,first_positive_at=case when reward>0 then coalesce(first_positive_at,now()) else first_positive_at end where id=t.id;
if action='admin_decide' then update learning_rpg.submissions set x=nx,status='accepted',version=version+1,feedback=coalesce(body->>'feedback',''),admin_note=coalesce(body->>'admin_note',''),decided_at=now() where id=su.id; end if;
insert into learning_rpg.events(profile_id,kind,payload) values(p,case when action='admin_correct' then 'correction' else 'lesson_accepted' end,jsonb_build_object('delta',diff,'skill',t.skill_id,'old_xp',oldxp,'new_xp',oldxp+diff,'old_level',learning_rpg.level(oldxp,r.hero_step,r.hero_max),'new_level',learning_rpg.level(oldxp+diff,r.hero_step,r.hero_max),'old_skill_level',learning_rpg.level(oldskill,r.skill_step,r.skill_max),'new_skill_level',learning_rpg.level(oldskill+diff,r.skill_step,r.skill_max),'old_rank',learning_rpg.rank(learning_rpg.level(oldxp,r.hero_step,r.hero_max)),'new_rank',learning_rpg.rank(learning_rpg.level(oldxp+diff,r.hero_step,r.hero_max))));
perform learning_rpg.unlocks(p); out:=jsonb_build_object('delta',diff,'xp',oldxp+diff);
end if;
elsif action='admin_rules' then
insert into learning_rpg.rules(hero_step,skill_step,skill_max) values((body->>'hero_step')::int,(body->>'skill_step')::int,(body->>'skill_max')::int) returning to_jsonb(rules) into out;
elsif action in ('admin_rebalance_preview','admin_rebalance') then
select * into r from learning_rpg.rules where id=(body->>'rules_id')::bigint; if not found then raise exception 'not_found'; end if;
oldxp:=learning_rpg.total(p);
out:=jsonb_build_object('xp',oldxp,'old_level',(select learning_rpg.level(oldxp,hero_step,hero_max) from learning_rpg.rules where id=pr.rules_id),'new_level',learning_rpg.level(oldxp,r.hero_step,r.hero_max),'skills',(select jsonb_agg(jsonb_build_object('id',skill_id,'new_level',learning_rpg.level(learning_rpg.total(p,skill_id),r.skill_step,r.skill_max))) from learning_rpg.profile_skills where profile_id=p));
if action='admin_rebalance' then
if length(trim(coalesce(body->>'reason','')))<3 then raise exception 'reason_required'; end if;
if pr.rules_id is distinct from (body->>'expected_rules_id')::bigint or oldxp is distinct from (body->>'expected_xp')::bigint then raise exception 'version_conflict'; end if;
update learning_rpg.profiles set rules_id=r.id where id=p;
for sid,v in select skill_id,condition from learning_rpg.profile_skills where profile_id=p loop perform learning_rpg.validate_condition(p,sid,v); end loop;
perform learning_rpg.unlocks(p);
end if;
else raise exception 'unknown_action'; end if;
if action like 'admin_%' then insert into learning_rpg.audit(actor,action,detail) values(u,action,body); end if;
insert into learning_rpg.requests(id,fingerprint,response) values(request_id,fp,out);
return out;
end $$;

-- Defense in depth: no direct table access, not even for authenticated users.
do $$ declare x record; begin for x in select tablename from pg_tables where schemaname='learning_rpg' loop execute format('alter table learning_rpg.%I enable row level security',x.tablename); end loop; end $$;
revoke all on all tables in schema learning_rpg from public,anon,authenticated;
revoke all on all sequences in schema learning_rpg from public,anon,authenticated;
revoke all on all functions in schema learning_rpg from public,anon,authenticated;
grant usage on schema learning_rpg to anon,authenticated;
grant execute on function learning_rpg.api(text,jsonb,text,uuid) to anon,authenticated;
create function public.hunter_api(action text,body jsonb default '{}',device_token text default null,request_id uuid default null) returns jsonb language sql security invoker set search_path='' as $$ select learning_rpg.api(action,body,device_token,request_id) $$;
revoke all on function public.hunter_api(text,jsonb,text,uuid) from public;
grant execute on function public.hunter_api(text,jsonb,text,uuid) to anon,authenticated;
