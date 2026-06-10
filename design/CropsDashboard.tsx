"use client";
/**
 * AgroWiki — Crops Dashboard (Screen 8)
 * Fields list, field detail card, work calendar
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const TOKEN = {
  greenDark: "#4A7C59", greenMid: "#6B9E78", amber: "#D4A017", amberLight: "#E8C547",
  beige: "#F5F0E8", beigeDeep: "#EDE8DF", brown: "#3D2B1F", brownLight: "#6B4C3B",
  surface: "#FFFFFF", pageBg: "#FAFAF7", muted: "#7C7269",
};

const OP_COLORS: Record<string, { label: string; color: string; bg: string }> = {
  sowing:      { label: "Посев",     color: TOKEN.greenDark, bg: `${TOKEN.greenDark}15` },
  fertilizing: { label: "Подкормка", color: "#7C5C3E",       bg: "#F5EDE3" },
  treatment:   { label: "Обработка", color: "#D04040",        bg: "#FFECEC" },
  harvesting:  { label: "Уборка",    color: TOKEN.amber,      bg: `${TOKEN.amber}18` },
  inspection:  { label: "Осмотр",    color: "#5C7A8C",        bg: "#E8F2F8" },
  watering:    { label: "Полив",     color: "#3A8FB5",        bg: "#E0F3FC" },
};

const FIELDS = [
  { id: 1, name: "Поле №1", code: "П-01", area: 8.5, crop: "Пшеница озимая", variety: "Богатка", phase: "Кущение", soil: "Суглинок", status: "active" },
  { id: 2, name: "Поле №2", code: "П-02", area: 12.0, crop: "Рапс яровой", variety: "Оливин", phase: "Вегетация", soil: "Чернозём", status: "active" },
  { id: 3, name: "Поле №3", code: "П-03", area: 6.3, crop: "Картофель", variety: "Скарб", phase: "Посадка", soil: "Лёгкий суглинок", status: "active" },
  { id: 4, name: "Поле №4", code: "П-04", area: 9.8, crop: "Ячмень яровой", variety: "Бровар", phase: "Посев", soil: "Суглинок", status: "active" },
  { id: 5, name: "Поле №5", code: "П-05", area: 4.2, crop: null, variety: null, phase: null, soil: "Торфяник", status: "idle" },
  { id: 6, name: "Поле №6", code: "П-06", area: 7.5, crop: "Кукуруза", variety: "Полтавский 295", phase: "Подготовка", soil: "Суглинок", status: "active" },
];

const OPERATIONS = [
  { date: "22 май 2026", type: "fertilizing", title: "Внесение карбамида", field: "Поле №1", amount: "120 кг/га" },
  { date: "20 май 2026", type: "treatment", title: "Фунгицидная обработка", field: "Поле №2", amount: "2 л/га" },
  { date: "18 май 2026", type: "sowing", title: "Посев ячменя", field: "Поле №4", amount: "180 кг/га" },
  { date: "15 май 2026", type: "inspection", title: "Агрономический осмотр", field: "Поле №3", amount: null },
  { date: "12 май 2026", type: "watering", title: "Полив", field: "Поле №5", amount: "40 мм" },
];

const CALENDAR_WEEKS = [
  { week: "19–25 мая", ops: [
    { day: "Пн", title: "Внесение карбамида П-1", type: "fertilizing" },
    { day: "Ср", title: "Фунгицид П-2", type: "treatment" },
    { day: "Пт", title: "Осмотр П-4", type: "inspection" },
  ]},
  { week: "26 мая – 1 июн", ops: [
    { day: "Вт", title: "Посадка картофеля П-3", type: "sowing" },
    { day: "Чт", title: "Гербицид П-1", type: "treatment" },
    { day: "Сб", title: "Контрольный учёт П-2", type: "inspection" },
  ]},
];

export default function CropsDashboard() {
  const [selected, setSelected] = useState<typeof FIELDS[0] | null>(null);
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);

  const totalArea = FIELDS.reduce((s, f) => s + f.area, 0);
  const filtered = FIELDS.filter(f =>
    f.name.toLowerCase().includes(search.toLowerCase()) ||
    (f.crop || "").toLowerCase().includes(search.toLowerCase()) ||
    f.code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", background: TOKEN.pageBg, minHeight: "100vh" }}>
      <div className="max-w-7xl mx-auto px-6 py-10">

        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-8">
          <div>
            <p className="text-xs font-semibold tracking-widest uppercase mb-1" style={{ color: TOKEN.greenDark }}>Дэшборд</p>
            <h1 className="text-3xl font-bold" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>Растениеводство</h1>
          </div>
          <button onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold transition-all"
            style={{ background: TOKEN.greenDark }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "#3a6347"; (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = TOKEN.greenDark; (e.currentTarget as HTMLElement).style.transform = "none"; }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Добавить поле
          </button>
        </div>

        {/* Stat tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Полей", value: FIELDS.length, icon: "🗺️", color: "#7C5C3E" },
            { label: "Гектаров", value: totalArea.toFixed(1), icon: "📐", color: TOKEN.greenDark },
            { label: "Активных", value: FIELDS.filter(f => f.status === "active").length, icon: "🌱", color: TOKEN.greenMid },
            { label: "Культур", value: [...new Set(FIELDS.filter(f => f.crop).map(f => f.crop))].length, icon: "🌾", color: TOKEN.amber },
          ].map(s => (
            <div key={s.label} className="rounded-2xl border p-4" style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep }}>
              <div className="text-2xl mb-2">{s.icon}</div>
              <div className="text-2xl font-bold" style={{ color: TOKEN.brown, fontFamily: "'Playfair Display', serif" }}>{s.value}</div>
              <div className="text-xs font-medium mt-0.5" style={{ color: s.color }}>{s.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">

          {/* ── Left column ── */}
          <div className="space-y-6">
            {/* Fields list */}
            <div className="rounded-2xl border overflow-hidden" style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep }}>
              <div className="px-5 py-4 border-b flex gap-3 items-center" style={{ borderColor: TOKEN.beigeDeep }}>
                <h3 className="font-bold text-sm flex-1" style={{ color: TOKEN.brown }}>Реестр полей</h3>
                <div className="relative">
                  <svg className="absolute left-3 top-1/2 -translate-y-1/2" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={TOKEN.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                  </svg>
                  <input type="search" value={search} onChange={e => setSearch(e.target.value)}
                    placeholder="Поиск…" className="pl-8 pr-3 py-1.5 rounded-lg text-xs border outline-none"
                    style={{ borderColor: TOKEN.beigeDeep, width: 160 }}
                  />
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ background: TOKEN.beige }}>
                      {["Поле", "Площадь", "Культура", "Сорт", "Фаза", ""].map(h => (
                        <th key={h} className="px-4 py-2.5 text-left font-semibold text-xs" style={{ color: TOKEN.brown }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(f => (
                      <tr key={f.id} onClick={() => setSelected(f)} className="border-t cursor-pointer transition-colors"
                        style={{ borderColor: TOKEN.beigeDeep, background: selected?.id === f.id ? `${TOKEN.greenDark}06` : "transparent" }}
                        onMouseEnter={e => { if (selected?.id !== f.id) (e.currentTarget as HTMLElement).style.background = TOKEN.pageBg; }}
                        onMouseLeave={e => { if (selected?.id !== f.id) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                      >
                        <td className="px-4 py-3">
                          <div className="font-semibold" style={{ color: TOKEN.brown }}>{f.name}</div>
                          <div className="text-xs" style={{ color: TOKEN.muted }}>{f.code}</div>
                        </td>
                        <td className="px-4 py-3 font-semibold" style={{ color: TOKEN.brown }}>{f.area} га</td>
                        <td className="px-4 py-3" style={{ color: f.crop ? TOKEN.brown : TOKEN.muted }}>{f.crop || "—"}</td>
                        <td className="px-4 py-3 text-xs" style={{ color: TOKEN.muted }}>{f.variety || "—"}</td>
                        <td className="px-4 py-3">
                          {f.phase ? (
                            <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ background: `${TOKEN.greenDark}15`, color: TOKEN.greenDark }}>{f.phase}</span>
                          ) : <span style={{ color: TOKEN.muted }}>—</span>}
                        </td>
                        <td className="px-4 py-3">
                          <button className="text-xs font-semibold" style={{ color: TOKEN.greenDark }}>→</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Work calendar */}
            <div className="rounded-2xl border" style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep }}>
              <div className="px-5 py-4 border-b" style={{ borderColor: TOKEN.beigeDeep }}>
                <h3 className="font-bold text-sm" style={{ color: TOKEN.brown }}>Календарь работ</h3>
              </div>
              <div className="divide-y" style={{ borderColor: TOKEN.beigeDeep }}>
                {CALENDAR_WEEKS.map(week => (
                  <div key={week.week} className="px-5 py-4">
                    <p className="text-xs font-semibold mb-3" style={{ color: TOKEN.muted }}>{week.week}</p>
                    <div className="space-y-2">
                      {week.ops.map((op, i) => (
                        <div key={i} className="flex items-center gap-3">
                          <span className="text-xs font-bold w-5" style={{ color: TOKEN.muted }}>{op.day}</span>
                          <div className="flex-1 flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full" style={{ background: OP_COLORS[op.type]?.color || TOKEN.muted }} />
                            <span className="text-sm" style={{ color: TOKEN.brown }}>{op.title}</span>
                            <span className="ml-auto text-xs px-2 py-0.5 rounded-full" style={{ background: OP_COLORS[op.type]?.bg, color: OP_COLORS[op.type]?.color }}>
                              {OP_COLORS[op.type]?.label}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent operations */}
            <div className="rounded-2xl border" style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep }}>
              <div className="px-5 py-4 border-b" style={{ borderColor: TOKEN.beigeDeep }}>
                <h3 className="font-bold text-sm" style={{ color: TOKEN.brown }}>Последние операции</h3>
              </div>
              <div className="divide-y" style={{ borderColor: TOKEN.beigeDeep }}>
                {OPERATIONS.map((op, i) => (
                  <div key={i} className="px-5 py-3 flex items-center gap-4">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: OP_COLORS[op.type]?.color || TOKEN.muted }} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium" style={{ color: TOKEN.brown }}>{op.title}</span>
                        <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: OP_COLORS[op.type]?.bg, color: OP_COLORS[op.type]?.color }}>{OP_COLORS[op.type]?.label}</span>
                      </div>
                      <p className="text-xs" style={{ color: TOKEN.muted }}>{op.field}{op.amount ? ` · ${op.amount}` : ""}</p>
                    </div>
                    <span className="text-xs flex-shrink-0" style={{ color: TOKEN.muted }}>{op.date}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Field detail ── */}
          <AnimatePresence mode="wait">
            {selected ? (
              <motion.div key={selected.id}
                initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }}
                transition={{ duration: 0.3 }}
                className="rounded-2xl border"
                style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep, position: "sticky", top: 80 }}
              >
                {/* Header */}
                <div className="p-6 border-b" style={{ borderColor: TOKEN.beigeDeep, background: `linear-gradient(135deg, ${TOKEN.greenDark}10 0%, ${TOKEN.beige} 100%)` }}>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-xl font-bold" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>{selected.name}</h3>
                      <p className="text-xs" style={{ color: TOKEN.muted }}>{selected.code} · {selected.soil}</p>
                    </div>
                    <button onClick={() => setSelected(null)} className="text-sm" style={{ color: TOKEN.muted }}>✕</button>
                  </div>
                  <div className="flex items-center gap-3 mt-3">
                    <span className="text-2xl font-bold" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>{selected.area} га</span>
                    {selected.phase && (
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ background: `${TOKEN.greenDark}15`, color: TOKEN.greenDark }}>{selected.phase}</span>
                    )}
                  </div>
                </div>

                <div className="p-6 space-y-5">
                  {/* Current cycle */}
                  <div>
                    <p className="text-xs font-semibold mb-3" style={{ color: TOKEN.brown }}>Текущий цикл</p>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { label: "Культура", value: selected.crop || "—" },
                        { label: "Сорт", value: selected.variety || "—" },
                        { label: "Почва", value: selected.soil },
                        { label: "Фаза", value: selected.phase || "—" },
                      ].map(p => (
                        <div key={p.label} className="rounded-xl p-3" style={{ background: TOKEN.beige }}>
                          <div className="text-xs mb-0.5" style={{ color: TOKEN.muted }}>{p.label}</div>
                          <div className="font-semibold text-sm" style={{ color: TOKEN.brown }}>{p.value}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recent ops for this field */}
                  <div>
                    <p className="text-xs font-semibold mb-3" style={{ color: TOKEN.brown }}>Операции по полю</p>
                    <div className="space-y-2">
                      {OPERATIONS.filter(op => op.field === selected.name).map((op, i) => (
                        <div key={i} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: TOKEN.beige }}>
                          <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: OP_COLORS[op.type]?.color || TOKEN.muted }} />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium" style={{ color: TOKEN.brown }}>{op.title}</p>
                            <p className="text-xs" style={{ color: TOKEN.muted }}>{op.date}{op.amount ? ` · ${op.amount}` : ""}</p>
                          </div>
                        </div>
                      ))}
                      {OPERATIONS.filter(op => op.field === selected.name).length === 0 && (
                        <p className="text-xs" style={{ color: TOKEN.muted }}>Нет операций по этому полю.</p>
                      )}
                    </div>
                  </div>

                  <a href={`/fields/${selected.id}`} className="block w-full py-2.5 rounded-xl text-center text-sm font-semibold text-white" style={{ background: TOKEN.greenDark }}>
                    Открыть карточку поля →
                  </a>
                </div>
              </motion.div>
            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 0.6 }} exit={{ opacity: 0 }}
                className="rounded-2xl border p-10 text-center" style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep, borderStyle: "dashed" }}
              >
                <div className="text-4xl mb-3">🌾</div>
                <p className="text-sm" style={{ color: TOKEN.muted }}>Выберите поле в таблице, чтобы увидеть детали и историю работ</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Add field modal */}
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
                <h3 className="font-bold text-lg" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>Новое поле</h3>
                <button onClick={() => setShowAddModal(false)} style={{ color: TOKEN.muted }}>✕</button>
              </div>
              <div className="p-7 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <label className="block"><span className="text-xs font-semibold block mb-1" style={{ color: TOKEN.brown }}>Название *</span><input className="w-full rounded-xl px-3 py-2.5 text-sm border outline-none" style={{ borderColor: TOKEN.beigeDeep }} placeholder="Поле №7" /></label>
                  <label className="block"><span className="text-xs font-semibold block mb-1" style={{ color: TOKEN.brown }}>Код</span><input className="w-full rounded-xl px-3 py-2.5 text-sm border outline-none" style={{ borderColor: TOKEN.beigeDeep }} placeholder="П-07" /></label>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <label className="block"><span className="text-xs font-semibold block mb-1" style={{ color: TOKEN.brown }}>Площадь, га *</span><input type="number" step="0.1" className="w-full rounded-xl px-3 py-2.5 text-sm border outline-none" style={{ borderColor: TOKEN.beigeDeep }} /></label>
                  <label className="block"><span className="text-xs font-semibold block mb-1" style={{ color: TOKEN.brown }}>Тип почвы</span><input className="w-full rounded-xl px-3 py-2.5 text-sm border outline-none" style={{ borderColor: TOKEN.beigeDeep }} placeholder="Суглинок" /></label>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <label className="block"><span className="text-xs font-semibold block mb-1" style={{ color: TOKEN.brown }}>Культура</span><input className="w-full rounded-xl px-3 py-2.5 text-sm border outline-none" style={{ borderColor: TOKEN.beigeDeep }} placeholder="Пшеница" /></label>
                  <label className="block"><span className="text-xs font-semibold block mb-1" style={{ color: TOKEN.brown }}>Сорт</span><input className="w-full rounded-xl px-3 py-2.5 text-sm border outline-none" style={{ borderColor: TOKEN.beigeDeep }} placeholder="Богатка" /></label>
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
