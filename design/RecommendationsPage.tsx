"use client";
/**
 * AgroWiki — Recommendations Page (Screen 9)
 * Search form, result cards with accept/modify/template, template list
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const TOKEN = {
  greenDark: "#4A7C59", greenMid: "#6B9E78", amber: "#D4A017", amberLight: "#E8C547",
  beige: "#F5F0E8", beigeDeep: "#EDE8DF", brown: "#3D2B1F", brownLight: "#6B4C3B",
  surface: "#FFFFFF", pageBg: "#FAFAF7", muted: "#7C7269",
};

const PRIORITY: Record<string, { label: string; color: string; bg: string; accentColor: string }> = {
  high:   { label: "Высокий",  color: "#D04040", bg: "#FFECEC", accentColor: "#D04040" },
  medium: { label: "Средний",  color: TOKEN.amber, bg: `${TOKEN.amber}18`, accentColor: TOKEN.amber },
  low:    { label: "Низкий",   color: TOKEN.greenDark, bg: `${TOKEN.greenDark}15`, accentColor: TOKEN.greenDark },
};

const STATUS_MAP: Record<string, { label: string; color: string; bg: string }> = {
  open:     { label: "Открыта",  color: TOKEN.amber,    bg: `${TOKEN.amber}18` },
  accepted: { label: "Принята",  color: TOKEN.greenDark, bg: `${TOKEN.greenDark}15` },
  changed:  { label: "Изменена", color: "#5C7A8C",      bg: "#E8F2F8" },
  closed:   { label: "Закрыта",  color: TOKEN.muted,    bg: TOKEN.beigeDeep },
};

const RECOMMENDATIONS = [
  {
    id: 1, status: "open", priority: "high", target: "animal",
    title: "Корова Зорька — взвешивание просрочено",
    reason: "Последнее взвешивание коровы Зорьки (BY-001) было 47 дней назад. Норматив — не реже 1 раза в 30 дней для лактирующих коров.",
    action: "Провести контрольное взвешивание, внести результат в карточку животного. При отклонении от нормы — скорректировать рацион.",
    source: "ТКП 431-2012 п. 4.3 — периодичность контрольных взвешиваний",
    product: "Весы для животных",
    date: "23 мая 2026",
  },
  {
    id: 2, status: "open", priority: "medium", target: "field",
    title: "Поле №1 — рекомендована подкормка в фазе кущения",
    reason: "Пшеница озимая (Богатка) находится в фазе кущения. Внесение азота в этот период повышает урожайность на 15–25%.",
    action: "Внести карбамид (КАС) в дозе 90–120 кг/га д.в. при температуре воздуха выше +8°C. Оптимальный срок — 20–28 мая.",
    source: "Рекомендации НПЦ по земледелию, 2021",
    product: "Карбамид (КАС-28)",
    date: "20 мая 2026",
  },
  {
    id: 3, status: "accepted", priority: "low", target: "animal",
    title: "Плановая вакцинация стада — ящур",
    reason: "По графику вакцинопрофилактики весной проводится плановая ревакцинация КРС против ящура. Последняя прививка — октябрь 2025.",
    action: "Обратиться к районному ветеринарному специалисту для проведения ревакцинации. Вакцина предоставляется по государственной программе.",
    source: "Ветеринарные правила VR 13-5-02/0006",
    product: null,
    date: "15 мая 2026",
  },
];

const TEMPLATES = [
  { id: 10, title: "Осенняя ревакцинация КРС", action: "Провести ревакцинацию против ящура, бруцеллёза и лептоспироза. Обратиться к районному ветеринарному специалисту.", date: "10 окт 2025" },
  { id: 11, title: "Подготовка почвы под озимые", action: "Основная обработка — 20–25 см. Внести P+K по анализу почвы. Предпосевная культивация не ранее за 3 дня до посева.", date: "1 авг 2025" },
];

const MATCHED_ARTICLES = [
  { title: "Кормление коров в период лактации", category: "Животноводство", slug: "/wiki/articles/kormlenie-korov-laktatsiya" },
  { title: "Контрольное взвешивание КРС: методика", category: "Животноводство", slug: "/wiki/articles/vzveshivanie-krs" },
  { title: "Нормы кормления для голштинских коров", category: "Нормативы", slug: "/wiki/articles/normy-kormlenie-golshtin" },
];

export default function RecommendationsPage() {
  const [problem, setProblem] = useState("");
  const [searched, setSearched] = useState(false);
  const [recs, setRecs] = useState(RECOMMENDATIONS);

  const open = recs.filter(r => r.status === "open");
  const accepted = recs.filter(r => r.status === "accepted");

  const updateStatus = (id: number, status: string) => {
    setRecs(prev => prev.map(r => r.id === id ? { ...r, status } : r));
  };

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", background: TOKEN.pageBg, minHeight: "100vh" }}>
      <div className="max-w-4xl mx-auto px-6 py-10">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <p className="text-xs font-semibold tracking-widest uppercase mb-1" style={{ color: TOKEN.greenDark }}>Дэшборд</p>
          <h1 className="text-3xl font-bold mb-1" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>Рекомендации хозяйства</h1>
          <p className="text-sm" style={{ color: TOKEN.muted }}>Система анализирует данные учёта и предлагает конкретные действия.</p>
        </motion.div>

        {/* Stat row */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: "Открытых", value: open.length, color: TOKEN.amber },
            { label: "Принятых", value: accepted.length, color: TOKEN.greenDark },
            { label: "Шаблонов", value: TEMPLATES.length, color: "#7C5C3E" },
          ].map(s => (
            <div key={s.label} className="rounded-2xl border p-4 text-center" style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep }}>
              <div className="text-3xl font-bold mb-0.5" style={{ color: TOKEN.brown, fontFamily: "'Playfair Display', serif" }}>{s.value}</div>
              <div className="text-xs font-medium" style={{ color: s.color }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Search section */}
        <div className="rounded-2xl border p-6 mb-8" style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep }}>
          <h3 className="font-bold text-base mb-4" style={{ color: TOKEN.brown }}>Подбор материалов по описанию</h3>
          <form onSubmit={e => { e.preventDefault(); if (problem) setSearched(true); }} className="flex gap-3">
            <div className="relative flex-1">
              <svg className="absolute left-3.5 top-1/2 -translate-y-1/2" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={TOKEN.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input type="search" value={problem} onChange={e => setProblem(e.target.value)}
                placeholder="Снижение удоя, диарея у поросят, желтеет пшеница…"
                className="w-full pl-10 pr-4 py-3 rounded-xl text-sm border outline-none"
                style={{ borderColor: TOKEN.beigeDeep, color: TOKEN.brown }}
                onFocus={e => { (e.currentTarget as HTMLElement).style.borderColor = TOKEN.greenDark; }}
                onBlur={e => { (e.currentTarget as HTMLElement).style.borderColor = TOKEN.beigeDeep; }}
              />
            </div>
            <button type="submit" className="px-5 py-3 rounded-xl text-white text-sm font-semibold" style={{ background: TOKEN.greenDark }}>Подобрать</button>
          </form>

          <div className="mt-3 px-4 py-3 rounded-xl text-xs" style={{ background: TOKEN.beige, color: TOKEN.muted }}>
            ℹ️ Информация носит справочный характер. Перед принятием решений сверяйтесь с действующими нормативами и специалистом.
          </div>

          <AnimatePresence>
            {searched && problem && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }} className="mt-5">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-semibold" style={{ color: TOKEN.brown }}>Найдено по запросу «{problem}»</p>
                  <span className="text-xs" style={{ color: TOKEN.muted }}>{MATCHED_ARTICLES.length} материалов</span>
                </div>
                <div className="space-y-2">
                  {MATCHED_ARTICLES.map(a => (
                    <a key={a.slug} href={a.slug}
                      className="flex items-center gap-3 p-3 rounded-xl border transition-colors"
                      style={{ borderColor: TOKEN.beigeDeep, background: TOKEN.pageBg, textDecoration: "none" }}
                      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = `${TOKEN.greenDark}40`; (e.currentTarget as HTMLElement).style.background = `${TOKEN.greenDark}05`; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = TOKEN.beigeDeep; (e.currentTarget as HTMLElement).style.background = TOKEN.pageBg; }}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={TOKEN.greenDark} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium" style={{ color: TOKEN.brown }}>{a.title}</p>
                        <p className="text-xs" style={{ color: TOKEN.muted }}>{a.category}</p>
                      </div>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={TOKEN.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                    </a>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Active recommendations */}
        {open.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-bold mb-4" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>Текущие рекомендации</h2>
            <div className="space-y-4">
              {open.map(r => {
                const pr = PRIORITY[r.priority];
                return (
                  <motion.div key={r.id} layout
                    className="rounded-2xl border overflow-hidden"
                    style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep }}
                  >
                    {/* Accent bar */}
                    <div className="h-1 w-full" style={{ background: pr.accentColor }} />
                    <div className="p-6">
                      {/* Tags row */}
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        <span className="px-2 py-0.5 rounded-full text-xs font-semibold" style={{ background: pr.bg, color: pr.color }}>{pr.label}</span>
                        <span className="px-2 py-0.5 rounded-full text-xs font-semibold border" style={{ borderColor: TOKEN.beigeDeep, color: TOKEN.muted }}>
                          {r.target === "animal" ? "Животноводство" : "Растениеводство"}
                        </span>
                        <span className="ml-auto text-xs" style={{ color: TOKEN.muted }}>{r.date}</span>
                      </div>
                      <h4 className="font-bold text-base mb-4" style={{ color: TOKEN.brown }}>{r.title}</h4>

                      {/* Reason + Action */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                        <div className="rounded-xl p-4" style={{ background: TOKEN.beige }}>
                          <p className="text-xs font-semibold mb-2" style={{ color: TOKEN.brown }}>На чём основано</p>
                          <p className="text-sm leading-relaxed" style={{ color: TOKEN.brownLight }}>{r.reason}</p>
                        </div>
                        <div className="rounded-xl p-4" style={{ background: `${TOKEN.greenDark}08` }}>
                          <p className="text-xs font-semibold mb-2" style={{ color: TOKEN.brown }}>Что сделать</p>
                          <p className="text-sm leading-relaxed" style={{ color: TOKEN.brownLight }}>{r.action}</p>
                          {r.source && <p className="text-xs mt-2" style={{ color: TOKEN.muted }}>Источник: {r.source}</p>}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap gap-2">
                        <button onClick={() => updateStatus(r.id, "accepted")}
                          className="px-4 py-2 rounded-xl text-white text-xs font-semibold transition-all"
                          style={{ background: TOKEN.greenDark }}
                          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "#3a6347"; }}
                          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = TOKEN.greenDark; }}
                        >
                          ✓ Принять
                        </button>
                        <button className="px-4 py-2 rounded-xl text-xs font-semibold border transition-colors" style={{ borderColor: TOKEN.beigeDeep, color: TOKEN.brown }}
                          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = TOKEN.beigeDeep; }}
                          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                        >
                          Изменить
                        </button>
                        <button onClick={() => updateStatus(r.id, "closed")}
                          className="px-4 py-2 rounded-xl text-xs font-semibold border transition-colors" style={{ borderColor: TOKEN.beigeDeep, color: TOKEN.muted }}
                          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = TOKEN.beigeDeep; }}
                          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                        >
                          Сохранить как шаблон
                        </button>
                        <button onClick={() => updateStatus(r.id, "closed")}
                          className="px-4 py-2 rounded-xl text-xs font-semibold border transition-colors" style={{ borderColor: TOKEN.beigeDeep, color: TOKEN.muted }}
                          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = TOKEN.beigeDeep; }}
                          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                        >
                          Закрыть
                        </button>
                        {r.product && (
                          <a href={`/store?q=${encodeURIComponent(r.product)}`} className="px-4 py-2 rounded-xl text-xs font-semibold border transition-colors" style={{ borderColor: `${TOKEN.amber}50`, color: TOKEN.amber }}
                            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = `${TOKEN.amber}10`; }}
                            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                          >
                            Найти товар →
                          </a>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* Accepted */}
        {accepted.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-bold mb-4" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>Принятые</h2>
            <div className="space-y-3">
              {accepted.map(r => (
                <div key={r.id} className="rounded-2xl border p-5 flex items-start gap-4" style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep }}>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: `${TOKEN.greenDark}15` }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={TOKEN.greenDark} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm" style={{ color: TOKEN.brown }}>{r.title}</h4>
                    <p className="text-xs mt-0.5" style={{ color: TOKEN.muted }}>Принято · {r.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Templates */}
        {TEMPLATES.length > 0 && (
          <div>
            <h2 className="text-xl font-bold mb-2" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>Шаблоны хозяйства</h2>
            <p className="text-sm mb-4" style={{ color: TOKEN.muted }}>Сохранённые рекомендации для повторного применения.</p>
            <div className="space-y-3">
              {TEMPLATES.map(t => (
                <div key={t.id} className="rounded-2xl border overflow-hidden" style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep }}>
                  <div className="h-1" style={{ background: TOKEN.greenMid }} />
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full mr-2" style={{ background: `${TOKEN.greenDark}15`, color: TOKEN.greenDark }}>Шаблон</span>
                        <span className="text-xs" style={{ color: TOKEN.muted }}>{t.date}</span>
                      </div>
                      <div className="flex gap-2">
                        <button className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white" style={{ background: TOKEN.greenDark }}>Активировать</button>
                        <button className="px-3 py-1.5 rounded-lg text-xs border" style={{ borderColor: TOKEN.beigeDeep, color: TOKEN.muted }}>Удалить</button>
                      </div>
                    </div>
                    <h4 className="font-bold text-sm mb-1" style={{ color: TOKEN.brown }}>{t.title}</h4>
                    <p className="text-sm" style={{ color: TOKEN.muted }}>{t.action}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
