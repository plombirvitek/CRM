-- Стоп-цены прайса (docs coll='price_stop') читают только администраторы и роль «stop» из настроек (settings/org roles.stop).
-- По умолчанию роль: Бурковский Николай, Жукашев Абай, Екатеринский Вячеслав. Пишут только администраторы (общие правила d_ins/d_upd).
create policy d_pstop_sel on public.docs as restrictive for select to authenticated
  using (coll <> 'price_stop' or am_admin() or my_old_uid() = any(role_uids('stop', array['u_DwxWJgsbFM85c9jjFs1SdQ','u_wN8aim6j7HDRRNVqEUd3PQ','u_39IVrASp4NjfURShmDb1eQ'])));
