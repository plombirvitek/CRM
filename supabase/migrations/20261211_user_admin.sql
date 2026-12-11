-- Логины сотрудников из настроек CRM.
-- user_admin: кто может добавлять/убирать логины (только Виктор). Клиент поменять это не может: на profiles нет политик записи.
-- disabled: «Убрать» — вход закрывается сразу (my_old_uid() даёт null, строгие политики прячут все данные), записи остаются.
alter table public.profiles add column if not exists user_admin boolean not null default false;
alter table public.profiles add column if not exists disabled boolean not null default false;
update public.profiles set user_admin = true where user_id = (select id from auth.users where email = 'viktor@crm.fmrus.kz');
create or replace function public.my_old_uid() returns text language sql stable security definer set search_path to 'public'
as $function$ select old_uid from profiles where user_id = auth.uid() and not disabled $function$;
create or replace function public.am_admin() returns boolean language sql stable security definer set search_path to 'public'
as $function$ select coalesce((select is_admin from profiles where user_id = auth.uid() and not disabled), false) $function$;
