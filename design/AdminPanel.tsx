"use client";
/**
 * AgroWiki — Admin Panel (Screen 14)
 * Sidebar nav + reports/complaints table with actions + moderation log
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const TOKEN = {
  greenDark: "#4A7C59", greenMid: "#6B9E78", amber: "#D4A017", amberLight: "#E8C547",
  beige: "#F5F0E8", beigeDeep: "#EDE8DF", brown: "#3D2B1F", brownLight: "#6B4C3B",
  surface: "#FFFFFF", pageBg: "#FAFAF7", muted: "#7C7269",
};

const NAV_ITEMS = [
  { key: "reports", label: "Жалобы", icon: "🚩", badge: 5 },
  { key: "users", label: "Пользователи", icon: "👤", badge: 0 },
  { key: "articles", label: "Статьи", icon: "📄", badge: 12 },
  { key: "suggestions", label: "Правки", icon: "✏️", badge: 8 },
  { key: "products", label: "Товары", icon: "🛒", badge: 0 },
  { key: "categories", label: "Категории", icon: "🗂️", badge: 0 },
  { key: "log", label: "Журнал", icon: "📋", badge: 0 },
  { key: "settings", label: "Настройки", icon: "⚙️", badge: 0 },
];

const REPORTS = [
  { id: 1, type: "comment", target: "Комментарий #482", author: "Ковалёв И.П.", reason: "Спам / реклама", status: "open", date: "23 мая 2026", detail: "Пользователь оставил ссылку на сторонний ресурс с рекламным характером." },
  { id: 2, type: "article", target: "Статья «Применение пестицидов»", author: "Сидорова Н.", reason: "Недостоверная информация", status: "open", date: "22 мая 2026", detail: "Нормы применения указаны неверно, ссылки на устаревшие нормативы." },
  { id: 3, type: "user", target: "Пользователь agro_spam_007", author: "Зайцев А.", reason: "Спам / многократные нарушения", status: "open", date: "21 мая 2026", detail: "Оставляет однотипные рекламные комментарии на нескольких статьях." },
  { id: 4, type: "suggestion", target: "Правка #134 к статье «Мастит»", author: "Петров В.", reason: "Содержит ошибочные данные", status: "resolved", date: "20 мая 2026", detail: "Предложение содержало неверные дозировки препарата." },
  { id: 5, type: "comment", target: "Комментарий #390", author: "Система", reason: "Нецензурная лексика", status: "open", date: "19 мая 2026", detail: "Автоматически обнаружено нарушение правил публикации." },
];

const LOG_ENTRIES = [
  { id: 1, action: "moderate", entity: "comment", entityId: 482, user: "admin@agrowiki.local", ip: "192.168.1.1", date: "23 мая 2026 09:15", detail: "status=hidden" },
  { id: 2, action: "update_status", entity: "suggestion", entityId: 134, user: "editor@agrowiki.local", ip: "10.0.0.2", date: "20 мая 2026 14:30", detail: "status=rejected" },
  { id: 3, action: "login_block", entity: "user", entityId: 55, user: "admin@agrowiki.local", ip: "192.168.1.1", date: "19 мая 2026 11:00", detail: "blocked=true" },
  { id: 4, action: "report", entity: "article", entityId: 87, user: "farmer@agrowiki.local", ip: "77.88.1.2", date: "18 мая 2026 16:45", detail: "reason=false_info" },
];

const ACTION_COLOR: Record<string, string> = {
  moderate: TOKEN.amber, update_status: TOKEN.greenDark, login_block: "#D04040", report: "#7C5C3E",
};

const USERS = [
  { id: 1, email: "farmer@agrowiki.local", name: "Иванов Сергей", role: "user", reputation: 45, active: true, joined: "12 янв 2026" },
  { id: 2, email: "editor@agrowiki.local", name: "Петрова Надежда", role: "editor", reputation: 312, active: true, joined: "5 сен 2025" },
  { id: 3, email: "agro_spam_007@mail.ru", name: "agro_spam_007", role: "user", reputation: -12, active: true, joined: "15 май 2026" },
  { id: 4, email: "supplier@agrowiki.local", name: "АгроХим поставщик", role: "supplier", reputation: 88, active: true, joined: "20 фев 2026" },
];

export default function AdminPanel() {
  const [activeSection, setActiveSection] = useState("reports");
  const [reports, setReports] = useState(REPORTS);
  const [logSearch, setLogSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const resolveReport = (id: number, action: "hide" | "dismiss" | "block") => {
    setReports(prev => prev.map(r => r.id === id ? { ...r, status: "resolved" } : r));
  };

  const filteredLog = LOG_ENTRIES.filter(e =>
    logSearch === "" ||
    e.action.includes(logSearch.toLowerCase()) ||
    e.entity.includes(logSearch.toLowerCase()) ||
    e.user.includes(logSearch.toLowerCase()) ||
    e.ip.includes(logSearch)
  );

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", background: TOKEN.pageBg, minHeight: "100vh", display: "flex" }}>
      {/* ── Sidebar ── */}
      <aside className="flex-shrink-0 border-r" style={{ width: sidebarOpen ? 220 : 60, background: TOKEN.brown, borderColor: "rgba(255,255,255,0.08)", transition: "width 0.25s ease" }}>
        {/* Logo */}
        <div className="px-4 py-5 border-b flex items-center gap-2.5" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold flex-shrink-0" style={{ background: TOKEN.greenDark }}>А</div>
          {sidebarOpen && <span className="font-bold text-sm text-white truncate" style={{ fontFamily: "'Playfair Display', serif" }}>AgroWiki Admin</span>}
        </div>

        {/* Nav */}
        <nav className="py-3">
          {NAV_ITEMS.map(item => (
            <button key={item.key} onClick={() => setActiveSection(item.key)}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors relative"
              style={{ background: activeSection === item.key ? "rgba(255,255,255,0.1)" : "transparent", color: activeSection === item.key ? "#fff" : "rgba(255,255,255,0.55)" }}
              onMouseEnter={e => { if (activeSection !== item.key) (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)"; }}
              onMouseLeave={e => { if (activeSection !== item.key) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
            >
              {activeSection === item.key && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full" style={{ background: TOKEN.greenMid }} />}
              <span>{item.icon}</span>
              {sidebarOpen && <span className="flex-1 text-left">{item.label}</span>}
              {sidebarOpen && item.badge > 0 && (
                <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: item.badge > 0 ? "#D04040" : "transparent", color: "#fff" }}>
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Collapse toggle */}
        <div className="p-4 mt-auto">
          <button onClick={() => setSidebarOpen(p => !p)} className="w-full py-2 rounded-lg text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>
            {sidebarOpen ? "← Свернуть" : "→"}
          </button>
        </div>
      </aside>

      {/* ── Main content ── */}
      <main className="flex-1 overflow-auto">
        <div className="max-w-5xl mx-auto px-8 py-8">

          <AnimatePresence mode="wait">

            {/* Reports */}
            {activeSection === "reports" && (
              <motion.div key="reports" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>Жалобы и нарушения</h1>
                <div className="space-y-3">
                  {reports.map(r => (
                    <div key={r.id} className="rounded-2xl border overflow-hidden" style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep, opacity: r.status === "resolved" ? 0.5 : 1 }}>
                      <div className="px-5 py-4 flex flex-wrap items-start gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <span className="text-xs font-bold px-2 py-0.5 rounded" style={{ background: r.status === "open" ? "#FFECEC" : `${TOKEN.greenDark}15`, color: r.status === "open" ? "#D04040" : TOKEN.greenDark }}>
                              {r.status === "open" ? "Открыта" : "Решена"}
                            </span>
                            <span className="text-xs px-2 py-0.5 rounded border" style={{ borderColor: TOKEN.beigeDeep, color: TOKEN.muted }}>
                              {r.type === "comment" ? "Комментарий" : r.type === "article" ? "Статья" : r.type === "user" ? "Пользователь" : "Правка"}
                            </span>
                            <span className="text-xs" style={{ color: TOKEN.muted }}>{r.date}</span>
                          </div>
                          <p className="font-semibold text-sm mb-0.5" style={{ color: TOKEN.brown }}>{r.target}</p>
                          <p className="text-xs mb-1" style={{ color: TOKEN.muted }}>Причина: <strong style={{ color: TOKEN.brownLight }}>{r.reason}</strong> · от {r.author}</p>
                          <p className="text-xs" style={{ color: TOKEN.muted }}>{r.detail}</p>
                        </div>
                        {r.status === "open" && (
                          <div className="flex gap-2 flex-shrink-0">
                            <button onClick={() => resolveReport(r.id, "hide")}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-colors"
                              style={{ background: "#D04040" }}
                              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "#b83030"; }}
                              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "#D04040"; }}
                            >Скрыть</button>
                            {r.type === "user" && (
                              <button onClick={() => resolveReport(r.id, "block")}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors"
                                style={{ borderColor: "#D04040", color: "#D04040" }}
                                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "#FFECEC"; }}
                                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                              >Заблокировать</button>
                            )}
                            <button onClick={() => resolveReport(r.id, "dismiss")}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors"
                              style={{ borderColor: TOKEN.beigeDeep, color: TOKEN.muted }}
                              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = TOKEN.beigeDeep; }}
                              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                            >Отклонить</button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Users */}
            {activeSection === "users" && (
              <motion.div key="users" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>Пользователи</h1>
                <div className="rounded-2xl border overflow-hidden" style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep }}>
                  <table className="w-full text-sm">
                    <thead style={{ background: TOKEN.beige }}>
                      <tr>{["Пользователь", "Email", "Роль", "Репутация", "Дата", ""].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold" style={{ color: TOKEN.brown }}>{h}</th>
                      ))}</tr>
                    </thead>
                    <tbody className="divide-y" style={{ borderColor: TOKEN.beigeDeep }}>
                      {USERS.map(u => (
                        <tr key={u.id} className="transition-colors" onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = TOKEN.pageBg; }} onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}>
                          <td className="px-4 py-3 font-semibold" style={{ color: TOKEN.brown }}>{u.name}</td>
                          <td className="px-4 py-3 text-xs" style={{ color: TOKEN.muted }}>{u.email}</td>
                          <td className="px-4 py-3">
                            <span className="px-2 py-0.5 rounded-full text-xs font-semibold" style={{ background: `${TOKEN.greenDark}15`, color: TOKEN.greenDark }}>{u.role}</span>
                          </td>
                          <td className="px-4 py-3" style={{ color: u.reputation < 0 ? "#D04040" : TOKEN.brown }}>{u.reputation}</td>
                          <td className="px-4 py-3 text-xs" style={{ color: TOKEN.muted }}>{u.joined}</td>
                          <td className="px-4 py-3">
                            <div className="flex gap-2">
                              <button className="text-xs font-semibold" style={{ color: TOKEN.greenDark }}>Редактировать</button>
                              <button className="text-xs font-semibold" style={{ color: "#D04040" }}>Заблокировать</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {/* Moderation log */}
            {activeSection === "log" && (
              <motion.div key="log" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                <div className="flex items-center justify-between mb-6">
                  <h1 className="text-2xl font-bold" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>Журнал модерации</h1>
                </div>
                {/* Search */}
                <div className="relative mb-5">
                  <svg className="absolute left-3.5 top-1/2 -translate-y-1/2" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={TOKEN.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                  </svg>
                  <input type="search" value={logSearch} onChange={e => setLogSearch(e.target.value)}
                    placeholder="Поиск по действию, объекту, пользователю, IP…"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm outline-none"
                    style={{ borderColor: TOKEN.beigeDeep, background: TOKEN.surface }}
                    onFocus={e => { (e.currentTarget as HTMLElement).style.borderColor = TOKEN.greenDark; }}
                    onBlur={e => { (e.currentTarget as HTMLElement).style.borderColor = TOKEN.beigeDeep; }}
                  />
                </div>
                <div className="rounded-2xl border overflow-hidden" style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep }}>
                  <table className="w-full text-sm">
                    <thead style={{ background: TOKEN.beige }}>
                      <tr>{["Действие", "Объект", "Пользователь", "IP", "Дата"].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold" style={{ color: TOKEN.brown }}>{h}</th>
                      ))}</tr>
                    </thead>
                    <tbody className="divide-y" style={{ borderColor: TOKEN.beigeDeep }}>
                      {filteredLog.map(e => (
                        <tr key={e.id} className="transition-colors" onMouseEnter={h => { (h.currentTarget as HTMLElement).style.background = TOKEN.pageBg; }} onMouseLeave={h => { (h.currentTarget as HTMLElement).style.background = "transparent"; }}>
                          <td className="px-4 py-3">
                            <span className="px-2 py-0.5 rounded text-xs font-bold" style={{ background: `${ACTION_COLOR[e.action]}15`, color: ACTION_COLOR[e.action] }}>
                              {e.action}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs" style={{ color: TOKEN.muted }}>{e.entity} #{e.entityId}</td>
                          <td className="px-4 py-3 text-xs" style={{ color: TOKEN.muted }}>{e.user}</td>
                          <td className="px-4 py-3 text-xs font-mono" style={{ color: TOKEN.muted }}>{e.ip}</td>
                          <td className="px-4 py-3 text-xs" style={{ color: TOKEN.muted }}>{e.date}</td>
                        </tr>
                      ))}
                      {filteredLog.length === 0 && (
                        <tr><td colSpan={5} className="px-4 py-8 text-center text-sm" style={{ color: TOKEN.muted }}>Ничего не найдено.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {/* Placeholder sections */}
            {!["reports", "users", "log"].includes(activeSection) && (
              <motion.div key="placeholder" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
                className="text-center py-24"
              >
                <div className="text-5xl mb-4">{NAV_ITEMS.find(n => n.key === activeSection)?.icon}</div>
                <h2 className="text-2xl font-bold mb-2" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>
                  {NAV_ITEMS.find(n => n.key === activeSection)?.label}
                </h2>
                <p className="text-sm" style={{ color: TOKEN.muted }}>Раздел администрирования</p>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
