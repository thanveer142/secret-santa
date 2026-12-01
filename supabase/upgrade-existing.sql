-- Upgrade/repair the EXISTING Supabase project caibbnziokqgmlvicgoc.
-- Replace the CHANGE-... placeholders with NEW private codes only for any missing/null hashes.
-- Existing non-null access_code_hash values are preserved. Do not run this casually after
-- changing placeholders: hashes for null rows will be initialized only once.
create extension if not exists pgcrypto;

create table if not exists public.secret_santa_event (
  id integer primary key check (id = 1),
  event_name text not null default 'Team Secret Santa',
  created_at timestamptz not null default now()
);
insert into public.secret_santa_event(id) values(1) on conflict(id) do nothing;

create table if not exists public.secret_santa_participants (
  name text primary key,
  access_code_hash text
);
alter table public.secret_santa_participants add column if not exists access_code_hash text;

-- Seed roster. ON CONFLICT DO NOTHING deliberately preserves any existing codes.
insert into public.secret_santa_participants(name,access_code_hash) values
 ('Thanveer',crypt('THA-001-veer',gen_salt('bf'))),
 ('Arnab',crypt('ARN-002-AB',gen_salt('bf'))),
 ('Jeevan',crypt('JEE-003-VAE',gen_salt('bf'))),
 ('Retish',crypt('RET-004-ISH',gen_salt('bf'))),
 ('Bhargav',crypt('BHA-005-RGAV-',gen_salt('bf'))),
 ('Sowmya',crypt('SOW-006-MYA-',gen_salt('bf'))),
 ('Sailooshi',crypt('SAI-007-SHI',gen_salt('bf'))),
 ('Lata',crypt('LA-008-TA',gen_salt('bf'))),
 ('Meenaj',crypt('MEE-009-NAJ',gen_salt('bf'))),
 ('Kavya Kore',crypt('KAV-010-Ya',gen_salt('bf'))),
 ('Susmitha',crypt('SUSM-011-ITH',gen_salt('bf'))),
 ('Zaid',crypt('ZA-012-ID',gen_salt('bf')))
on conflict(name) do nothing;
-- If a legacy participant row has a missing hash, initialize it from the code above.
update public.secret_santa_participants set access_code_hash=crypt('CHANGE-THANVEER-CODE',gen_salt('bf')) where name='Thanveer' and access_code_hash is null;
update public.secret_santa_participants set access_code_hash=crypt('CHANGE-ARNAB-CODE',gen_salt('bf')) where name='Arnab' and access_code_hash is null;
update public.secret_santa_participants set access_code_hash=crypt('CHANGE-JEEVAN-CODE',gen_salt('bf')) where name='Jeevan' and access_code_hash is null;
update public.secret_santa_participants set access_code_hash=crypt('CHANGE-RETISH-CODE',gen_salt('bf')) where name='Retish' and access_code_hash is null;
update public.secret_santa_participants set access_code_hash=crypt('CHANGE-BHARGAV-CODE',gen_salt('bf')) where name='Bhargav' and access_code_hash is null;
update public.secret_santa_participants set access_code_hash=crypt('CHANGE-SOWMYA-CODE',gen_salt('bf')) where name='Sowmya' and access_code_hash is null;
update public.secret_santa_participants set access_code_hash=crypt('CHANGE-SAILOOSHI-CODE',gen_salt('bf')) where name='Sailooshi' and access_code_hash is null;
update public.secret_santa_participants set access_code_hash=crypt('CHANGE-LATA-CODE',gen_salt('bf')) where name='Lata' and access_code_hash is null;
update public.secret_santa_participants set access_code_hash=crypt('CHANGE-MEENAJ-CODE',gen_salt('bf')) where name='Meenaj' and access_code_hash is null;
update public.secret_santa_participants set access_code_hash=crypt('CHANGE-KAVYA-KORE-CODE',gen_salt('bf')) where name='Kavya Kore' and access_code_hash is null;
update public.secret_santa_participants set access_code_hash=crypt('CHANGE-SUSMITHA-CODE',gen_salt('bf')) where name='Susmitha' and access_code_hash is null;
update public.secret_santa_participants set access_code_hash=crypt('CHANGE-ZAID-CODE',gen_salt('bf')) where name='Zaid' and access_code_hash is null;
alter table public.secret_santa_participants alter column access_code_hash set not null;

create table if not exists public.secret_santa_assignments (
 giver text primary key references public.secret_santa_participants(name) on delete cascade,
 recipient text not null references public.secret_santa_participants(name) on delete cascade,
 created_at timestamptz not null default now(),
 constraint no_self_assignment check(giver<>recipient),
 constraint unique_recipient unique(recipient)
);

alter table public.secret_santa_event enable row level security;
alter table public.secret_santa_participants enable row level security;
alter table public.secret_santa_assignments enable row level security;
revoke all on public.secret_santa_event,public.secret_santa_participants,public.secret_santa_assignments from anon,authenticated;

create or replace function public.draw_secret_santa(p_name text,p_code text)
returns text language plpgsql security definer set search_path=public,extensions as $$
declare v_hash text; v_count integer; v_givers text[]; v_recipients text[]; v_i integer; v_existing text;
begin
 perform 1 from public.secret_santa_event where id=1 for update;
 select access_code_hash into v_hash from public.secret_santa_participants where name=p_name;
 if v_hash is null or crypt(p_code,v_hash)<>v_hash then raise exception 'Invalid name or access code'; end if;
 select recipient into v_existing from public.secret_santa_assignments where giver=p_name;
 if v_existing is not null then return v_existing; end if;
 select count(*) into v_count from public.secret_santa_participants;
 if v_count<2 then raise exception 'At least two participants are required'; end if;
 if (select count(*) from public.secret_santa_assignments)=0 then
  select array_agg(name order by random()) into v_givers from public.secret_santa_participants;
  loop
   select array_agg(name order by random()) into v_recipients from public.secret_santa_participants;
   exit when not exists(select 1 from generate_subscripts(v_givers,1) s(i) where v_givers[s.i]=v_recipients[s.i]);
  end loop;
  for v_i in 1..v_count loop insert into public.secret_santa_assignments(giver,recipient) values(v_givers[v_i],v_recipients[v_i]); end loop;
 end if;
 select recipient into v_existing from public.secret_santa_assignments where giver=p_name;
 return v_existing;
end;$$;
revoke all on function public.draw_secret_santa(text,text) from public;
grant execute on function public.draw_secret_santa(text,text) to anon,authenticated;
