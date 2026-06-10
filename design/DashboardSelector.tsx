"use client";
/**
 * AgroWiki — Dashboard Selector (Screen 6)
 * Module picker: Livestock / Crops + quick stats + recent activity
 */

import React from "react";
import { motion } from "framer-motion";

const TOKEN = {
  greenDark: "#4A7C59", greenMid: "#6B9E78", amber: "#D4A017", amberLight: "#E8C547",
  beige: "#F5F0E8", beigeDeep: "#EDE8DF", brown: "#3D2B1F", brownLight: "#6B4C3B",
  surface: "#FFFFFF", pageBg: "#FAFAF7", muted: "#7C7269",
};

const RECENT_EVENTS = [
  { icon: "💉", title: "Вакцинация: Белка (КРС)", time: "Сегодня, 09:30", type: "event" },
  { icon: "⚖️", title: "Взвешивание: Зорька — 487 кг", time: "Вчера, 14:15", type: "weight" },
  { icon: "🌾", title: "Посев пшеницы — Поле №3", time: "20 мая, 08:00", type: "operation" },
  { icon: "💧", title: "Полив — Поле №5 (Картофель)", time: "19 мая, 16:30", type: "operation" },
  { icon: "🥛", title: "Удой: стадо — 143 л/день", time: "18 мая, 18:00", type: "milk" },
];

const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } };
const fadeUp = { hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } } };

export default function DashboardSelector() {
  return (
    <div style={{ fontFamily: "'Inter', sans-serif", background: TOKEN.pageBg, minHeight: "100vh" }}>
      <div className="max-w-5xl mx-auto px-6 py-10">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mb-10">
          <p className="text-sm font-semibold tracking-widest uppercase mb-2" style={{ color: TOKEN.greenDark }}>Дэшборд</p>
          <h1 className="text-3xl lg:text-4xl font-bold mb-2" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>
            Учёт хозяйства
          </h1>
          <p className="text-base" style={{ color: TOKEN.muted }}>Хозяйство «ИП Ковалёв» · Брестская область</p>
        </motion.div>

        {/* Quick stats row */}
        <motion.div
          initial="hidden" animate="visible" variants={stagger}
          className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10"
        >
          {[
            { label: "Животных", value: "34", sub: "8 лактирующих", icon: "🐄", color: TOKEN.greenDark },
            { label: "Полей", value: "6", sub: "48.3 га всего", icon: "🌾", color: "#7C5C3E" },
            { label: "Событий", value: "12", sub: "за месяц", icon: "📋", color: TOKEN.amber },
            { label: "Рекомендаций", value: "3", sub: "ждут действия", icon: "💡", color: "#E05050" },
          ].map(s => (
            <motion.div key={s.label} variants={fadeUp}
              className="rounded-2xl border p-5 transition-all duration-200"
              style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = `${s.color}40`; (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = TOKEN.beigeDeep; (e.currentTarget as HTMLElement).style.transform = "none"; }}
            >
              <div className="text-2xl mb-2">{s.icon}</div>
              <div className="text-2xl font-bold mb-0.5" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>{s.value}</div>
              <div className="text-xs font-semibold mb-0.5" style={{ color: s.color }}>{s.label}</div>
              <div className="text-xs" style={{ color: TOKEN.muted }}>{s.sub}</div>
            </motion.div>
          ))}
        </motion.div>

        {/* Module cards */}
        <motion.div initial="hidden" animate="visible" variants={stagger} className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          {[
            {
              title: "Животноводство",
              emoji: "🐄",
              description: "Карточки животных, история событий, вакцинации, продуктивность (молоко, привес, яйца).",
              href: "/animals",
              image: "https://images.unsplash.com/photo-1546483875-ad9014c88eba?w=700&q=75&auto=format&fit=crop",
              color: TOKEN.greenDark,
              items: ["34 животных", "8 лактируют", "1 на лечении"],
            },
            {
              title: "Растениеводство",
              emoji: "🌾",
              description: "Реестр полей, текущие культуры, операции и внесения, урожайность и хранение.",
              href: "/fields",
              image: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=700&q=75&auto=format&fit=crop",
              color: "#7C5C3E",
              items: ["6 полей", "48.3 га", "3 активных цикла"],
            },
          ].map(m => (
            <motion.a key={m.title} variants={fadeUp} href={m.href}
              className="relative rounded-3xl overflow-hidden block group transition-all duration-300"
              style={{ textDecoration: "none", height: 280 }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = "translateY(-4px)"; (e.currentTarget as HTMLElement).style.boxShadow = `0 20px 60px ${m.color}20`; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = "none"; (e.currentTarget as HTMLElement).style.boxShadow = "none"; }}
            >
              <img src={m.image} alt={m.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0" style={{ background: `linear-gradient(to top, ${m.color}EE 0%, ${m.color}70 40%, transparent 80%)` }} />
              <div className="absolute bottom-0 left-0 right-0 p-7 text-white">
                <div className="text-3xl mb-1.5">{m.emoji}</div>
                <h2 className="text-2xl font-bold mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>{m.title}</h2>
                <p className="text-sm opacity-75 mb-3">{m.description}</p>
                <div className="flex gap-3 flex-wrap">
                  {m.items.map(item => (
                    <span key={item} className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ background: "rgba(255,255,255,0.2)", backdropFilter: "blur(4px)" }}>
                      {item}
                    </span>
                  ))}
                </div>
              </div>
              {/* Arrow */}
              <div className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-white transition-all duration-300 group-hover:bg-white/35 group-hover:translate-x-1">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </div>
            </motion.a>
          ))}
        </motion.div>

        {/* Bottom two-col */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6">

          {/* Recent activity */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
            className="rounded-2xl border p-6" style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep }}
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-base" style={{ color: TOKEN.brown }}>Последние события</h3>
              <a href="/dashboard" className="text-xs font-semibold" style={{ color: TOKEN.greenDark }}>Все →</a>
            </div>
            <div className="space-y-3">
              {RECENT_EVENTS.map((ev, i) => (
                <div key={i} className="flex items-center gap-4 py-2.5 px-3 rounded-xl transition-colors"
                  style={{ background: i === 0 ? `${TOKEN.greenDark}08` : "transparent" }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = TOKEN.beigeDeep; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = i === 0 ? `${TOKEN.greenDark}08` : "transparent"; }}
                >
                  <span className="text-xl">{ev.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate" style={{ color: TOKEN.brown }}>{ev.title}</p>
                    <p className="text-xs" style={{ color: TOKEN.muted }}>{ev.time}</p>
                  </div>
                  {i === 0 && <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: TOKEN.greenDark }} />}
                </div>
              ))}
            </div>
          </motion.div>

          {/* Recommendations & quick links */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="space-y-4">
            {/* Active recommendation */}
            <div className="rounded-2xl border-2 p-5" style={{ borderColor: `${TOKEN.amber}50`, background: `${TOKEN.amber}08` }}>
              <div className="flex items-start gap-3">
                <div className="text-2xl">💡</div>
                <div>
                  <p className="font-bold text-sm mb-1" style={{ color: TOKEN.brown }}>Рекомендация системы</p>
                  <p className="text-xs mb-3" style={{ color: TOKEN.muted }}>Корова Зорька не взвешивалась более 45 дней. Рекомендуется провести контрольное взвешивание.</p>
                  <a href="/recommendations" className="text-xs font-semibold" style={{ color: TOKEN.amber }}>Просмотреть все (3) →</a>
                </div>
              </div>
            </div>

            {/* Quick nav links */}
            <div className="rounded-2xl border p-5" style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep }}>
              <h4 className="text-sm font-semibold mb-3" style={{ color: TOKEN.brown }}>Быстрые действия</h4>
              <div className="space-y-1.5">
                {[
                  { label: "Добавить животное", href: "/animals", icon: "+" },
                  { label: "Добавить поле", href: "/fields", icon: "+" },
                  { label: "Рекомендации", href: "/recommendations", icon: "→" },
                  { label: "База знаний", href: "/wiki", icon: "→" },
                ].map(l => (
                  <a key={l.href} href={l.href}
                    className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors"
                    style={{ color: TOKEN.brown, textDecoration: "none" }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = TOKEN.beigeDeep; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                  >
                    {l.label}
                    <span style={{ color: TOKEN.greenDark }}>{l.icon}</span>
                  </a>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
