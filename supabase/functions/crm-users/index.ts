// Логины сотрудников CRM: список, добавить, сменить пароль, убрать (закрыть вход), вернуть.
// Доступ только у профиля с user_admin = true. Ключ администратора берётся из окружения функции и в браузер не попадает.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const out = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const DOM = "@crm.fmrus.kz";
const FOREVER = "876000h";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return out({ error: "Метод не поддерживается" }, 405);

  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // кто вызывает
  const tok = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!tok) return out({ error: "Нужно войти в CRM" }, 401);
  const { data: who, error: we } = await sb.auth.getUser(tok);
  if (we || !who?.user) return out({ error: "Нужно войти в CRM" }, 401);
  const { data: me } = await sb.from("profiles").select("user_admin,disabled").eq("user_id", who.user.id).maybeSingle();
  if (!me?.user_admin || me.disabled) return out({ error: "Только для владельца CRM" }, 403);

  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return out({ error: "Неверный запрос" }, 400); }
  const action = String(b.action || "");
  const pwOk = (p: string) => p.length >= 8 && p.length <= 72;

  if (action === "list") {
    const { data: ps, error: pe } = await sb.from("profiles").select("user_id,old_uid,name,is_admin,user_admin,disabled");
    if (pe) return out({ error: pe.message }, 500);
    // последнее действие: самая свежая запись в кабинете сотрудника (журнал, хозяйства, сделки…), без GPS — его пишет автосинхронизация
    const act = new Map<string, string | null>();
    await Promise.all((ps || []).map(async (p) => {
      const { data } = await sb.from("docs").select("updated_at").like("coll", "mgr/" + p.old_uid + "/%")
        .not("coll", "like", "%/gps").order("updated_at", { ascending: false }).limit(1);
      act.set(p.user_id, data?.[0]?.updated_at || null);
    }));
    const pm = new Map((ps || []).map((p) => [p.user_id, p]));
    const users = [];
    for (let page = 1; page < 50; page++) {
      const { data, error } = await sb.auth.admin.listUsers({ page, perPage: 200 });
      if (error) return out({ error: error.message }, 500);
      users.push(...data.users);
      if (data.users.length < 200) break;
    }
    return out({
      users: users.map((u) => {
        const p = pm.get(u.id);
        return {
          id: u.id,
          login: (u.email || "").replace(DOM, ""),
          name: p?.name || "",
          admin: !!p?.is_admin,
          owner: !!p?.user_admin,
          off: !!p?.disabled || !p,
          last: u.last_sign_in_at || null,
          act: act.get(u.id) || null,
        };
      }),
    });
  }

  if (action === "create") {
    const login = String(b.login || "").trim().toLowerCase();
    const name = String(b.name || "").trim();
    const pw = String(b.password || "");
    if (!/^[a-z0-9][a-z0-9._-]{1,29}$/.test(login)) return out({ error: "Логин: 2–30 латинских букв или цифр (можно точку, дефис)" }, 400);
    if (name.length < 2 || name.length > 80) return out({ error: "Укажите фамилию и имя" }, 400);
    if (!pwOk(pw)) return out({ error: "Пароль не короче 8 символов" }, 400);
    let oldUid = "u_" + login.replace(/[^a-z0-9]/g, "_");
    const { data: same } = await sb.from("profiles").select("user_id").eq("old_uid", oldUid).maybeSingle();
    if (same) oldUid += "_" + crypto.randomUUID().slice(0, 6);
    const { data: c, error: ce } = await sb.auth.admin.createUser({ email: login + DOM, password: pw, email_confirm: true });
    if (ce || !c?.user) return out({ error: /already|registered|exists/i.test(ce?.message || "") ? "Такой логин уже есть" : (ce?.message || "Не удалось создать") }, 400);
    const { error: ie } = await sb.from("profiles").insert({ user_id: c.user.id, old_uid: oldUid, name, is_admin: false });
    if (ie) { await sb.auth.admin.deleteUser(c.user.id); return out({ error: "Не удалось создать профиль: " + ie.message }, 500); }
    return out({ ok: true, id: c.user.id });
  }

  // действия над существующим логином: руководителей и себя не трогаем
  const id = String(b.id || "");
  if (!/^[0-9a-f-]{36}$/.test(id)) return out({ error: "Неверный запрос" }, 400);
  if (id === who.user.id) return out({ error: "Свой логин здесь не меняется" }, 400);
  const { data: tp } = await sb.from("profiles").select("is_admin,user_admin").eq("user_id", id).maybeSingle();
  if (tp?.is_admin || tp?.user_admin) return out({ error: "Логины руководителей здесь не меняются" }, 403);

  if (action === "password") {
    const pw = String(b.password || "");
    if (!pwOk(pw)) return out({ error: "Пароль не короче 8 символов" }, 400);
    const { error } = await sb.auth.admin.updateUserById(id, { password: pw });
    return error ? out({ error: error.message }, 500) : out({ ok: true });
  }
  if (action === "off" || action === "on") {
    const off = action === "off";
    if (!tp) return out({ error: "У логина нет профиля" }, 400);
    const { error: pe } = await sb.from("profiles").update({ disabled: off }).eq("user_id", id);
    if (pe) return out({ error: pe.message }, 500);
    const { error } = await sb.auth.admin.updateUserById(id, { ban_duration: off ? FOREVER : "none" });
    return error ? out({ error: error.message }, 500) : out({ ok: true });
  }
  return out({ error: "Неизвестное действие" }, 400);
});
