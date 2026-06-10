"use client";
/**
 * AgroWiki — Article Page (Screen 4)
 * Breadcrumbs, title, meta, content, sources, suggestions tabs, comments, suggest-edit CTA
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const TOKEN = {
  greenDark: "#4A7C59", greenMid: "#6B9E78", amber: "#D4A017", amberLight: "#E8C547",
  beige: "#F5F0E8", beigeDeep: "#EDE8DF", brown: "#3D2B1F", brownLight: "#6B4C3B",
  surface: "#FFFFFF", pageBg: "#FAFAF7", muted: "#7C7269",
};

const SUGGESTIONS = [
  { id: 1, author: "Петров В.И.", role: "Агроном", date: "15 мая 2026", title: "Уточнение нормы карбамида", text: "По данным БГСХА, норма карбамида для подкормки озимой пшеницы в фазе кущения составляет 90–120 кг/га д.в., а не 80–100 как указано в статье.", support: 42, against: 3, status: "open" },
  { id: 2, author: "Сидорова Н.А.", role: "Фермер", date: "10 мая 2026", title: "Добавить про сроки внесения", text: "Важно указать, что оптимальный срок внесения аммиачной селитры — до смыкания рядков, при температуре почвы выше +5°C.", support: 28, against: 1, status: "open" },
  { id: 3, author: "Kozlov A.", role: "Редактор", date: "5 мая 2026", title: "Ссылка на нормативный документ", text: "Следует сослаться на ТКП 675-2020 «Нормы применения минеральных удобрений», который действует с 2020 года и отменил предыдущий документ.", support: 19, against: 0, status: "side" },
  { id: 4, author: "Ильина Т.Р.", role: "Агроном", date: "2 мая 2026", title: "Дозы при дефиците серы", text: "При выявленном дефиците серы (по анализу почвы) необходимо вносить сульфат аммония или двойной суперфосфат как дополнительный источник.", support: 14, against: 2, status: "open" },
];

const COMMENTS = [
  { id: 1, author: "Иванов С.П.", avatar: "И", date: "20 мая 2026", text: "Отличная статья! Именно такая информация нужна практикующим агрономам. Хотелось бы ещё раздел про листовые подкормки.", likes: 7 },
  { id: 2, author: "Ковалёва Л.Н.", avatar: "К", date: "18 мая 2026", text: "Подскажите, нормы рассчитаны для лёгких или тяжёлых почв? У нас дерново-подзолистые суглинки, нужна ли корректировка?", likes: 3 },
  { id: 3, author: "Зайцев А.В.", avatar: "З", date: "16 мая 2026", text: "По карбамиду согласен с правкой Петрова — 90–120 кг/га это актуальные данные из практики.", likes: 5 },
];

export default function ArticlePage() {
  const [activeTab, setActiveTab] = useState<"article" | "suggestions">("article");
  const [commentText, setCommentText] = useState("");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);

  const topSuggestions = SUGGESTIONS.filter(s => s.status !== "side").slice(0, 4);
  const sideSuggestions = SUGGESTIONS.filter(s => s.status === "side");

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", background: TOKEN.pageBg, minHeight: "100vh" }}>
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-10">

        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-sm mb-8" style={{ color: TOKEN.muted }}>
          {["Главная", "Вики", "Растениеводство", "Пшеница"].map((crumb, i, arr) => (
            <React.Fragment key={crumb}>
              {i < arr.length - 1 ? (
                <>
                  <a href="#" className="hover:underline" style={{ color: TOKEN.brownLight }}>{crumb}</a>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6"/></svg>
                </>
              ) : (
                <span style={{ color: TOKEN.muted }}>{crumb}</span>
              )}
            </React.Fragment>
          ))}
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-10 items-start">
          {/* ── Main content ── */}
          <main>
            {/* Title block */}
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ background: `${TOKEN.greenDark}15`, color: TOKEN.greenDark }}>Растениеводство</span>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ background: `${TOKEN.amber}20`, color: "#8B6914" }}>Проверено экспертом</span>
              </div>
              <h1 className="text-3xl lg:text-4xl font-bold mb-4 leading-tight" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>
                Подготовка почвы под озимую пшеницу: сроки и агроприёмы
              </h1>
              <p className="text-lg leading-relaxed mb-5" style={{ color: TOKEN.brownLight }}>
                Основная обработка, предпосевное рыхление, нормы внесения фосфорно-калийных удобрений для дерново-подзолистых почв Беларуси.
              </p>
              {/* Meta row */}
              <div className="flex flex-wrap items-center gap-5 text-sm pb-6 border-b" style={{ borderColor: TOKEN.beigeDeep, color: TOKEN.muted }}>
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: TOKEN.greenDark }}>П</div>
                  <span>Петрова Н.С.</span>
                </div>
                <span>Обновлено 14 мая 2026</span>
                <span>·</span>
                <span>5 мин чтения</span>
                <div className="flex items-center gap-1">
                  {[1,2,3,4,5].map(s => (
                    <svg key={s} width="14" height="14" viewBox="0 0 24 24" fill={s <= 4 ? TOKEN.amber : "none"} stroke={TOKEN.amber} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.86L12 17.77l-6.18 3.26 1.18-6.86-5-4.87 6.91-1.01z"/>
                    </svg>
                  ))}
                  <span className="ml-1">4.7 (83 оценки)</span>
                </div>
              </div>
            </div>

            {/* Article image */}
            <div className="rounded-2xl overflow-hidden mb-8" style={{ height: 360 }}>
              <img src="https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=900&q=80&auto=format&fit=crop" alt="Подготовка почвы" className="w-full h-full object-cover" />
            </div>

            {/* Tab navigation */}
            <div className="flex gap-1 mb-8 p-1 rounded-xl" style={{ background: TOKEN.beigeDeep }}>
              {[
                { key: "article", label: "Основная статья" },
                { key: "suggestions", label: `Предложения (${SUGGESTIONS.length})` },
              ].map(tab => (
                <button key={tab.key} onClick={() => setActiveTab(tab.key as any)}
                  className="flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all"
                  style={{
                    background: activeTab === tab.key ? TOKEN.surface : "transparent",
                    color: activeTab === tab.key ? TOKEN.brown : TOKEN.muted,
                    boxShadow: activeTab === tab.key ? "0 1px 4px rgba(61,43,31,0.1)" : "none",
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              {activeTab === "article" ? (
                <motion.div key="article" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                  {/* Article content */}
                  <div className="prose-agro space-y-5" style={{ color: TOKEN.brownLight, lineHeight: "1.75" }}>
                    <h2 style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown, fontSize: "1.4rem", fontWeight: 700, marginBottom: "0.75rem" }}>Сроки подготовки почвы</h2>
                    <p>Основную обработку почвы под озимую пшеницу проводят в конце июля — начале августа, сразу после уборки предшественника. Важно выдержать интервал не менее 3–4 недель между основной обработкой и посевом, чтобы почва осела и сформировалась правильная структура ложа семян.</p>
                    <p>При размещении после зернобобовых и рапса применяют поверхностную обработку на глубину 10–14 см с использованием дисковых орудий или культиватора-плоскореза. После многолетних трав и пропашных культур необходима более глубокая вспашка (20–22 см).</p>

                    <h2 style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown, fontSize: "1.4rem", fontWeight: 700, margin: "1.5rem 0 0.75rem" }}>Нормы внесения удобрений</h2>
                    <p>Фосфорно-калийные удобрения вносят под основную обработку по результатам агрохимического анализа почвы. Ориентировочные нормы для дерново-подзолистых почв:</p>
                    <div className="rounded-xl overflow-hidden border" style={{ borderColor: TOKEN.beigeDeep }}>
                      <table className="w-full text-sm">
                        <thead style={{ background: TOKEN.beige }}>
                          <tr>
                            {["Удобрение", "Доза, кг/га д.в.", "Форма"].map(h => (
                              <th key={h} className="px-4 py-3 text-left font-semibold" style={{ color: TOKEN.brown }}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {[
                            ["Суперфосфат (P₂O₅)", "60–80", "Гранулы / жидкость"],
                            ["Хлористый калий (K₂O)", "80–100", "Гранулы"],
                            ["Карбамид (N)", "80–100", "Гранулы"],
                          ].map((row, i) => (
                            <tr key={i} style={{ borderTop: `1px solid ${TOKEN.beigeDeep}` }}>
                              {row.map((cell, j) => (
                                <td key={j} className="px-4 py-3" style={{ color: j === 0 ? TOKEN.brown : TOKEN.muted }}>{cell}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="rounded-xl p-5" style={{ background: `${TOKEN.amber}15`, border: `1px solid ${TOKEN.amber}40` }}>
                      <div className="flex gap-3">
                        <svg className="flex-shrink-0 mt-0.5" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={TOKEN.amber} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                        <div>
                          <strong style={{ color: TOKEN.brown, display: "block", marginBottom: 4 }}>Важно</strong>
                          <span style={{ fontSize: "0.875rem" }}>Нормы даны для почв с содержанием P₂O₅ и K₂O 100–150 мг/кг. При более низком содержании нормы увеличивают на 20–30%, при более высоком — уменьшают.</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Alternative practices (side suggestions) */}
                  {sideSuggestions.length > 0 && (
                    <div className="mt-10 rounded-2xl p-6 border" style={{ background: `${TOKEN.greenDark}06`, borderColor: `${TOKEN.greenDark}25` }}>
                      <h3 className="text-base font-bold mb-4" style={{ color: TOKEN.brown }}>
                        💡 Альтернативные практики
                      </h3>
                      <div className="space-y-4">
                        {sideSuggestions.map(s => (
                          <div key={s.id} className="flex gap-4">
                            <div className="w-1 rounded-full flex-shrink-0" style={{ background: TOKEN.greenMid }} />
                            <div>
                              <p className="text-sm font-semibold mb-1" style={{ color: TOKEN.brown }}>{s.title}</p>
                              <p className="text-sm" style={{ color: TOKEN.brownLight }}>{s.text}</p>
                              <p className="text-xs mt-1.5" style={{ color: TOKEN.muted }}>от {s.author} · {s.date}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Sources */}
                  <div className="mt-10 pt-8 border-t" style={{ borderColor: TOKEN.beigeDeep }}>
                    <h3 className="text-base font-bold mb-4" style={{ color: TOKEN.brown }}>Источники</h3>
                    <ol className="space-y-2">
                      {[
                        { num: 1, text: "ТКП 675-2020. Нормы применения минеральных удобрений. Минск, 2020.", url: "#" },
                        { num: 2, text: "Агрохимия / Под ред. Б.А. Ягодина. — М.: Агропромиздат, 2002. — 584 с.", url: null },
                        { num: 3, text: "Рекомендации по возделыванию озимой пшеницы в Республике Беларусь. РУП «НПЦ НАН Беларуси по земледелию», 2021.", url: "#" },
                      ].map(s => (
                        <li key={s.num} className="flex gap-3 text-sm" style={{ color: TOKEN.muted }}>
                          <span className="font-bold flex-shrink-0" style={{ color: TOKEN.brown }}>{s.num}.</span>
                          <span>{s.text}{s.url && <> — <a href={s.url} className="underline" style={{ color: TOKEN.greenDark }}>ссылка</a></>}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Rating */}
                  <div className="mt-10 pt-8 border-t text-center" style={{ borderColor: TOKEN.beigeDeep }}>
                    <p className="text-sm font-medium mb-3" style={{ color: TOKEN.muted }}>Насколько полезна эта статья?</p>
                    <div className="flex justify-center gap-2">
                      {[1,2,3,4,5].map(s => (
                        <button key={s}
                          onMouseEnter={() => setHoverRating(s)} onMouseLeave={() => setHoverRating(0)} onClick={() => setRating(s)}
                          className="transition-transform hover:scale-125"
                        >
                          <svg width="28" height="28" viewBox="0 0 24 24" fill={(hoverRating || rating) >= s ? TOKEN.amber : "none"} stroke={TOKEN.amber} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.86L12 17.77l-6.18 3.26 1.18-6.86-5-4.87 6.91-1.01z"/>
                          </svg>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Comments */}
                  <div className="mt-10 pt-8 border-t" style={{ borderColor: TOKEN.beigeDeep }}>
                    <h3 className="text-base font-bold mb-6" style={{ color: TOKEN.brown }}>Комментарии ({COMMENTS.length})</h3>
                    <div className="space-y-5 mb-6">
                      {COMMENTS.map(c => (
                        <div key={c.id} className="flex gap-4">
                          <div className="w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center text-white text-sm font-bold" style={{ background: TOKEN.greenDark }}>{c.avatar}</div>
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-1.5">
                              <span className="font-semibold text-sm" style={{ color: TOKEN.brown }}>{c.author}</span>
                              <span className="text-xs" style={{ color: TOKEN.muted }}>{c.date}</span>
                            </div>
                            <p className="text-sm" style={{ color: TOKEN.brownLight }}>{c.text}</p>
                            <button className="mt-2 flex items-center gap-1 text-xs" style={{ color: TOKEN.muted }}>
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>
                              {c.likes}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                    {/* New comment */}
                    <div className="flex gap-4">
                      <div className="w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center text-white text-sm font-bold" style={{ background: TOKEN.amber }}>Вы</div>
                      <div className="flex-1">
                        <textarea value={commentText} onChange={e => setCommentText(e.target.value)}
                          placeholder="Добавьте комментарий…" rows={3}
                          className="w-full rounded-xl px-4 py-3 text-sm resize-none outline-none border transition-colors"
                          style={{ borderColor: TOKEN.beigeDeep, background: TOKEN.surface, color: TOKEN.brown }}
                          onFocus={e => { (e.currentTarget as HTMLElement).style.borderColor = TOKEN.greenDark; }}
                          onBlur={e => { (e.currentTarget as HTMLElement).style.borderColor = TOKEN.beigeDeep; }}
                        />
                        <div className="flex justify-end mt-2">
                          <button className="px-4 py-2 rounded-lg text-sm font-semibold text-white" style={{ background: TOKEN.greenDark }}>Отправить</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="suggestions" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                  <div className="space-y-4">
                    {topSuggestions.map(s => (
                      <div key={s.id} className="rounded-2xl border p-5" style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep }}>
                        <div className="flex items-start justify-between gap-4 mb-3">
                          <div>
                            <h4 className="font-bold text-sm" style={{ color: TOKEN.brown }}>{s.title}</h4>
                            <p className="text-xs mt-0.5" style={{ color: TOKEN.muted }}>{s.author} · {s.role} · {s.date}</p>
                          </div>
                          <div className="flex gap-2">
                            <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors" style={{ borderColor: `${TOKEN.greenDark}40`, color: TOKEN.greenDark }}
                              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = `${TOKEN.greenDark}10`; }}
                              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                            >
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="18 15 12 9 6 15"/></svg>
                              {s.support}
                            </button>
                            <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors" style={{ borderColor: TOKEN.beigeDeep, color: TOKEN.muted }}
                              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = TOKEN.beigeDeep; }}
                              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                            >
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
                              {s.against}
                            </button>
                          </div>
                        </div>
                        <p className="text-sm" style={{ color: TOKEN.brownLight }}>{s.text}</p>
                      </div>
                    ))}
                  </div>
                  {SUGGESTIONS.length > 4 && (
                    <div className="text-center mt-5">
                      <a href="#all-suggestions" className="text-sm font-semibold" style={{ color: TOKEN.greenDark }}>
                        Посмотреть все правки ({SUGGESTIONS.length}) →
                      </a>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </main>

          {/* ── Sidebar ── */}
          <aside className="space-y-5" style={{ position: "sticky", top: 80 }}>
            {/* Suggest edit */}
            <div className="rounded-2xl p-5 border-2" style={{ borderColor: `${TOKEN.greenDark}40`, background: `${TOKEN.greenDark}06` }}>
              <h4 className="font-bold text-sm mb-2" style={{ color: TOKEN.brown }}>Знаете точнее?</h4>
              <p className="text-xs mb-4" style={{ color: TOKEN.muted }}>Предложите правку или дополнение — редактор рассмотрит её в течение 3 дней.</p>
              <a href="/wiki/articles/slug/suggest" className="block w-full py-2.5 rounded-xl text-center text-sm font-semibold text-white transition-all"
                style={{ background: TOKEN.greenDark }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "#3a6347"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = TOKEN.greenDark; }}
              >
                Предложить правку
              </a>
            </div>

            {/* Related */}
            <div className="rounded-2xl border p-5" style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep }}>
              <h4 className="font-bold text-sm mb-4" style={{ color: TOKEN.brown }}>Связанные статьи</h4>
              <div className="space-y-3">
                {[
                  { title: "Севооборот с озимой пшеницей", slug: "#" },
                  { title: "Болезни зерновых: фузариоз и септориоз", slug: "#" },
                  { title: "Нормы высева озимых культур", slug: "#" },
                ].map(r => (
                  <a key={r.title} href={r.slug} className="flex items-start gap-2 text-xs group" style={{ color: TOKEN.brownLight, textDecoration: "none" }}>
                    <svg className="mt-0.5 flex-shrink-0" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={TOKEN.greenMid} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                    <span className="group-hover:underline">{r.title}</span>
                  </a>
                ))}
              </div>
            </div>

            {/* Share */}
            <div className="rounded-2xl border p-5" style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep }}>
              <h4 className="font-bold text-sm mb-3" style={{ color: TOKEN.brown }}>Поделиться</h4>
              <div className="flex gap-2">
                {["Telegram", "VK", "Скопировать"].map(s => (
                  <button key={s} className="flex-1 py-2 rounded-lg text-xs font-medium border transition-colors" style={{ borderColor: TOKEN.beigeDeep, color: TOKEN.muted }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = TOKEN.beigeDeep; (e.currentTarget as HTMLElement).style.color = TOKEN.brown; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "transparent"; (e.currentTarget as HTMLElement).style.color = TOKEN.muted; }}
                  >{s}</button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
