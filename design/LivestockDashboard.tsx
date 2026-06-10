"use client";
/**
 * AgroWiki — Livestock Dashboard (Screen 7)
 * Animals list + animal detail card with events, weight history, productivity chart
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const TOKEN = {
  greenDark: "#4A7C59", greenMid: "#6B9E78", amber: "#D4A017", amberLight: "#E8C547",
  beige: "#F5F0E8", beigeDeep: "#EDE8DF", brown: "#3D2B1F", brownLight: "#6B4C3B",
  surface: "#FFFFFF", pageBg: "#FAFAF7", muted: "#7C7269",
};

const STATUS_MAP: Record<string, { label: string; color: string; bg: string }> = {
  lactation: { label: "Лактация", color: TOKEN.greenDark, bg: `${TOKEN.greenDark}15` },
  dry: { label: "Сухостой", color: "#7C5C3E", bg: "#F5EDE3" },
  sick: { label: "Болеет", color: "#D04040", bg: "#FFECEC" },
  calf: { label: "Телёнок", color: TOKEN.amber, bg: `${TOKEN.amber}18` },
  fattening: { label: "Откорм", color: "#5C7A8C", bg: "#E8F2F8" },
};

const ANIMALS = [
  { id: 1, name: "Зорька", identifier: "BY-001", species: "КРС", breed: "Голштинская", birthDate: "12 мар 2019", weight: 487, milk: 22.5, status: "lactation", photo: "https://images.unsplash.com/photo-1546483875-ad9014c88eba?w=120&q=75&auto=format&fit=crop" },
  { id: 2, name: "Белка", identifier: "BY-002", species: "КРС", breed: "Чёрно-пёстрая", birthDate: "5 июн 2020", weight: 432, milk: 18.0, status: "lactation", photo: "https://images.unsplash.com/photo-1517849845537-4d257902454a?w=120&q=75&auto=format&fit=crop" },
  { id: 3, name: "Ночка", identifier: "BY-003", species: "КРС", breed: "Голштинская", birthDate: "22 авг 2018", weight: 510, milk: null, status: "dry", photo: "https://images.unsplash.com/photo-1560493676-04071c5f467b?w=120&q=75&auto=format&fit=crop" },
  { id: 4, name: "Пятнашка", identifier: "BY-004", species: "КРС", breed: "Симментальская", birthDate: "14 янв 2022", weight: 312, milk: null, status: "sick", photo: null },
  { id: 5, name: "Малыш", identifier: "BY-005", species: "КРС", breed: "Голштинская", birthDate: "3 фев 2026", weight: 52, milk: null, status: "calf", photo: null },
  { id: 6, name: "Борец", identifier: "PG-001", species: "Свинья", breed: "Крупная белая", birthDate: "11 окт 2024", weight: 180, milk: null, status: "fattening", photo: null },
];

const EVENTS = [
  { date: "20 май 2026", type: "vaccination", label: "Вакцинация", title: "Вакцина БКЭ-3", note: "Повторная, норма 5 мл в/м" },
  { date: "5 май 2026", type: "inspection", label: "Осмотр", title: "Осмотр ветеринара", note: "Состояние хорошее, дополнений нет" },
  { date: "15 апр 2026", type: "event", label: "Отёл", title: "Роды прошли успешно", note: "Телёнок живой, 42 кг" },
  { date: "10 мар 2026", type: "treatment", label: "Лечение", title: "Мастит правой доли", note: "Пенициллин 5 дней, контроль через 7 дней" },
];

const WEIGHT_HISTORY = [
  { date: "1 мая", w: 487 }, { date: "1 апр", w: 481 }, { date: "1 мар", w: 476 },
  { date: "1 фев", w: 469 }, { date: "1 янв", w: 462 }, { date: "1 дек", w: 455 },
];

const MILK_HISTORY = [
  { date: "18 мая", v: 22.5 }, { date: "17 мая", v: 23.1 }, { date: "16 мая", v: 21.8 },
  { date: "15 мая", v: 22.0 }, { date: "14 мая", v: 24.2 }, { date: "13 мая", v: 23.5 },
  { date: "12 мая", v: 20.9 },
];

function MiniChart({ data, color }: { data: { date: string; v: number }[]; color: string }) {
  const min = Math.min(...data.map(d => d.v));
  const max = Math.max(...data.map(d => d.v));
  const range = max - min || 1;
  const W = 220, H = 60;
  const pts = data.map((d, i) => {
    const x = (i / (data.length - 1)) * W;
    const y = H - ((d.v - min) / range) * (H - 10) - 5;
    return `${x},${y}`;
  });

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={`grad-${color.replace("#","")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.2"/>
          <stop offset="100%" stopColor={color} stopOpacity="0"/>
        </linearGradient>
      </defs>
      <polyline fill={`url(#grad-${color.replace("#","")})`} stroke="none"
        points={`0,${H} ${pts.join(" ")} ${W},${H}`}
      />
      <polyline fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={pts.join(" ")} />
      {data.map((d, i) => {
        const [cx, cy] = pts[i].split(",").map(Number);
        return <circle key={i} cx={cx} cy={cy} r="3" fill={color} stroke="white" strokeWidth="1.5" />;
      })}
    </svg>
  );
}

const EVENT_COLORS: Record<string, string> = {
  vaccination: TOKEN.greenDark, inspection: TOKEN.amber, event: TOKEN.greenMid, treatment: "#D04040",
};

export default function LivestockDashboard() {
  const [selected, setSelected] = useState<typeof ANIMALS[0] | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showAddModal, setShowAddModal] = useState(false);

  const filtered = ANIMALS.filter(a =>
    (statusFilter === "all" || a.status === statusFilter) &&
    (a.name.toLowerCase().includes(search.toLowerCase()) ||
     a.identifier.toLowerCase().includes(search.toLowerCase()) ||
     a.species.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", background: TOKEN.pageBg, minHeight: "100vh" }}>
      <div className="max-w-7xl mx-auto px-6 py-10">

        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-8">
          <div>
            <p className="text-xs font-semibold tracking-widest uppercase mb-1" style={{ color: TOKEN.greenDark }}>Дэшборд</p>
            <h1 className="text-3xl font-bold" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>Животноводство</h1>
          </div>
          <button onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold transition-all"
            style={{ background: TOKEN.greenDark }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "#3a6347"; (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = TOKEN.greenDark; (e.currentTarget as HTMLElement).style.transform = "none"; }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Добавить животное
          </button>
        </div>

        {/* Stat tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Всего голов", value: ANIMALS.length, icon: "🐄", color: TOKEN.greenDark },
            { label: "Лактация", value: ANIMALS.filter(a => a.status === "lactation").length, icon: "🥛", color: TOKEN.greenMid },
            { label: "На лечении", value: ANIMALS.filter(a => a.status === "sick").length, icon: "🏥", color: "#D04040" },
            { label: "Видов", value: [...new Set(ANIMALS.map(a => a.species))].length, icon: "📊", color: TOKEN.amber },
          ].map(s => (
            <div key={s.label} className="rounded-2xl border p-4" style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep }}>
              <div className="text-2xl mb-2">{s.icon}</div>
              <div className="text-2xl font-bold" style={{ color: TOKEN.brown, fontFamily: "'Playfair Display', serif" }}>{s.value}</div>
              <div className="text-xs font-medium mt-0.5" style={{ color: s.color }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6 items-start">
          {/* ── Animals list ── */}
          <div className="rounded-2xl border overflow-hidden" style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep }}>
            {/* Toolbar */}
            <div className="px-5 py-4 border-b flex flex-wrap gap-3 items-center" style={{ borderColor: TOKEN.beigeDeep }}>
              <div className="relative flex-1 min-w-[180px]">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={TOKEN.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                <input type="search" value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Кличка, ID, вид…"
                  className="w-full pl-9 pr-3 py-2 rounded-lg text-sm outline-none border"
                  style={{ borderColor: TOKEN.beigeDeep, background: TOKEN.pageBg, color: TOKEN.brown }}
                />
              </div>
              <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-lg text-sm outline-none border"
                style={{ borderColor: TOKEN.beigeDeep, background: TOKEN.pageBg, color: TOKEN.brown }}
              >
                <option value="all">Все статусы</option>
                <option value="lactation">Лактация</option>
                <option value="dry">Сухостой</option>
                <option value="sick">Болеет</option>
                <option value="calf">Телёнок</option>
                <option value="fattening">Откорм</option>
              </select>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ background: TOKEN.beige }}>
                    {["Животное", "Вид / порода", "Возраст", "Вес", "Удой", "Статус", ""].map(h => (
                      <th key={h} className="px-4 py-3 text-left font-semibold text-xs" style={{ color: TOKEN.brown }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((a, i) => (
                    <tr key={a.id}
                      onClick={() => setSelected(a)}
                      className="border-t cursor-pointer transition-colors"
                      style={{ borderColor: TOKEN.beigeDeep, background: selected?.id === a.id ? `${TOKEN.greenDark}06` : "transparent" }}
                      onMouseEnter={e => { if (selected?.id !== a.id) (e.currentTarget as HTMLElement).style.background = TOKEN.pageBg; }}
                      onMouseLeave={e => { if (selected?.id !== a.id) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl overflow-hidden flex-shrink-0" style={{ background: TOKEN.beigeDeep }}>
                            {a.photo ? <img src={a.photo} alt={a.name} className="w-full h-full object-cover" /> : (
                              <div className="w-full h-full flex items-center justify-center text-xs font-bold" style={{ color: TOKEN.muted }}>{a.name[0]}</div>
                            )}
                          </div>
                          <div>
                            <div className="font-semibold" style={{ color: TOKEN.brown }}>{a.name}</div>
                            <div className="text-xs" style={{ color: TOKEN.muted }}>{a.identifier}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div style={{ color: TOKEN.brown }}>{a.species}</div>
                        <div className="text-xs" style={{ color: TOKEN.muted }}>{a.breed || "—"}</div>
                      </td>
                      <td className="px-4 py-3" style={{ color: TOKEN.muted }}>{a.birthDate}</td>
                      <td className="px-4 py-3 font-semibold" style={{ color: TOKEN.brown }}>{a.weight} кг</td>
                      <td className="px-4 py-3" style={{ color: a.milk ? TOKEN.greenDark : TOKEN.muted }}>{a.milk ? `${a.milk} л/д` : "—"}</td>
                      <td className="px-4 py-3">
                        {STATUS_MAP[a.status] && (
                          <span className="px-2 py-0.5 rounded-full text-xs font-semibold" style={{ color: STATUS_MAP[a.status].color, background: STATUS_MAP[a.status].bg }}>
                            {STATUS_MAP[a.status].label}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <button className="text-xs font-semibold" style={{ color: TOKEN.greenDark }}>Открыть →</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && (
                <div className="py-12 text-center text-sm" style={{ color: TOKEN.muted }}>По запросу ничего не найдено.</div>
              )}
            </div>
          </div>

          {/* ── Animal detail card ── */}
          <AnimatePresence mode="wait">
            {selected ? (
              <motion.div key={selected.id}
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.35 }}
                className="rounded-2xl border overflow-hidden"
                style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep, position: "sticky", top: 80 }}
              >
                {/* Photo header */}
                <div className="relative h-44" style={{ background: TOKEN.beige }}>
                  {selected.photo ? (
                    <img src={selected.photo} alt={selected.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-6xl">🐄</div>
                  )}
                  <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(61,43,31,0.5) 0%, transparent 50%)" }} />
                  <button onClick={() => setSelected(null)}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white transition-colors hover:bg-white/40"
                  >✕</button>
                  <div className="absolute bottom-4 left-4 text-white">
                    <h3 className="text-xl font-bold" style={{ fontFamily: "'Playfair Display', serif" }}>{selected.name}</h3>
                    <p className="text-xs opacity-80">{selected.identifier} · {selected.species}</p>
                  </div>
                  <div className="absolute bottom-4 right-4">
                    {STATUS_MAP[selected.status] && (
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ background: "rgba(255,255,255,0.9)", color: STATUS_MAP[selected.status].color }}>
                        {STATUS_MAP[selected.status].label}
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-5 space-y-5">
                  {/* Params */}
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: "Порода", value: selected.breed || "—" },
                      { label: "Дата рождения", value: selected.birthDate },
                      { label: "Вес", value: `${selected.weight} кг` },
                      { label: "Удой", value: selected.milk ? `${selected.milk} л/д` : "—" },
                    ].map(p => (
                      <div key={p.label} className="rounded-xl p-3" style={{ background: TOKEN.beige }}>
                        <div className="text-xs mb-0.5" style={{ color: TOKEN.muted }}>{p.label}</div>
                        <div className="font-semibold text-sm" style={{ color: TOKEN.brown }}>{p.value}</div>
                      </div>
                    ))}
                  </div>

                  {/* Milk chart */}
                  {selected.milk && (
                    <div>
                      <p className="text-xs font-semibold mb-2" style={{ color: TOKEN.brown }}>Удой, последние 7 дней</p>
                      <MiniChart data={MILK_HISTORY} color={TOKEN.greenDark} />
                    </div>
                  )}

                  {/* Weight chart */}
                  <div>
                    <p className="text-xs font-semibold mb-2" style={{ color: TOKEN.brown }}>Динамика веса, 6 мес.</p>
                    <MiniChart data={WEIGHT_HISTORY.map(d => ({ date: d.date, v: d.w }))} color={TOKEN.amber} />
                  </div>

                  {/* Events timeline */}
                  <div>
                    <p className="text-xs font-semibold mb-3" style={{ color: TOKEN.brown }}>История событий</p>
                    <div className="space-y-3">
                      {EVENTS.map((ev, i) => (
                        <div key={i} className="flex gap-3">
                          <div className="flex flex-col items-center">
                            <div className="w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: EVENT_COLORS[ev.type] || TOKEN.muted }} />
                            {i < EVENTS.length - 1 && <div className="w-0.5 flex-1 mt-1" style={{ background: TOKEN.beigeDeep }} />}
                          </div>
                          <div className="pb-3 min-w-0">
                            <div className="flex items-center gap-2 mb-0.5">
                              <span className="text-xs font-semibold" style={{ color: TOKEN.brown }}>{ev.title}</span>
                              <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: `${EVENT_COLORS[ev.type]}15`, color: EVENT_COLORS[ev.type] }}>{ev.label}</span>
                            </div>
                            <p className="text-xs" style={{ color: TOKEN.muted }}>{ev.note}</p>
                            <p className="text-xs mt-0.5" style={{ color: TOKEN.muted }}>{ev.date}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <a href={`/animals/${selected.id}`} className="block w-full py-2.5 rounded-xl text-center text-sm font-semibold text-white" style={{ background: TOKEN.greenDark }}>
                    Открыть полную карточку →
                  </a>
                </div>
              </motion.div>
            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 0.6 }} exit={{ opacity: 0 }}
                className="rounded-2xl border p-10 text-center" style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep, borderStyle: "dashed" }}
              >
                <div className="text-4xl mb-3">🐄</div>
                <p className="text-sm" style={{ color: TOKEN.muted }}>Выберите животное в таблице слева, чтобы увидеть подробности</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Add animal modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: "rgba(61,43,31,0.45)", backdropFilter: "blur(4px)" }}
            onClick={e => { if (e.target === e.currentTarget) setShowAddModal(false); }}
          >
            <motion.div initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.92, opacity: 0 }}
              className="w-full max-w-lg rounded-3xl overflow-auto max-h-[90vh]"
              style={{ background: TOKEN.surface }}
            >
              <div className="px-7 py-5 border-b flex items-center justify-between" style={{ borderColor: TOKEN.beigeDeep }}>
                <h3 className="font-bold text-lg" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>Новая карточка животного</h3>
                <button onClick={() => setShowAddModal(false)} className="w-8 h-8 flex items-center justify-center rounded-lg" style={{ color: TOKEN.muted }}>✕</button>
              </div>
              <div className="p-7 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <label className="block">
                    <span className="text-xs font-semibold block mb-1" style={{ color: TOKEN.brown }}>ID / бирка *</span>
                    <input className="w-full rounded-xl px-3 py-2.5 text-sm border outline-none" style={{ borderColor: TOKEN.beigeDeep }} placeholder="BY-007" />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold block mb-1" style={{ color: TOKEN.brown }}>Кличка *</span>
                    <input className="w-full rounded-xl px-3 py-2.5 text-sm border outline-none" style={{ borderColor: TOKEN.beigeDeep }} placeholder="Розка" />
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <label className="block">
                    <span className="text-xs font-semibold block mb-1" style={{ color: TOKEN.brown }}>Вид *</span>
                    <input className="w-full rounded-xl px-3 py-2.5 text-sm border outline-none" style={{ borderColor: TOKEN.beigeDeep }} defaultValue="КРС" />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold block mb-1" style={{ color: TOKEN.brown }}>Порода</span>
                    <input className="w-full rounded-xl px-3 py-2.5 text-sm border outline-none" style={{ borderColor: TOKEN.beigeDeep }} placeholder="Голштинская" />
                  </label>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <label className="block">
                    <span className="text-xs font-semibold block mb-1" style={{ color: TOKEN.brown }}>Дата рождения</span>
                    <input type="date" className="w-full rounded-xl px-3 py-2.5 text-sm border outline-none" style={{ borderColor: TOKEN.beigeDeep }} />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold block mb-1" style={{ color: TOKEN.brown }}>Вес, кг</span>
                    <input type="number" className="w-full rounded-xl px-3 py-2.5 text-sm border outline-none" style={{ borderColor: TOKEN.beigeDeep }} placeholder="420" />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold block mb-1" style={{ color: TOKEN.brown }}>Статус</span>
                    <select className="w-full rounded-xl px-3 py-2.5 text-sm border outline-none" style={{ borderColor: TOKEN.beigeDeep }}>
                      <option value="lactation">Лактация</option>
                      <option value="dry">Сухостой</option>
                      <option value="calf">Телёнок</option>
                      <option value="fattening">Откорм</option>
                      <option value="sick">Болеет</option>
                    </select>
                  </label>
                </div>
                <div className="flex gap-3 pt-2">
                  <button className="flex-1 py-3 rounded-xl text-white text-sm font-semibold" style={{ background: TOKEN.greenDark }}>Сохранить</button>
                  <button onClick={() => setShowAddModal(false)} className="px-5 py-3 rounded-xl text-sm border" style={{ borderColor: TOKEN.beigeDeep, color: TOKEN.muted }}>Отмена</button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
