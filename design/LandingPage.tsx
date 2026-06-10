"use client";

/**
 * AgroWiki — Landing Page (Screen 1)
 * Style: warm-modern
 * Stack: React + Tailwind CSS + Framer Motion
 *
 * Sections:
 *  1. Hero        — split layout, Unsplash farm image, serif headline, 2 CTAs
 *  2. Features    — 4 warm icon cards with hover lift
 *  3. Articles    — 3 recent article preview cards with stagger reveal
 *  4. For Whom    — 3 audience tiles (фермер / агроном / предприятие)
 *  5. Stats       — animated counter row
 *  6. Footer      — navigation + tagline
 *
 * Typography tokens (load via Google Fonts or next/font):
 *   --font-serif  : "Playfair Display", Georgia, serif
 *   --font-sans   : "Inter", system-ui, sans-serif
 *
 * Colour tokens:
 *   --green-700   : #4A7C59
 *   --green-500   : #6B9E78
 *   --amber-500   : #D4A017
 *   --amber-300   : #E8C547
 *   --beige       : #F5F0E8
 *   --brown-900   : #3D2B1F
 */

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView, useAnimation, AnimatePresence } from "framer-motion";

// ─── Design tokens ────────────────────────────────────────────────────────────
const TOKEN = {
  greenDark: "#4A7C59",
  greenMid: "#6B9E78",
  amber: "#D4A017",
  amberLight: "#E8C547",
  beige: "#F5F0E8",
  beigeDeep: "#EDE8DF",
  brown: "#3D2B1F",
  brownLight: "#6B4C3B",
  surface: "#FFFFFF",
  pageBg: "#FAFAF7",
  muted: "#7C7269",
};

// ─── Animation helpers ─────────────────────────────────────────────────────────
function useScrollReveal(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "0px 0px -80px 0px" });
  const controls = useAnimation();

  useEffect(() => {
    if (isInView) controls.start("visible");
  }, [isInView, controls]);

  return { ref, controls };
}

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
};

const staggerChildren = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.6 } },
};

// ─── CountUp component ─────────────────────────────────────────────────────────
function CountUp({ end, suffix = "", duration = 2 }: { end: number; suffix?: string; duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    const start = performance.now();
    const step = (now: number) => {
      const progress = Math.min((now - start) / (duration * 1000), 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(ease * end));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [isInView, end, duration]);

  return <span ref={ref}>{count.toLocaleString("ru")}{suffix}</span>;
}

// ─── NavBar ────────────────────────────────────────────────────────────────────
function NavBar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{
        background: scrolled ? "rgba(255,255,255,0.95)" : "transparent",
        backdropFilter: scrolled ? "blur(12px)" : "none",
        boxShadow: scrolled ? "0 1px 0 rgba(61,43,31,0.08)" : "none",
      }}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10 h-16 flex items-center justify-between">
        {/* Logo */}
        <a href="/" className="flex items-center gap-2.5 group">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold"
            style={{ background: TOKEN.greenDark }}
          >
            А
          </div>
          <span
            className="font-bold text-lg tracking-tight"
            style={{ fontFamily: "'Playfair Display', Georgia, serif", color: TOKEN.brown }}
          >
            AgroWiki
          </span>
        </a>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {[
            { label: "Вики", href: "/wiki" },
            { label: "Дэшборды", href: "/dashboard" },
            { label: "Магазин", href: "/store" },
            { label: "Профиль", href: "/profile" },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              style={{ color: TOKEN.brownLight }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background = TOKEN.beigeDeep;
                (e.currentTarget as HTMLElement).style.color = TOKEN.brown;
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = "transparent";
                (e.currentTarget as HTMLElement).style.color = TOKEN.brownLight;
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right actions */}
        <div className="hidden md:flex items-center gap-3">
          {/* Cart */}
          <a
            href="/cart"
            className="relative w-9 h-9 flex items-center justify-center rounded-lg transition-colors"
            style={{ color: TOKEN.brownLight }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = TOKEN.beigeDeep;
              (e.currentTarget as HTMLElement).style.color = TOKEN.brown;
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = "transparent";
              (e.currentTarget as HTMLElement).style.color = TOKEN.brownLight;
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
            </svg>
            <span
              className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-white flex items-center justify-center text-[10px] font-bold"
              style={{ background: TOKEN.amber }}
            >
              2
            </span>
          </a>
          <a
            href="/login"
            className="px-4 py-2 rounded-lg text-sm font-medium border transition-colors"
            style={{ borderColor: TOKEN.greenDark, color: TOKEN.greenDark }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = TOKEN.greenDark;
              (e.currentTarget as HTMLElement).style.color = "#fff";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = "transparent";
              (e.currentTarget as HTMLElement).style.color = TOKEN.greenDark;
            }}
          >
            Войти
          </a>
          <a
            href="/register"
            className="px-4 py-2 rounded-lg text-sm font-medium text-white transition-all"
            style={{ background: TOKEN.greenDark }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = "#3a6347";
              (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)";
              (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 12px rgba(74,124,89,0.35)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = TOKEN.greenDark;
              (e.currentTarget as HTMLElement).style.transform = "none";
              (e.currentTarget as HTMLElement).style.boxShadow = "none";
            }}
          >
            Регистрация
          </a>
        </div>

        {/* Mobile burger */}
        <button
          className="md:hidden w-9 h-9 flex flex-col items-center justify-center gap-1.5"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span
            className="block w-5 h-0.5 rounded-full transition-all"
            style={{
              background: TOKEN.brown,
              transform: menuOpen ? "rotate(45deg) translate(3px,3px)" : "none",
            }}
          />
          <span
            className="block w-5 h-0.5 rounded-full transition-all"
            style={{
              background: TOKEN.brown,
              opacity: menuOpen ? 0 : 1,
            }}
          />
          <span
            className="block w-5 h-0.5 rounded-full transition-all"
            style={{
              background: TOKEN.brown,
              transform: menuOpen ? "rotate(-45deg) translate(3px,-3px)" : "none",
            }}
          />
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t overflow-hidden"
            style={{ background: "#fff", borderColor: TOKEN.beigeDeep }}
          >
            <div className="px-6 py-4 flex flex-col gap-1">
              {[
                { label: "Вики", href: "/wiki" },
                { label: "Дэшборды", href: "/dashboard" },
                { label: "Магазин", href: "/store" },
                { label: "Профиль", href: "/profile" },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="px-3 py-2.5 rounded-lg text-base font-medium"
                  style={{ color: TOKEN.brown }}
                >
                  {item.label}
                </a>
              ))}
              <div className="pt-3 border-t flex gap-3" style={{ borderColor: TOKEN.beigeDeep }}>
                <a href="/login" className="flex-1 py-2.5 rounded-lg text-center text-sm font-medium border" style={{ borderColor: TOKEN.greenDark, color: TOKEN.greenDark }}>Войти</a>
                <a href="/register" className="flex-1 py-2.5 rounded-lg text-center text-sm font-medium text-white" style={{ background: TOKEN.greenDark }}>Регистрация</a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

// ─── Hero ──────────────────────────────────────────────────────────────────────
function Hero() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden" style={{ background: TOKEN.beige }}>
      {/* Background image — right half */}
      <div className="absolute inset-0 flex">
        <div className="w-full md:w-1/2" />
        <div className="hidden md:block w-1/2 relative">
          <img
            src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1400&q=80&auto=format&fit=crop"
            alt="Пшеничное поле на закате"
            className="absolute inset-0 w-full h-full object-cover"
          />
          {/* Warm gradient blend */}
          <div
            className="absolute inset-0"
            style={{
              background: "linear-gradient(to right, #F5F0E8 0%, rgba(245,240,232,0.3) 30%, transparent 70%)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background: "linear-gradient(to bottom, rgba(245,240,232,0.5) 0%, transparent 20%, transparent 80%, rgba(245,240,232,0.5) 100%)",
            }}
          />
        </div>
      </div>

      {/* Mobile background */}
      <div className="absolute inset-0 md:hidden">
        <img
          src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=70&auto=format&fit=crop"
          alt="Пшеничное поле"
          className="w-full h-full object-cover opacity-20"
        />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10 pt-24 pb-20 w-full">
        <div className="max-w-xl">
          {/* Eyebrow */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-sm font-medium mb-8"
            style={{ background: `${TOKEN.greenDark}18`, color: TOKEN.greenDark, border: `1px solid ${TOKEN.greenDark}30` }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: TOKEN.greenDark }} />
            Для фермеров Беларуси
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="text-5xl lg:text-6xl xl:text-7xl font-bold leading-[1.08] tracking-tight mb-6"
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              color: TOKEN.brown,
            }}
          >
            Всё для вашего{" "}
            <span
              className="relative inline-block"
              style={{ color: TOKEN.greenDark }}
            >
              хозяйства
              <svg
                className="absolute -bottom-1 left-0 w-full"
                viewBox="0 0 240 8"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <motion.path
                  d="M2 5 C60 2, 120 7, 238 3"
                  stroke={TOKEN.amber}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.8, delay: 0.9, ease: "easeOut" }}
                />
              </svg>
            </span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="text-lg lg:text-xl leading-relaxed mb-10"
            style={{ color: TOKEN.brownLight, maxWidth: "46ch" }}
          >
            База знаний, учёт животных и полей, умные рекомендации и магазин товаров —
            в одном месте, на русском языке.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.55 }}
            className="flex flex-wrap gap-3"
          >
            <a
              href="/register"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-white font-semibold text-base transition-all"
              style={{ background: TOKEN.greenDark }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background = "#3a6347";
                (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
                (e.currentTarget as HTMLElement).style.boxShadow = "0 8px 24px rgba(74,124,89,0.35)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = TOKEN.greenDark;
                (e.currentTarget as HTMLElement).style.transform = "none";
                (e.currentTarget as HTMLElement).style.boxShadow = "none";
              }}
            >
              Начать бесплатно
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </a>
            <a
              href="/wiki"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-semibold text-base border-2 transition-all"
              style={{ borderColor: TOKEN.greenDark, color: TOKEN.greenDark, background: "transparent" }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background = `${TOKEN.greenDark}10`;
                (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = "transparent";
                (e.currentTarget as HTMLElement).style.transform = "none";
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
              </svg>
              Читать базу знаний
            </a>
          </motion.div>

          {/* Social proof */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.85 }}
            className="mt-12 flex items-center gap-6 flex-wrap"
          >
            {[
              { label: "Хозяйств", value: "340+" },
              { label: "Статей", value: "1 200+" },
              { label: "Бесплатно", value: "Всегда" },
            ].map((s) => (
              <div key={s.label} className="flex items-baseline gap-2">
                <span className="text-2xl font-bold" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>
                  {s.value}
                </span>
                <span className="text-sm" style={{ color: TOKEN.muted }}>{s.label}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Scroll hint */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4, duration: 0.6 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        style={{ color: TOKEN.muted }}
      >
        <span className="text-xs font-medium tracking-widest uppercase">Прокрутите</span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 5v14M5 12l7 7 7-7"/>
          </svg>
        </motion.div>
      </motion.div>
    </section>
  );
}

// ─── Features ─────────────────────────────────────────────────────────────────
const FEATURES = [
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
      </svg>
    ),
    title: "База знаний",
    description:
      "Более 1 200 статей о животноводстве и растениеводстве. Проверенные источники, экспертные оценки, ссылки на нормативы Беларуси.",
    color: TOKEN.greenDark,
    bg: "#EDF4EF",
    link: "/wiki",
    linkLabel: "Открыть вики →",
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>
      </svg>
    ),
    title: "Учёт хозяйства",
    description:
      "Карточки животных с историей событий, реестр полей и культур, журнал работ, урожайность и продуктивность.",
    color: "#7C5C3E",
    bg: "#F5EDE3",
    link: "/dashboard",
    linkLabel: "Открыть учёт →",
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.86L12 17.77l-6.18 3.26 1.18-6.86-5-4.87 6.91-1.01z"/>
      </svg>
    ),
    title: "Рекомендации",
    description:
      "Система анализирует данные учёта и предлагает конкретные действия с обоснованием, источниками и ссылками на товары.",
    color: TOKEN.amber,
    bg: "#FBF3DC",
    link: "/recommendations",
    linkLabel: "Получить совет →",
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
      </svg>
    ),
    title: "Магазин",
    description:
      "Удобрения, СЗР, ветпрепараты и корма от проверенных белорусских поставщиков. Доставка по всей стране.",
    color: TOKEN.greenMid,
    bg: "#EEF5EF",
    link: "/store",
    linkLabel: "Перейти в магазин →",
  },
];

function FeatureCard({ feature, index }: { feature: (typeof FEATURES)[0]; index: number }) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      variants={fadeUp}
      className="rounded-2xl p-7 border cursor-default transition-all duration-300 flex flex-col"
      style={{
        background: hovered ? feature.bg : TOKEN.surface,
        borderColor: hovered ? `${feature.color}30` : "#EDE8DF",
        boxShadow: hovered ? `0 16px 48px ${feature.color}14` : "none",
        transform: hovered ? "translateY(-4px)" : "none",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center mb-5 transition-colors"
        style={{ background: hovered ? `${feature.color}20` : "#F5F0E8", color: feature.color }}
      >
        {feature.icon}
      </div>
      <h3
        className="text-xl font-bold mb-3"
        style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}
      >
        {feature.title}
      </h3>
      <p className="text-base leading-relaxed flex-1" style={{ color: TOKEN.muted }}>
        {feature.description}
      </p>
      <a
        href={feature.link}
        className="mt-5 text-sm font-semibold transition-colors"
        style={{ color: hovered ? feature.color : TOKEN.brownLight }}
      >
        {feature.linkLabel}
      </a>
    </motion.div>
  );
}

function FeaturesSection() {
  const { ref, controls } = useScrollReveal();

  return (
    <section className="py-24 lg:py-32" style={{ background: TOKEN.pageBg }}>
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* Heading */}
        <motion.div
          ref={ref}
          animate={controls}
          initial="hidden"
          variants={staggerChildren}
          className="text-center mb-16"
        >
          <motion.p
            variants={fadeUp}
            className="text-sm font-semibold tracking-widest uppercase mb-3"
            style={{ color: TOKEN.greenDark }}
          >
            Всё необходимое
          </motion.p>
          <motion.h2
            variants={fadeUp}
            className="text-4xl lg:text-5xl font-bold tracking-tight"
            style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}
          >
            Платформа для профессионалов
          </motion.h2>
          <motion.p
            variants={fadeUp}
            className="mt-4 text-lg max-w-2xl mx-auto"
            style={{ color: TOKEN.muted }}
          >
            От справочника болезней до ведения журнала работ — AgroWiki закрывает весь
            рабочий цикл фермера.
          </motion.p>
        </motion.div>

        {/* Cards grid */}
        <motion.div
          animate={controls}
          initial="hidden"
          variants={staggerChildren}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
        >
          {FEATURES.map((f, i) => (
            <FeatureCard key={f.title} feature={f} index={i} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}

// ─── Recent Articles ───────────────────────────────────────────────────────────
const ARTICLES = [
  {
    category: "Животноводство",
    categoryColor: TOKEN.greenDark,
    title: "Кормление коров в период лактации: нормы и рационы",
    summary:
      "Суточная потребность дойной коровы в питательных веществах, балансировка рациона по ЭКЕ, протеину и минералам.",
    author: "Иванов А.В.",
    date: "18 мая 2026",
    readTime: "7 мин",
    image: "https://images.unsplash.com/photo-1546483875-ad9014c88eba?w=600&q=80&auto=format&fit=crop",
    slug: "/wiki/articles/kormlenie-korov-laktatsiya",
  },
  {
    category: "Растениеводство",
    categoryColor: "#7C5C3E",
    title: "Подготовка почвы под озимую пшеницу: сроки и агроприёмы",
    summary:
      "Основная обработка, предпосевное рыхление, нормы внесения фосфорно-калийных удобрений для дерново-подзолистых почв.",
    author: "Петрова Н.С.",
    date: "14 мая 2026",
    readTime: "5 мин",
    image: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=600&q=80&auto=format&fit=crop",
    slug: "/wiki/articles/podgotovka-pochvy-ozimaya-pshenitsa",
  },
  {
    category: "Ветеринария",
    categoryColor: TOKEN.amber,
    title: "Вирусная диарея КРС: диагностика и меры борьбы",
    summary:
      "Клинические признаки, дифференциальная диагностика, схема вакцинопрофилактики и карантинные мероприятия.",
    author: "Сидоров П.И.",
    date: "9 мая 2026",
    readTime: "9 мин",
    image: "https://images.unsplash.com/photo-1452378174528-3090a4bba7b2?w=600&q=80&auto=format&fit=crop",
    slug: "/wiki/articles/virusnaya-diareya-krs",
  },
];

function ArticleCard({ article, index }: { article: (typeof ARTICLES)[0]; index: number }) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.a
      variants={fadeUp}
      href={article.slug}
      className="group flex flex-col overflow-hidden rounded-2xl border transition-all duration-300"
      style={{
        background: TOKEN.surface,
        borderColor: hovered ? `${article.categoryColor}30` : "#EDE8DF",
        boxShadow: hovered ? `0 20px 60px rgba(61,43,31,0.1)` : "none",
        transform: hovered ? "translateY(-4px)" : "none",
        textDecoration: "none",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={article.image}
          alt={article.title}
          className="w-full h-full object-cover transition-transform duration-500"
          style={{ transform: hovered ? "scale(1.05)" : "scale(1)" }}
        />
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(to top, rgba(61,43,31,0.3) 0%, transparent 60%)" }}
        />
        <span
          className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-semibold text-white"
          style={{ background: article.categoryColor }}
        >
          {article.category}
        </span>
      </div>

      {/* Body */}
      <div className="p-6 flex flex-col flex-1">
        <h3
          className="text-lg font-bold mb-2.5 leading-snug transition-colors"
          style={{
            fontFamily: "'Playfair Display', serif",
            color: hovered ? article.categoryColor : TOKEN.brown,
          }}
        >
          {article.title}
        </h3>
        <p className="text-sm leading-relaxed flex-1 mb-4" style={{ color: TOKEN.muted }}>
          {article.summary}
        </p>
        <div className="flex items-center gap-3 text-xs" style={{ color: TOKEN.muted }}>
          <span>{article.author}</span>
          <span>·</span>
          <span>{article.date}</span>
          <span>·</span>
          <span>{article.readTime}</span>
        </div>
      </div>
    </motion.a>
  );
}

function ArticlesSection() {
  const { ref, controls } = useScrollReveal();

  return (
    <section className="py-24 lg:py-32" style={{ background: TOKEN.beige }}>
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <motion.div
          ref={ref}
          animate={controls}
          initial="hidden"
          variants={staggerChildren}
        >
          {/* Header row */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-12">
            <div>
              <motion.p
                variants={fadeUp}
                className="text-sm font-semibold tracking-widest uppercase mb-2"
                style={{ color: TOKEN.greenDark }}
              >
                База знаний
              </motion.p>
              <motion.h2
                variants={fadeUp}
                className="text-4xl lg:text-5xl font-bold"
                style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}
              >
                Последние статьи
              </motion.h2>
            </div>
            <motion.a
              variants={fadeUp}
              href="/wiki"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 text-sm font-semibold transition-colors whitespace-nowrap"
              style={{ borderColor: TOKEN.greenDark, color: TOKEN.greenDark }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background = TOKEN.greenDark;
                (e.currentTarget as HTMLElement).style.color = "#fff";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = "transparent";
                (e.currentTarget as HTMLElement).style.color = TOKEN.greenDark;
              }}
            >
              Все статьи
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </motion.a>
          </div>

          {/* Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ARTICLES.map((a, i) => (
              <ArticleCard key={a.slug} article={a} index={i} />
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// ─── For Whom ─────────────────────────────────────────────────────────────────
const AUDIENCES = [
  {
    role: "Фермер",
    description:
      "Ведите карточки животных, отслеживайте поля и культуры, получайте рекомендации по уходу и покупайте товары со скидкой.",
    image: "https://images.unsplash.com/photo-1589923188900-85dae523342b?w=600&q=80&auto=format&fit=crop",
    features: ["Учёт животных и полей", "Журнал работ", "Рекомендации системы", "Магазин товаров"],
    color: TOKEN.greenDark,
  },
  {
    role: "Агроном",
    description:
      "Пользуйтесь обширной базой статей, предлагайте правки и улучшения, консультируйте хозяйства через платформу.",
    image: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600&q=80&auto=format&fit=crop",
    features: ["База нормативов", "Предложение правок", "Рейтинг доверия", "Экспертная метка"],
    color: "#7C5C3E",
  },
  {
    role: "Предприятие",
    description:
      "Управляйте несколькими хозяйствами, размещайте продукцию в каталоге, работайте с заказами через поставщиков.",
    image: "https://images.unsplash.com/photo-1560493676-04071c5f467b?w=600&q=80&auto=format&fit=crop",
    features: ["Несколько хозяйств", "Поставщик в каталоге", "Сводная аналитика", "Приоритетная поддержка"],
    color: TOKEN.amber,
  },
];

function ForWhomSection() {
  const { ref, controls } = useScrollReveal();
  const [active, setActive] = useState(0);

  return (
    <section className="py-24 lg:py-32 overflow-hidden" style={{ background: TOKEN.pageBg }}>
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <motion.div ref={ref} animate={controls} initial="hidden" variants={staggerChildren}>
          <motion.p
            variants={fadeUp}
            className="text-sm font-semibold tracking-widest uppercase mb-3 text-center"
            style={{ color: TOKEN.greenDark }}
          >
            Для кого
          </motion.p>
          <motion.h2
            variants={fadeUp}
            className="text-4xl lg:text-5xl font-bold text-center mb-16"
            style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}
          >
            Создано для каждого
          </motion.h2>
        </motion.div>

        {/* Desktop: side-by-side */}
        <div className="hidden lg:grid grid-cols-3 gap-6">
          {AUDIENCES.map((a, i) => (
            <motion.div
              key={a.role}
              variants={fadeUp}
              initial="hidden"
              animate={controls}
              className="rounded-2xl overflow-hidden border group cursor-default transition-all duration-300"
              style={{
                background: TOKEN.surface,
                borderColor: "#EDE8DF",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = `${a.color}30`;
                (e.currentTarget as HTMLElement).style.boxShadow = `0 20px 60px ${a.color}12`;
                (e.currentTarget as HTMLElement).style.transform = "translateY(-4px)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = "#EDE8DF";
                (e.currentTarget as HTMLElement).style.boxShadow = "none";
                (e.currentTarget as HTMLElement).style.transform = "none";
              }}
            >
              {/* Image */}
              <div className="h-52 overflow-hidden relative">
                <img
                  src={a.image}
                  alt={a.role}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0" style={{ background: `linear-gradient(to top, ${a.color}88 0%, transparent 50%)` }} />
                <span className="absolute bottom-4 left-5 text-2xl font-bold text-white" style={{ fontFamily: "'Playfair Display', serif" }}>
                  {a.role}
                </span>
              </div>

              {/* Body */}
              <div className="p-6">
                <p className="text-sm leading-relaxed mb-5" style={{ color: TOKEN.muted }}>{a.description}</p>
                <ul className="space-y-2">
                  {a.features.map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-sm font-medium" style={{ color: TOKEN.brown }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={a.color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>
                <a
                  href="/register"
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold transition-colors"
                  style={{ color: a.color }}
                >
                  Начать бесплатно →
                </a>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Mobile: tabbed */}
        <div className="lg:hidden">
          <div className="flex gap-2 mb-6">
            {AUDIENCES.map((a, i) => (
              <button
                key={a.role}
                onClick={() => setActive(i)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all"
                style={{
                  borderColor: active === i ? a.color : "#EDE8DF",
                  background: active === i ? `${a.color}10` : "transparent",
                  color: active === i ? a.color : TOKEN.muted,
                }}
              >
                {a.role}
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
              className="rounded-2xl overflow-hidden border"
              style={{ background: TOKEN.surface, borderColor: "#EDE8DF" }}
            >
              <div className="h-48 overflow-hidden relative">
                <img src={AUDIENCES[active].image} alt={AUDIENCES[active].role} className="w-full h-full object-cover" />
                <div className="absolute inset-0" style={{ background: `linear-gradient(to top, ${AUDIENCES[active].color}88 0%, transparent 50%)` }} />
                <span className="absolute bottom-4 left-5 text-2xl font-bold text-white" style={{ fontFamily: "'Playfair Display', serif" }}>
                  {AUDIENCES[active].role}
                </span>
              </div>
              <div className="p-6">
                <p className="text-sm leading-relaxed mb-4" style={{ color: TOKEN.muted }}>{AUDIENCES[active].description}</p>
                <ul className="space-y-2">
                  {AUDIENCES[active].features.map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-sm font-medium" style={{ color: TOKEN.brown }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={AUDIENCES[active].color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

// ─── Stats band ────────────────────────────────────────────────────────────────
const STATS = [
  { value: 1200, suffix: "+", label: "Статей в базе знаний" },
  { value: 340, suffix: "+", label: "Хозяйств используют" },
  { value: 18, suffix: " тыс.", label: "Животных учтено" },
  { value: 4700, suffix: "+", label: "Полей зарегистрировано" },
];

function StatsSection() {
  const { ref, controls } = useScrollReveal();

  return (
    <section className="py-20" style={{ background: TOKEN.greenDark }}>
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <motion.div
          ref={ref}
          animate={controls}
          initial="hidden"
          variants={staggerChildren}
          className="grid grid-cols-2 lg:grid-cols-4 gap-8"
        >
          {STATS.map((s) => (
            <motion.div key={s.label} variants={fadeUp} className="text-center">
              <div
                className="text-4xl lg:text-5xl font-bold mb-2 text-white"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                <CountUp end={s.value} suffix={s.suffix} duration={2} />
              </div>
              <p className="text-sm font-medium" style={{ color: "rgba(255,255,255,0.7)" }}>
                {s.label}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

// ─── CTA Banner ────────────────────────────────────────────────────────────────
function CTABanner() {
  const { ref, controls } = useScrollReveal();

  return (
    <section className="py-24 lg:py-32 relative overflow-hidden" style={{ background: TOKEN.beige }}>
      {/* Decorative grain texture overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='200' height='200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Background image */}
      <div className="absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1600&q=60&auto=format&fit=crop"
          alt=""
          className="w-full h-full object-cover opacity-[0.08]"
        />
      </div>

      <div className="relative max-w-4xl mx-auto px-6 lg:px-10 text-center">
        <motion.div ref={ref} animate={controls} initial="hidden" variants={staggerChildren}>
          <motion.p
            variants={fadeUp}
            className="text-sm font-semibold tracking-widest uppercase mb-4"
            style={{ color: TOKEN.greenDark }}
          >
            Начните уже сегодня
          </motion.p>
          <motion.h2
            variants={fadeUp}
            className="text-4xl lg:text-5xl xl:text-6xl font-bold mb-6"
            style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown, lineHeight: 1.1 }}
          >
            Присоединитесь к сообществу фермеров
          </motion.h2>
          <motion.p
            variants={fadeUp}
            className="text-lg mb-10 mx-auto"
            style={{ color: TOKEN.brownLight, maxWidth: "44ch" }}
          >
            Регистрация бесплатна. Начните вести учёт, читать статьи и получать рекомендации прямо сейчас.
          </motion.p>
          <motion.div variants={fadeUp} className="flex flex-wrap gap-4 justify-center">
            <a
              href="/register"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-white font-semibold text-base transition-all"
              style={{ background: TOKEN.greenDark }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background = "#3a6347";
                (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
                (e.currentTarget as HTMLElement).style.boxShadow = "0 8px 24px rgba(74,124,89,0.35)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = TOKEN.greenDark;
                (e.currentTarget as HTMLElement).style.transform = "none";
                (e.currentTarget as HTMLElement).style.boxShadow = "none";
              }}
            >
              Начать бесплатно
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </a>
            <a
              href="/wiki"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-base transition-all border-2"
              style={{ borderColor: TOKEN.greenDark, color: TOKEN.greenDark }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background = `${TOKEN.greenDark}10`;
                (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = "transparent";
                (e.currentTarget as HTMLElement).style.transform = "none";
              }}
            >
              Читать базу знаний
            </a>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

// ─── Footer ────────────────────────────────────────────────────────────────────
const FOOTER_LINKS = {
  "Ресурсы": [
    { label: "База знаний", href: "/wiki" },
    { label: "Статьи о животных", href: "/wiki?section=animals" },
    { label: "Статьи о растениях", href: "/wiki?section=plants" },
    { label: "Нормативы", href: "/wiki?section=norms" },
  ],
  "Хозяйство": [
    { label: "Учёт животных", href: "/animals" },
    { label: "Поля и культуры", href: "/fields" },
    { label: "Рекомендации", href: "/recommendations" },
    { label: "Дэшборд", href: "/dashboard" },
  ],
  "Магазин": [
    { label: "Каталог товаров", href: "/store" },
    { label: "Удобрения", href: "/store?cat=fertilizers" },
    { label: "Ветпрепараты", href: "/store?cat=vet" },
    { label: "Корма", href: "/store?cat=feed" },
  ],
  "О платформе": [
    { label: "О нас", href: "/about" },
    { label: "Поставщикам", href: "/supplier/apply" },
    { label: "Политика", href: "/privacy" },
    { label: "Контакты", href: "/contact" },
  ],
};

function Footer() {
  return (
    <footer style={{ background: TOKEN.brown, color: "rgba(255,255,255,0.85)" }}>
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
          {/* Brand col */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold"
                style={{ background: TOKEN.greenDark }}
              >
                А
              </div>
              <span
                className="font-bold text-xl text-white"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                AgroWiki
              </span>
            </div>
            <p className="text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.55)" }}>
              Единый ресурс для фермеров — знания, учёт, рекомендации и покупки.
            </p>
            <p className="mt-4 text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>
              Беларусь · 2026
            </p>
          </div>

          {/* Link cols */}
          {Object.entries(FOOTER_LINKS).map(([section, links]) => (
            <div key={section}>
              <h4 className="text-xs font-semibold tracking-widest uppercase mb-4 text-white/40">
                {section}
              </h4>
              <ul className="space-y-2.5">
                {links.map((l) => (
                  <li key={l.href}>
                    <a
                      href={l.href}
                      className="text-sm transition-colors"
                      style={{ color: "rgba(255,255,255,0.65)" }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "#fff"; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.65)"; }}
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div
          className="mt-12 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs"
          style={{ borderTop: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.35)" }}
        >
          <span>© 2026 AgroWiki. Все права защищены.</span>
          <div className="flex items-center gap-6">
            <a href="/privacy" className="hover:text-white/70 transition-colors">Конфиденциальность</a>
            <a href="/terms" className="hover:text-white/70 transition-colors">Условия</a>
            <a href="/sitemap" className="hover:text-white/70 transition-colors">Карта сайта</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

// ─── Page composition ──────────────────────────────────────────────────────────
export default function LandingPage() {
  return (
    <div
      style={{
        fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
        fontSize: "16px",
        lineHeight: "1.6",
        WebkitFontSmoothing: "antialiased",
        MozOsxFontSmoothing: "grayscale",
      }}
    >
      {/* Google Fonts — include in <head> of real app */}
      {/* <link rel="preconnect" href="https://fonts.googleapis.com" /> */}
      {/* <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" /> */}

      <NavBar />
      <main>
        <Hero />
        <FeaturesSection />
        <ArticlesSection />
        <ForWhomSection />
        <StatsSection />
        <CTABanner />
      </main>
      <Footer />
    </div>
  );
}
