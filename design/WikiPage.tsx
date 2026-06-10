"use client";
/**
 * AgroWiki — Wiki Main Page (Screen 3)
 * Two big sections (Animals / Plants), prominent search, categories, recent articles
 */

import React, { useState } from "react";
import { motion, useInView, useAnimation } from "framer-motion";
import { useEffect, useRef } from "react";

const TOKEN = {
  greenDark: "#4A7C59", greenMid: "#6B9E78", amber: "#D4A017", amberLight: "#E8C547",
  beige: "#F5F0E8", beigeDeep: "#EDE8DF", brown: "#3D2B1F", brownLight: "#6B4C3B",
  surface: "#FFFFFF", pageBg: "#FAFAF7", muted: "#7C7269",
};

function useScrollReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "0px 0px -60px 0px" });
  const controls = useAnimation();
  useEffect(() => { if (isInView) controls.start("visible"); }, [isInView, controls]);
  return { ref, controls };
}
const fadeUp = { hidden: { opacity: 0, y: 28 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } } };
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } };

const CATEGORIES = [
  { label: "Коровы и КРС", icon: "🐄", href: "/wiki?cat=cattle", count: 312 },
  { label: "Свиноводство", icon: "🐖", href: "/wiki?cat=pigs", count: 148 },
  { label: "Птицеводство", icon: "🐔", href: "/wiki?cat=poultry", count: 203 },
  { label: "Пшеница", icon: "🌾", href: "/wiki?cat=wheat", count: 97 },
  { label: "Картофель", icon: "🥔", href: "/wiki?cat=potato", count: 84 },
  { label: "Рапс", icon: "🌻", href: "/wiki?cat=rapeseed", count: 61 },
  { label: "Болезни растений", icon: "🍃", href: "/wiki?cat=plant-disease", count: 129 },
  { label: "Ветеринария", icon: "💉", href: "/wiki?cat=vet", count: 176 },
];

const RECENT = [
  { title: "Мастит у коров: диагностика и лечение", category: "Ветеринария", date: "21 мая 2026", image: "https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=400&q=75&auto=format&fit=crop", slug: "/wiki/articles/mastit-korovy" },
  { title: "Гербициды для зерновых: нормы применения", category: "Растениеводство", date: "18 мая 2026", image: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=400&q=75&auto=format&fit=crop", slug: "/wiki/articles/gerbitsidy-zernovye" },
  { title: "Вакцинация телят: схема по возрасту", category: "Животноводство", date: "15 мая 2026", image: "https://images.unsplash.com/photo-1546483875-ad9014c88eba?w=400&q=75&auto=format&fit=crop", slug: "/wiki/articles/vaktsinatsiya-telyat" },
  { title: "Яйценоскость кур-несушек: факторы и нормы", category: "Птицеводство", date: "12 мая 2026", image: "https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?w=400&q=75&auto=format&fit=crop", slug: "/wiki/articles/yaytsenoskost-kur" },
  { title: "Хранение зерна: требования и ошибки", category: "Растениеводство", date: "9 мая 2026", image: "https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=400&q=75&auto=format&fit=crop", slug: "/wiki/articles/khranenie-zerna" },
  { title: "Тимпания рубца: причины и первая помощь", category: "Ветеринария", date: "7 мая 2026", image: "https://images.unsplash.com/photo-1517849845537-4d257902454a?w=400&q=75&auto=format&fit=crop", slug: "/wiki/articles/timpaniya-rubtsa" },
];

export default function WikiPage() {
  const [query, setQuery] = useState("");
  const { ref: catRef, controls: catCtrl } = useScrollReveal();
  const { ref: recRef, controls: recCtrl } = useScrollReveal();

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", background: TOKEN.pageBg }}>
      {/* ── Hero search ── */}
      <section
        className="pt-24 pb-16 relative overflow-hidden"
        style={{ background: `linear-gradient(135deg, ${TOKEN.brown} 0%, #5a3d2b 100%)` }}
      >
        <div className="absolute inset-0 opacity-10">
          <img src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1600&q=40&auto=format&fit=crop" alt="" className="w-full h-full object-cover" />
        </div>
        <div className="relative max-w-4xl mx-auto px-6 text-center">
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="text-sm font-semibold tracking-widest uppercase mb-4"
            style={{ color: TOKEN.amberLight }}
          >
            База знаний
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.7, ease: [0.22,1,0.36,1] }}
            className="text-4xl lg:text-5xl font-bold text-white mb-4"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Агрознания для Беларуси
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}
            className="text-base mb-8" style={{ color: "rgba(255,255,255,0.65)" }}
          >
            1 200+ проверенных статей по животноводству и растениеводству
          </motion.p>

          {/* Search */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
            className="relative max-w-2xl mx-auto"
          >
            <svg className="absolute left-4 top-1/2 -translate-y-1/2" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={TOKEN.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              type="search" value={query} onChange={e => setQuery(e.target.value)}
              placeholder="Кормление коров, болезни пшеницы, вакцинация…"
              className="w-full pl-12 pr-32 py-4 rounded-2xl text-base outline-none"
              style={{ background: "rgba(255,255,255,0.95)", color: TOKEN.brown, boxShadow: "0 8px 32px rgba(0,0,0,0.15)" }}
            />
            <button
              className="absolute right-2 top-1/2 -translate-y-1/2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold transition-all"
              style={{ background: TOKEN.greenDark }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "#3a6347"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = TOKEN.greenDark; }}
            >
              Найти
            </button>
          </motion.div>
        </div>
      </section>

      {/* ── Two big section tiles ── */}
      <section className="py-16" style={{ background: TOKEN.beige }}>
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                title: "Животноводство",
                emoji: "🐄",
                description: "КРС, свиньи, птица, мелкий скот — болезни, кормление, содержание, продуктивность",
                count: "680+",
                image: "https://images.unsplash.com/photo-1452378174528-3090a4bba7b2?w=800&q=75&auto=format&fit=crop",
                href: "/wiki?section=animals",
                color: TOKEN.greenDark,
              },
              {
                title: "Растениеводство",
                emoji: "🌾",
                description: "Зерновые, технические, картофель, овощи — агротехника, защита, удобрения, уборка",
                count: "520+",
                image: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=800&q=75&auto=format&fit=crop",
                href: "/wiki?section=plants",
                color: "#7C5C3E",
              },
            ].map((s, i) => (
              <motion.a
                key={s.title} href={s.href}
                initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.12, duration: 0.6, ease: [0.22,1,0.36,1] }}
                className="relative rounded-3xl overflow-hidden block group transition-all duration-300"
                style={{ textDecoration: "none", height: 300 }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = "translateY(-4px)"; (e.currentTarget as HTMLElement).style.boxShadow = `0 24px 60px ${s.color}25`; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = "none"; (e.currentTarget as HTMLElement).style.boxShadow = "none"; }}
              >
                <img src={s.image} alt={s.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0" style={{ background: `linear-gradient(to top, ${s.color}E0 0%, ${s.color}60 40%, transparent 80%)` }} />
                <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                  <div className="text-4xl mb-2">{s.emoji}</div>
                  <h2 className="text-3xl font-bold mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>{s.title}</h2>
                  <p className="text-sm opacity-80 mb-3">{s.description}</p>
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-bold">{s.count}</span>
                    <span className="text-sm opacity-70">статей</span>
                    <span className="ml-auto text-sm font-semibold flex items-center gap-1 opacity-90 group-hover:opacity-100">
                      Открыть раздел
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                    </span>
                  </div>
                </div>
              </motion.a>
            ))}
          </div>
        </div>
      </section>

      {/* ── Popular categories ── */}
      <section className="py-16" style={{ background: TOKEN.pageBg }}>
        <div className="max-w-6xl mx-auto px-6">
          <motion.div ref={catRef} animate={catCtrl} initial="hidden" variants={stagger}>
            <motion.h2 variants={fadeUp} className="text-2xl font-bold mb-8" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>
              Популярные категории
            </motion.h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {CATEGORIES.map((c) => (
                <motion.a key={c.label} variants={fadeUp} href={c.href}
                  className="flex items-center gap-3 px-4 py-3.5 rounded-xl border transition-all duration-200 group"
                  style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep, textDecoration: "none" }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = `${TOKEN.greenDark}50`; (e.currentTarget as HTMLElement).style.background = "#EDF4EF"; (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = TOKEN.beigeDeep; (e.currentTarget as HTMLElement).style.background = TOKEN.surface; (e.currentTarget as HTMLElement).style.transform = "none"; }}
                >
                  <span className="text-2xl">{c.icon}</span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate" style={{ color: TOKEN.brown }}>{c.label}</div>
                    <div className="text-xs" style={{ color: TOKEN.muted }}>{c.count} статей</div>
                  </div>
                </motion.a>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Recent articles ── */}
      <section className="py-16" style={{ background: TOKEN.beige }}>
        <div className="max-w-6xl mx-auto px-6">
          <motion.div ref={recRef} animate={recCtrl} initial="hidden" variants={stagger}>
            <div className="flex items-center justify-between mb-8">
              <motion.h2 variants={fadeUp} className="text-2xl font-bold" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>
                Последние статьи
              </motion.h2>
              <motion.a variants={fadeUp} href="/wiki/all" className="text-sm font-semibold flex items-center gap-1" style={{ color: TOKEN.greenDark, textDecoration: "none" }}>
                Все статьи →
              </motion.a>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {RECENT.map((a) => (
                <motion.a key={a.slug} variants={fadeUp} href={a.slug}
                  className="rounded-2xl overflow-hidden border group transition-all duration-300"
                  style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep, textDecoration: "none" }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.boxShadow = "0 12px 40px rgba(61,43,31,0.1)"; (e.currentTarget as HTMLElement).style.transform = "translateY(-3px)"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = "none"; (e.currentTarget as HTMLElement).style.transform = "none"; }}
                >
                  <div className="h-36 overflow-hidden">
                    <img src={a.image} alt={a.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  </div>
                  <div className="p-5">
                    <span className="inline-block px-2 py-0.5 rounded-full text-xs font-semibold mb-3" style={{ background: `${TOKEN.greenDark}15`, color: TOKEN.greenDark }}>
                      {a.category}
                    </span>
                    <h3 className="text-sm font-bold leading-snug mb-2" style={{ color: TOKEN.brown, fontFamily: "'Playfair Display', serif" }}>{a.title}</h3>
                    <p className="text-xs" style={{ color: TOKEN.muted }}>{a.date}</p>
                  </div>
                </motion.a>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Contribute CTA ── */}
      <section className="py-14" style={{ background: TOKEN.pageBg }}>
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h3 className="text-2xl font-bold mb-3" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>Знаете больше?</h3>
          <p className="text-base mb-6" style={{ color: TOKEN.muted }}>Предлагайте правки и дополнения к статьям. Лучшие предложения принимаются редакцией и получают экспертную метку.</p>
          <a href="/wiki/new" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white text-sm font-semibold transition-all"
            style={{ background: TOKEN.greenDark }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "#3a6347"; (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = TOKEN.greenDark; (e.currentTarget as HTMLElement).style.transform = "none"; }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Написать статью
          </a>
        </div>
      </section>
    </div>
  );
}
