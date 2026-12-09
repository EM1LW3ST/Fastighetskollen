-- Inbjudningskod för nya konton. Kör i Supabase › SQL Editor. Kan köras flera gånger.
-- Byt kod senare genom att köra:  update public.fk_invite set code = 'NY-KOD' where id = 1;

create table if not exists public.fk_invite (id int primary key default 1, code text not null);
alter table public.fk_invite enable row level security;   -- inga policies: ingen kan läsa tabellen direkt
insert into public.fk_invite (id, code) values (1, 'GF-2027')
  on conflict (id) do update set code = excluded.code;

create or replace function public.fk_check_invite() returns trigger
language plpgsql security definer set search_path = public as $$
declare c text;
begin
  select code into c from public.fk_invite where id = 1;
  if c is not null and upper(trim(coalesce(new.raw_user_meta_data->>'invite',''))) <> upper(trim(c)) then
    raise exception 'Fel inbjudningskod';
  end if;
  return new;
end $$;

drop trigger if exists fk_invite_check on auth.users;
create trigger fk_invite_check before insert on auth.users
  for each row execute function public.fk_check_invite();

-- Inloggade medlemmar kan läsa koden (för att bjuda in andra)
create or replace function public.fk_invite_code() returns text
language sql security definer set search_path = public stable as $$
  select code from public.fk_invite where id = 1
$$;
revoke all on function public.fk_invite_code() from public, anon;
grant execute on function public.fk_invite_code() to authenticated;
