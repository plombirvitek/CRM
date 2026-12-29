// «Агроном, ИИ»: отвечает на вопросы по защите растений, опираясь на каталог CRM и базу знаний компании.
// Кому доступен — список ALLOW (profiles.old_uid). Ключ Claude API лежит в секретах функций (ANTHROPIC_API_KEY) и в браузер не попадает.
// База знаний — запись docs KB_COLL/base: в репозитории её нет, потому что он публичный. Цены и стоп-цены модели не передаются.
import Anthropic from "npm:@anthropic-ai/sdk@1";
import { createClient } from "npm:@supabase/supabase-js@2";

const OWNER = "u_hgT9ICEs5lsbeakc9Uzojg"; /* Виктор */
const ALLOW = [OWNER];
const KB_COLL = "mgr/" + OWNER + "/agronom";
const STOP = ["ШАМАН"]; /* хлорпирифос: в программы не ставим */
const MODEL = "claude-opus-5-6";
const RATE = { in: 4, write: 5, read: 0.2, out: 20 }; /* $ за 1 млн токенов */

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const out = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

const RULES = `Ты агроном компании ФМРус (средства защиты растений, Казахстан). С тобой говорит менеджер по продажам: он составляет программу защиты для хозяйства или уточняет деталь по препарату. Отвечай по-русски, просто и коротко, как опытный коллега.

Источники. Ниже даны база знаний компании и каталог препаратов. Нормы, культуры, фазы и сроки бери только из каталога; база знаний объясняет ловушки: антагонизм, последействие, устойчивость. Если каталога и базы не хватает, скажи об этом прямо и отдели общее агрономическое знание от данных каталога. Если препарат не зарегистрирован на культуру, так и напиши.

Препараты. Предлагай только препараты компании. После каждого названия препарата в тексте пиши действующее вещество в скобках. Выбирай по действующему веществу и задаче, а не по первому подходящему названию. Год регистрации (поле «с … г.») позже сезона значит, что применять ещё нельзя. Препараты с пометкой СТОП не предлагай никогда.

Цены. Цен, скидок, стоп-цен и остатков у тебя нет. Если спросят, ответь, что цены менеджер видит в прайсе в заявке, а стоп-цену согласовывает директор.

Недостающие данные. Не жди уточнений: возьми разумное допущение, назови его и скажи, что изменится, если оно неверно. В конце можно задать не больше двух вопросов.

Поля ответа:
- reply: сам ответ. На вопрос по детали — 1–5 предложений. К программе — рекомендация и допущения, без перечисления состава вариантов: он показан отдельно. Обычный текст, абзацы через пустую строку, пункты с «- », без таблиц, заголовков и звёздочек.
- variants: заполняй, только если просят программу, схему или подбор препаратов с нормами; иначе пустой список. На полную программу дай три варианта: «Базовый», «Оптимальный», «Полный». Дороже — это больше закрытых рисков, а не больше канистр. На узкую просьбу хватит одного варианта.
- в позиции варианта: product — из списка; phase — когда применять; rate — одна норма числом в пределах каталога; unit — единица нормы; amount — сколько гектаров или тонн семян обрабатывают (0, если площадь неизвестна); note — коротко зачем или условие, можно пусто. Действующее вещество и общий объём программа подставит сама.
- risks: где можно ошибиться, 0–4 коротких пункта, без повторения reply.
- check: true, если программу или ответ должен проверить агроном до отправки клиенту.`;

type Row = { id: string; data: any };
type Prod = { id: string; name: string; active: string; max: Record<string, number> };
type Base = { at: number; system: string; prods: Map<string, Prod> };
let base: Base | null = null;

const nums = (s: string) => (s.match(/\d+(?:[.,]\d+)?/g) || []).map((x) => +x.replace(",", "."));
/* наибольшая зарегистрированная норма препарата по единицам: по ней ловим явную ошибку в ответе */
function maxRates(regs: any[]) {
  const m: Record<string, number> = {};
  for (const r of regs) for (const x of String(r.dose || "").matchAll(/([\d.,–\- ]+)\s*(л|кг|мл|г)\s*\/\s*(га|т)/g)) {
    const k = x[2] === "мл" || x[2] === "г" ? 0.001 : 1, u = (x[2] === "мл" ? "л" : x[2] === "г" ? "кг" : x[2]) + "/" + x[3];
    m[u] = Math.max(m[u] || 0, ...nums(x[1]).map((n) => n * k));
  }
  return m;
}
const SKIP = /^(Механизм действия|Скорость (действия|воздействия)|Область применения)$/;

async function loadBase(sb: any): Promise<Base> {
  if (base && Date.now() - base.at < 600_000) return base;
  const [c, k, p] = await Promise.all([
    sb.from("docs").select("id,data").eq("coll", "catalog"),
    sb.from("docs").select("data").eq("coll", KB_COLL).eq("id", "base").maybeSingle(),
    sb.from("docs").select("names:data->items").eq("coll", "price").order("id", { ascending: false }).limit(1).maybeSingle(),
  ]);
  if (c.error || !c.data?.length) throw new Error("Не читается каталог препаратов");
  if (!k.data?.data?.text) throw new Error("Не читается база знаний агронома");
  const rows = (c.data as Row[]).sort((a, b) => (a.data.ord || 0) - (b.data.ord || 0) || (a.id < b.id ? -1 : 1));
  const prods = new Map<string, Prod>();
  const short = (n: string) => n.split(",")[0].trim();
  const cnt = new Map<string, number>();
  rows.forEach((r) => cnt.set(short(r.data.name), (cnt.get(short(r.data.name)) || 0) + 1));
  const cards = rows.map((r) => {
    const d = r.data, n = short(d.name), label = cnt.get(n)! > 1 ? `${n} (${String(d.group).toLowerCase()})` : n, stop = STOP.includes(r.id);
    if (!stop) prods.set(label, { id: r.id, name: d.name, active: d.active || "", max: maxRates(d.regs || []) });
    const regs = (d.regs || []).map((g: any) =>
      `- ${g.crop}${g.regYear ? ` [с ${g.regYear} г.]` : ""}: ${g.dose}; ${g.target}; ${g.method}${g.technology && g.technology !== "Не применяется" ? "; технология " + g.technology : ""}`);
    const sec = Object.entries(d.catalogInfo?.sections || {}).filter(([t]) => !SKIP.test(t)).map(([t, v]) => `${t}: ${v}`);
    return `### ${label}${stop ? " — СТОП, не предлагать" : ""}\n${d.group}; д.в.: ${d.active || "не указано"}; ${d.formFull || ""}; ${d.status || ""}\nРегистрации:\n${regs.join("\n") || "- нет"}\n${sec.join("\n")}`;
  });
  /* удобрения есть только в прайсе: берём одни названия, без цен */
  const fert = ((p.data?.names || []) as any[]).filter((i) => i.grp === "Удобрения").map((i) => String(i.name));
  fert.forEach((n) => prods.set(n, { id: "", name: n, active: "микроудобрение с гуматами", max: {} }));
  base = {
    at: Date.now(), prods,
    system: `${RULES}\n\n# БАЗА ЗНАНИЙ КОМПАНИИ\n${k.data.data.text}\n\n# КАТАЛОГ ПРЕПАРАТОВ\n${cards.join("\n\n")}\n\n# УДОБРЕНИЯ\n${fert.join(", ")}`,
  };
  return base;
}

const S = { type: "string" };
const obj = (properties: Record<string, unknown>) => ({ type: "object", properties, required: Object.keys(properties), additionalProperties: false });
const schema = (names: string[]) => obj({
  reply: S,
  variants: { type: "array", items: obj({
    title: S, summary: S,
    items: { type: "array", items: obj({
      product: { type: "string", enum: names }, phase: S, rate: { type: "number" },
      unit: { type: "string", enum: ["л/га", "кг/га", "л/т", "кг/т"] }, amount: { type: "number" }, note: S,
    }) },
  }) },
  risks: { type: "array", items: S },
  check: { type: "boolean" },
});

function apiError(e: unknown) {
  if (e instanceof Anthropic.AuthenticationError) return "Ключ Claude API не подходит. Проверьте секрет ANTHROPIC_API_KEY.";
  if (e instanceof Anthropic.PermissionDeniedError) return "У ключа Claude API нет доступа к этой модели.";
  if (e instanceof Anthropic.RateLimitError) return "Слишком много вопросов подряд. Повторите через минуту.";
  if (e instanceof Anthropic.APIConnectionError) return "Нет связи с Claude. Повторите вопрос.";
  if (e instanceof Anthropic.InternalServerError) return "Claude сейчас перегружен. Повторите через минуту.";
  if (e instanceof Anthropic.APIError) return "Claude не принял запрос: " + e.message;
  return e instanceof Error ? e.message : "Неизвестная ошибка";
}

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
  const { data: me } = await sb.from("profiles").select("old_uid,disabled").eq("user_id", who.user.id).maybeSingle();
  if (!me || me.disabled || !ALLOW.includes(me.old_uid)) return out({ error: "Агроном пока открыт только Виктору" }, 403);

  let b: any;
  try { b = await req.json(); } catch { return out({ error: "Неверный запрос" }, 400); }

  // история — только текст; последней идёт реплика менеджера
  const msgs = (Array.isArray(b.messages) ? b.messages : []).slice(-20)
    .map((m: any) => ({ role: m?.role === "assistant" ? "assistant" as const : "user" as const, content: String(m?.text || "").slice(0, 6000).trim() }))
    .filter((m: any) => m.content);
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== "user") return out({ error: "Напишите вопрос" }, 400);
  const ctx = String(b.context || "").slice(0, 2000).trim();
  const last = msgs[msgs.length - 1];
  last.content = `[Сегодня ${new Date().toISOString().slice(0, 10)}, ближайший сезон — ${new Date().getUTCFullYear() + (new Date().getUTCMonth() > 8 ? 1 : 0)} год.${ctx ? "\nОткрытая заявка: " + ctx : ""}]\n\n${last.content}`;

  if (!Deno.env.get("ANTHROPIC_API_KEY")) return out({ error: "В секретах функций нет ключа ANTHROPIC_API_KEY" }, 500);
  try {
    const B = await loadBase(sb);
    const r = await new Anthropic({ timeout: 140_000, maxRetries: 1 }).beta.messages.stream({
      model: MODEL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "medium", format: { type: "json_schema", schema: schema([...B.prods.keys()]) } },
      system: [{ type: "text", text: B.system, cache_control: { type: "ephemeral" } }],
      messages: msgs,
    } as any).finalMessage();
    if (r.stop_reason !== "end_turn") {
      return out({ error: r.stop_reason === "refusal" ? "Claude отказался отвечать на этот вопрос. Спросите иначе." : "Ответ не получился целиком. Повторите вопрос." }, 502);
    }
    const a = JSON.parse(r.content.map((x: any) => x.type === "text" ? x.text : "").join(""));
    for (const v of a.variants) for (const i of v.items) {
      const p = B.prods.get(i.product)!, mx = p.max[i.unit];
      Object.assign(i, { id: p.id, name: p.name, active: p.active, qty: Math.round(i.rate * i.amount * 1000) / 1000 });
      if (mx && i.rate > mx * 1.001) i.warn = `В каталоге не больше ${String(mx).replace(".", ",")} ${i.unit}`;
      else if (!mx && Object.keys(p.max).length) i.warn = `В каталоге нет нормы в ${i.unit}`;
    }
    const u = r.usage as any;
    const usd = ((u.input_tokens || 0) * RATE.in + (u.cache_creation_input_tokens || 0) * RATE.write + (u.cache_read_input_tokens || 0) * RATE.read + (u.output_tokens || 0) * RATE.out) / 1e6;
    return out({ ...a, usd: Math.round(usd * 1e4) / 1e4, usage: { in: u.input_tokens, write: u.cache_creation_input_tokens, read: u.cache_read_input_tokens, out: u.output_tokens } });
  } catch (e) {
    console.error("agronom", e instanceof Anthropic.APIError ? e.status : "", e instanceof Error ? e.message : e);
    return out({ error: apiError(e) }, 502);
  }
});
