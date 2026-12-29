-- Прайс сезона (docs coll='price') и стоп-цены (coll='price_stop') пока видят только администраторы (Виктор, Мякишева).
-- Применено 2026-12-17 по просьбе Виктора. Когда откроем прайс менеджерам, это правило заменим:
--   price — всем сотрудникам; price_stop — админам и роли «stop» (role_uids('stop', ...)).
create policy d_price_sel on public.docs as restrictive for select to authenticated
  using (coll not in ('price','price_stop') or am_admin());
