-- Бухгалтер (роль acct, сейчас Кристина Сиротина) — полный доступ к сделкам и заявкам на КП всех менеджеров:
-- видит, создаёт, правит и удаляет документы в mgr/<uid>/deals и mgr/<uid>/quotes.
-- Кто бухгалтер, задаётся галочкой роли «Бухгалтер» в настройках CRM (settings/org.roles.acct).
create or replace function public.acct_dq(c text)
returns boolean language sql stable security definer set search_path = public
as $$
  select c ~ '^mgr/[^/]+/(deals|quotes)$'
     and my_old_uid() = any(role_uids('acct', array['u_sirotina']))
$$;
grant execute on function public.acct_dq(text) to authenticated;
revoke execute on function public.acct_dq(text) from anon;

create policy d_acct_dq_sel on public.docs as permissive for select to authenticated using (acct_dq(coll));
create policy d_acct_dq_ins on public.docs as permissive for insert to authenticated with check (acct_dq(coll));
create policy d_acct_dq_upd on public.docs as permissive for update to authenticated using (acct_dq(coll)) with check (acct_dq(coll));
create policy d_acct_dq_del on public.docs as permissive for delete to authenticated using (acct_dq(coll));
