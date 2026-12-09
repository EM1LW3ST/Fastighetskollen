-- Fastighetskollen: delning med roller (kör en gång i Supabase SQL Editor)
create table if not exists fk_shared (
  key text primary key,
  owner uuid not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid
);
create table if not exists fk_shares (
  key text not null,
  owner uuid not null,
  prop_name text,
  member_email text not null,
  role text not null check (role in ('read','edit')),
  created_at timestamptz default now(),
  primary key (key, member_email)
);
alter table fk_shared enable row level security;
alter table fk_shares enable row level security;

drop policy if exists "shares visa" on fk_shares;
drop policy if exists "shares skapa" on fk_shares;
drop policy if exists "shares andra" on fk_shares;
drop policy if exists "shares ta bort" on fk_shares;
create policy "shares visa" on fk_shares for select
  using (owner = auth.uid() or lower(member_email) = lower(auth.jwt()->>'email'));
create policy "shares skapa" on fk_shares for insert
  with check (owner = auth.uid() and left(key, 8) = left(auth.uid()::text, 8));
create policy "shares andra" on fk_shares for update
  using (owner = auth.uid()) with check (owner = auth.uid());
drop policy if exists "shares ta bort" on fk_shares;
create policy "shares ta bort" on fk_shares for delete
  using (owner = auth.uid() or lower(member_email) = lower(auth.jwt()->>'email'));

drop policy if exists "shared visa" on fk_shared;
drop policy if exists "shared skapa" on fk_shared;
drop policy if exists "shared andra" on fk_shared;
drop policy if exists "shared ta bort" on fk_shared;
create policy "shared visa" on fk_shared for select
  using (owner = auth.uid() or exists (select 1 from fk_shares s where s.key = fk_shared.key
    and s.owner = fk_shared.owner and lower(s.member_email) = lower(auth.jwt()->>'email')));
create policy "shared skapa" on fk_shared for insert
  with check (owner = auth.uid() and left(key, 8) = left(auth.uid()::text, 8));
drop policy if exists "shared andra" on fk_shared;
create policy "shared andra" on fk_shared for update
  using (owner = auth.uid() or exists (select 1 from fk_shares s where s.key = fk_shared.key
    and s.owner = fk_shared.owner and s.role = 'edit' and lower(s.member_email) = lower(auth.jwt()->>'email')))
  with check (owner = auth.uid() or exists (select 1 from fk_shares s where s.key = fk_shared.key
    and s.owner = fk_shared.owner and s.role = 'edit' and lower(s.member_email) = lower(auth.jwt()->>'email')));
drop policy if exists "shared ta bort" on fk_shared;
create policy "shared ta bort" on fk_shared for delete using (owner = auth.uid());

drop policy if exists "delade filer visa" on storage.objects;
drop policy if exists "delade filer ladda upp" on storage.objects;
drop policy if exists "delade filer ersatt" on storage.objects;
create policy "delade filer visa" on storage.objects for select
  using (bucket_id = 'fk-files' and (storage.foldername(name))[1] = 's' and (
    left((storage.foldername(name))[2], 8) = left(auth.uid()::text, 8)
    or exists (select 1 from fk_shares s where s.key = (storage.foldername(name))[2]
      and lower(s.member_email) = lower(auth.jwt()->>'email'))));
drop policy if exists "delade filer ladda upp" on storage.objects;
create policy "delade filer ladda upp" on storage.objects for insert
  with check (bucket_id = 'fk-files' and (storage.foldername(name))[1] = 's' and (
    left((storage.foldername(name))[2], 8) = left(auth.uid()::text, 8)
    or exists (select 1 from fk_shares s where s.key = (storage.foldername(name))[2]
      and s.role = 'edit' and lower(s.member_email) = lower(auth.jwt()->>'email'))));
drop policy if exists "delade filer ersatt" on storage.objects;
create policy "delade filer ersatt" on storage.objects for update
  using (bucket_id = 'fk-files' and (storage.foldername(name))[1] = 's' and (
    left((storage.foldername(name))[2], 8) = left(auth.uid()::text, 8)
    or exists (select 1 from fk_shares s where s.key = (storage.foldername(name))[2]
      and s.role = 'edit' and lower(s.member_email) = lower(auth.jwt()->>'email'))));
