/**
 * AgroWiki — Farm Dashboard (warm-modern)
 *
 * Taste Skill: warm-modern · DESIGN_VARIANCE:5 · MOTION_INTENSITY:4 · VISUAL_DENSITY:6
 *
 * Component library pulls:
 *   Aceternity card-hover-effect  → GlareCard on stat tiles
 *   Aceternity images-slider      → pastoral hero image (split layout)
 *   React Bits count-up           → CountUp hook on stat numbers
 *   React Bits glare-hover        → warm amber radial glare on cards
 *   React Bits scroll-reveal      → whileInView stagger on sections
 *
 * npm install framer-motion @phosphor-icons/react
 */

"use client"

import { useEffect, useRef, useState } from "react"
import {
  motion,
  useMotionValue,
  useTransform,
  AnimatePresence,
} from "framer-motion"
import Link from "next/link"
import {
  Cow, FirstAid, Rows, ShoppingCart, ArrowUpRight,
  Leaf, Sparkle, CaretRight, Warning, CalendarCheck,
  Bell, User,
} from "@phosphor-icons/react"

// ─── Design tokens ────────────────────────────────────────────────────────────
// Primary:  #2D5B3F   hover: #234930
// Page bg:  #FAFAF8
// Surface:  #FFFFFF
// Border:   stone-200 (#E7E5E4)
// Muted:    stone-500 (#78716C)
// ─────────────────────────────────────────────────────────────────────────────

// Pastoral farm image — golden-hour cows in field (Unsplash, photo by Melissa Askew)
const HERO_IMAGE = "https://images.unsplash.com/photo-1500595046743-cd271d694d30?w=1200&q=75&auto=format"

interface Stat {
  label: string; value: number; sub: string
  href: string; Icon: React.ElementType; alert?: boolean
}
interface AnimalEvent {
  id: number; animal_name: string; animal_id: number
  event_type: keyof typeof EVENT_LABELS; title: string; date: string
}
interface FieldOp {
  id: number; field_name: string; field_id: number; title: string; date: string
}
interface Rec {
  id: number; title: string; target_type: string
  priority: "high" | "medium" | "low"; reason: string
}

const EVENT_LABELS = {
  vaccination: "Вакцинация", treatment: "Обработка", inspection: "Осмотр",
  calving: "Отёл", insemination: "Осеменение", disease: "Болезнь",
  weight_gain: "Привес", milk: "Удой", other: "Другое",
} as const

const PRIORITY = {
  high:   { label: "Высокий", bg: "bg-amber-100", text: "text-amber-800" },
  medium: { label: "Средний", bg: "bg-sky-100",   text: "text-sky-700" },
  low:    { label: "Низкий",  bg: "bg-stone-100", text: "text-stone-500" },
}

const FARM   = { name: "Ферма «Зелёный луг»", region: "Брестская обл.", type: "Смешанное хозяйство" }
const STATS: Stat[] = [
  { label: "Голов скота",  value: 24, sub: "Лактация: 8",     href: "/animals", Icon: Cow },
  { label: "На лечении",   value: 2,  sub: "Требует внимания", href: "/animals", Icon: FirstAid, alert: true },
  { label: "Полей",        value: 7,  sub: "148.5 га",         href: "/fields",  Icon: Rows },
  { label: "Заказов",      value: 12, sub: "История закупок",  href: "/orders",  Icon: ShoppingCart },
]
const EVENTS: AnimalEvent[] = [
  { id: 1, animal_name: "Зорька",    animal_id: 3,  event_type: "vaccination", title: "Вакцинация от ящура",            date: "24.05.2026" },
  { id: 2, animal_name: "Буян",      animal_id: 7,  event_type: "disease",     title: "Выявлено воспаление суставов",   date: "23.05.2026" },
  { id: 3, animal_name: "Майка",     animal_id: 11, event_type: "calving",     title: "Отёл — телёнок 38 кг",           date: "21.05.2026" },
  { id: 4, animal_name: "Звёздочка", animal_id: 2,  event_type: "milk",        title: "Удой 22 л",                      date: "20.05.2026" },
]
const OPS: FieldOp[] = [
  { id: 1, field_name: "Поле №3 — Озимая пшеница", field_id: 3, title: "Внесение азотных удобрений", date: "25.05.2026" },
  { id: 2, field_name: "Поле №1 — Ячмень",         field_id: 1, title: "Боронование",                date: "22.05.2026" },
  { id: 3, field_name: "Поле №5 — Картофель",      field_id: 5, title: "Посадка картофеля",          date: "18.05.2026" },
]
const RECS: Rec[] = [
  { id: 1, title: "Проверить вакцинацию КРС",    target_type: "animal", priority: "high",   reason: "Нет записей о вакцинации за последние 365 дней" },
  { id: 2, title: "Взвесить тёлку Майку",        target_type: "animal", priority: "medium", reason: "Последнее взвешивание — более 30 дней назад" },
  { id: 3, title: "Внести подкормку на поле №2", target_type: "field",  priority: "medium", reason: "Фаза посева, удобрение не применялось" },
]

// ─── CountUp (React Bits: count-up) ──────────────────────────────────────────
function useCountUp(target: number, delay = 0) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    const t = setTimeout(() => {
      let cur = 0
      const step = target / 20
      const id = setInterval(() => {
        cur += step
        if (cur >= target) { setVal(target); clearInterval(id) }
        else setVal(Math.round(cur))
      }, 28)
      return () => clearInterval(id)
    }, delay)
    return () => clearTimeout(t)
  }, [target, delay])
  return val
}

// ─── GlareCard (Aceternity card-hover-effect + React Bits glare-hover) ───────
// Warm amber radial glare — not the cold blue you see in default implementations.
function GlareCard({ children, className }: { children: React.ReactNode; className?: string }) {
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rx = useTransform(my, [-80, 80], [2.5, -2.5])
  const ry = useTransform(mx, [-80, 80], [-2.5, 2.5])
  const gx = useTransform(mx, [-80, 80], ["20%", "80%"])
  const gy = useTransform(my, [-80, 80], ["20%", "80%"])

  return (
    <motion.div
      style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        mx.set(e.clientX - r.left - r.width / 2)
        my.set(e.clientY - r.top - r.height / 2)
      }}
      onMouseLeave={() => { mx.set(0); my.set(0) }}
      className={`relative overflow-hidden ${className ?? ""}`}
    >
      {children}
      {/* warm amber glare sweep */}
      <motion.div
        className="pointer-events-none absolute inset-0 rounded-xl"
        style={{
          background: `radial-gradient(circle at ${gx} ${gy}, rgba(245,222,160,0.16), transparent 58%)`,
        }}
      />
    </motion.div>
  )
}

// ─── Section reveal (React Bits scroll-reveal) ───────────────────────────────
const inView = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.36, ease: [0.22, 1, 0.36, 1] } },
}

// ─── Top nav ─────────────────────────────────────────────────────────────────
function TopNav({ unread = 0 }: { unread?: number }) {
  const navLinks = [
    { label: "Дэшборд",    href: "/dashboard",       active: true },
    { label: "Животные",   href: "/animals" },
    { label: "Поля",       href: "/fields" },
    { label: "Магазин",    href: "/store" },
    { label: "Вики",       href: "/wiki" },
  ]
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-5">
          <Link href="/" className="flex items-center gap-2 flex-shrink-0">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2D5B3F]">
              <Leaf size={13} weight="fill" className="text-white" />
            </span>
            <span className="text-sm font-semibold tracking-tight text-stone-900">AgroWiki</span>
          </Link>
          <nav className="hidden items-center gap-0.5 md:flex">
            {navLinks.map((l) => (
              <Link key={l.href} href={l.href}
                className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                  l.active
                    ? "bg-stone-100 font-medium text-stone-900"
                    : "text-stone-500 hover:bg-stone-50 hover:text-stone-800"
                }`}>
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/notifications"
            className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-400 transition-colors hover:bg-stone-50">
            <Bell size={15} />
            {unread > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                {unread}
              </span>
            )}
          </Link>
          <Link href="/profile"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-stone-200 bg-stone-100 text-stone-500 transition-colors hover:bg-stone-200">
            <User size={14} />
          </Link>
        </div>
      </div>
    </header>
  )
}

// ─── Hero (Aceternity images-slider adapted: split layout + warm farm photo) ─
function DashboardHero() {
  return (
    <div className="relative mb-8 overflow-hidden rounded-2xl border border-stone-200 bg-white">
      <div className="grid md:grid-cols-[1fr_360px]">
        {/* Left: farm identity + quick nav */}
        <div className="flex flex-col justify-between p-7 sm:p-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-stone-400">
              Дэшборд хозяйства
            </p>
            <h1 className="mt-2 text-[26px] font-semibold leading-tight text-stone-900">
              {FARM.name}
            </h1>
            <p className="mt-1 text-sm text-stone-500">
              {FARM.region} · {FARM.type}
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-2">
            {[
              { n: "01", label: "Животные", href: "/animals" },
              { n: "02", label: "Поля",     href: "/fields" },
              { n: "03", label: "Вики",     href: "/wiki" },
              { n: "04", label: "Магазин",  href: "/store" },
            ].map((a) => (
              <Link key={a.href} href={a.href}
                className="flex items-center gap-2 rounded-full border border-stone-200 px-4 py-1.5 text-sm font-medium text-stone-600 transition-all hover:border-stone-300 hover:text-stone-900 hover:shadow-sm">
                <span className="text-[10px] font-semibold tabular-nums text-stone-300">{a.n}</span>
                {a.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Right: pastoral farm photo */}
        <div className="relative hidden overflow-hidden md:block">
          <img
            src={HERO_IMAGE}
            alt="Пастбище хозяйства"
            className="h-full w-full object-cover"
          />
          {/* warm gradient overlay so the image blends into the card */}
          <div className="absolute inset-0 bg-gradient-to-r from-white via-white/10 to-transparent" />
          {/* recommendation CTA pinned bottom-right */}
          <div className="absolute bottom-5 right-5">
            <Link href="/recommendations"
              className="flex items-center gap-2 rounded-xl bg-[#2D5B3F]/90 px-4 py-2 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-[#2D5B3F] hover:shadow-lg active:scale-[0.97]">
              <Sparkle size={14} weight="fill" />
              Рекомендации
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/25 text-[11px] font-bold">
                {RECS.length}
              </span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Stat card (GlareCard + CountUp) ─────────────────────────────────────────
function StatCard({ stat, index }: { stat: Stat; index: number }) {
  const count = useCountUp(stat.value, index * 90)
  const Icon = stat.Icon
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
    >
      <GlareCard className={`group rounded-xl border bg-white transition-shadow hover:shadow-md ${
        stat.alert ? "border-amber-200 bg-gradient-to-br from-amber-50/70 to-white" : "border-stone-200"
      }`}>
        <Link href={stat.href} className="block p-5">
          <div className="mb-4 flex items-start justify-between">
            <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${
              stat.alert ? "bg-amber-100 text-amber-700" : "bg-stone-100 text-stone-500"
            }`}>
              <Icon size={18} weight="duotone" />
            </span>
            {stat.alert
              ? <Warning size={15} weight="fill" className="text-amber-500" />
              : <ArrowUpRight size={14} className="text-stone-300 transition-colors group-hover:text-[#2D5B3F]" />
            }
          </div>
          <div className={`text-[30px] font-semibold tabular-nums leading-none ${stat.alert ? "text-amber-700" : "text-stone-900"}`}>
            {count}
          </div>
          <div className="mt-1.5 text-sm font-medium text-stone-600">{stat.label}</div>
          <div className="mt-0.5 text-xs text-stone-400">{stat.sub}</div>
        </Link>
      </GlareCard>
    </motion.div>
  )
}

// ─── Events timeline ──────────────────────────────────────────────────────────
function EventTimeline() {
  if (!EVENTS.length) return (
    <p className="text-sm text-stone-400">
      Событий пока нет.{" "}
      <Link href="/animals" className="text-[#2D5B3F] hover:underline">Добавьте животное</Link>{" "}
      и начните фиксировать осмотры и вакцинации.
    </p>
  )
  return (
    <div>
      {EVENTS.map((ev, i) => {
        const isAlert = ev.event_type === "disease"
        return (
          <motion.div key={ev.id}
            initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-20px" }}
            variants={{ hidden: { opacity: 0, x: -6 }, visible: { opacity: 1, x: 0, transition: { delay: i * 0.05, duration: 0.28 } } }}
            className="flex gap-3"
          >
            <div className="flex flex-col items-center pt-1.5">
              <div className={`h-2.5 w-2.5 flex-shrink-0 rounded-full ring-2 ring-white ${isAlert ? "bg-red-400" : "bg-[#2D5B3F]"}`} />
              {i < EVENTS.length - 1 && <div className="mt-1 w-px flex-1 bg-stone-100" />}
            </div>
            <div className={`min-w-0 flex-1 ${i < EVENTS.length - 1 ? "pb-4" : "pb-0"}`}>
              <p className="truncate text-sm font-medium text-stone-800">{ev.title}</p>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                <Link href={`/animals/${ev.animal_id}`} className="text-xs font-medium text-[#2D5B3F] hover:underline">
                  {ev.animal_name}
                </Link>
                <span className="text-stone-300">·</span>
                <span className="text-xs text-stone-400">{ev.date}</span>
                <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-stone-500">
                  {EVENT_LABELS[ev.event_type]}
                </span>
              </div>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}

// ─── Field operations ─────────────────────────────────────────────────────────
function FieldOperations() {
  if (!OPS.length) return (
    <p className="text-sm text-stone-400">
      Операций пока нет.{" "}
      <Link href="/fields" className="text-[#2D5B3F] hover:underline">Добавьте поле</Link>.
    </p>
  )
  return (
    <div className="space-y-0">
      {OPS.map((op, i) => (
        <motion.div key={op.id}
          initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-16px" }}
          variants={{ hidden: { opacity: 0, x: -6 }, visible: { opacity: 1, x: 0, transition: { delay: i * 0.06, duration: 0.28 } } }}
          className="flex items-start gap-3 border-b border-stone-100 py-3 last:border-0 last:pb-0"
        >
          <div className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-lg bg-emerald-50">
            <Leaf size={13} weight="fill" className="text-[#2D5B3F]" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-stone-800">{op.title}</p>
            <div className="mt-0.5 flex items-center gap-2">
              <Link href={`/fields/${op.field_id}`} className="truncate text-xs text-[#2D5B3F] hover:underline">
                {op.field_name}
              </Link>
              <span className="flex-shrink-0 text-xs text-stone-400">{op.date}</span>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  )
}

// ─── Recommendations ─────────────────────────────────────────────────────────
function RecList() {
  if (!RECS.length) return (
    <p className="text-sm text-stone-400">После заполнения данных появятся автоматические рекомендации.</p>
  )
  return (
    <div>
      {RECS.map((rec, i) => {
        const p = PRIORITY[rec.priority]
        return (
          <motion.div key={rec.id}
            initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-10px" }}
            variants={{ hidden: { opacity: 0, y: 6 }, visible: { opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.28 } } }}
            className="border-b border-stone-100 py-3 first:pt-0 last:border-0 last:pb-0"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-medium leading-snug text-stone-800">{rec.title}</p>
              <span className={`flex-shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${p.bg} ${p.text}`}>
                {p.label}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-stone-400">{rec.reason}</p>
          </motion.div>
        )
      })}
    </div>
  )
}

// ─── Section card wrapper ─────────────────────────────────────────────────────
function Section({ title, href, linkLabel, icon: Icon, children }: {
  title: string; href: string; linkLabel: string
  icon: React.ElementType; children: React.ReactNode
}) {
  return (
    <motion.section
      initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-30px" }}
      variants={inView}
      className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6"
    >
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon size={14} className="text-stone-400" />
          <h2 className="text-sm font-semibold text-stone-900">{title}</h2>
        </div>
        <Link href={href} className="flex items-center gap-0.5 text-xs text-stone-400 transition-colors hover:text-[#2D5B3F]">
          {linkLabel} <CaretRight size={11} />
        </Link>
      </div>
      {children}
    </motion.section>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function FarmDashboard() {
  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      <TopNav unread={3} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <DashboardHero />

        {/* Stat cards */}
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {STATS.map((s, i) => <StatCard key={s.label} stat={s} index={i} />)}
        </div>

        {/* Main + sidebar */}
        <div className="grid gap-5 lg:grid-cols-[1fr_310px]">
          <div className="space-y-5">
            <Section title="Последние события" href="/animals" linkLabel="Все животные" icon={CalendarCheck}>
              <EventTimeline />
            </Section>
            <Section title="Операции по полям" href="/fields" linkLabel="Все поля" icon={Leaf}>
              <FieldOperations />
            </Section>
          </div>

          <aside>
            <Section title="Рекомендации" href="/recommendations" linkLabel="Все" icon={Sparkle}>
              <RecList />
            </Section>
          </aside>
        </div>
      </main>
    </div>
  )
}
