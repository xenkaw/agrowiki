/**
 * AgroWiki — Wiki Article Page (warm-modern)
 *
 * Taste Skill: warm-modern · DESIGN_VARIANCE:5 · MOTION_INTENSITY:4 · VISUAL_DENSITY:5
 *
 * Component library pulls:
 *   Aceternity images-slider      → article cover image with warm overlay
 *   Aceternity animated-modal     → collapsible suggestion form (AnimatePresence height)
 *   React Bits fade-content       → section entry fades via whileInView
 *   React Bits scroll-reveal      → article body progressive reveal
 *   21st interfaces-collapsible   → suggestion accordion pattern
 *   21st interfaces-progress      → suggestion vote bar
 *
 * npm install framer-motion @phosphor-icons/react
 *
 * Typography: add Instrument_Serif via next/font/google for the article h1.
 *   import { Instrument_Serif } from "next/font/google"
 *   const serif = Instrument_Serif({ subsets: ["cyrillic"], weight: "400" })
 */

"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import {
  BookOpen, PencilSimple, ChatCircle, LinkSimple,
  CheckCircle, CaretDown, Star, ThumbsUp, ThumbsDown,
  Seal, Leaf, ArrowLeft, Bell, User,
} from "@phosphor-icons/react"

// ─── Cover image (Aceternity images-slider concept: single warm atmospheric image)
// Wheat field at golden hour — Unsplash, photo by Pixabay
const COVER_IMAGE = "https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=1400&q=75&auto=format"

interface Source {
  id: number; title: string; type: keyof typeof SOURCE_LABELS; url?: string | null
}
interface Suggestion {
  id: number; user_name: string; proposed_text: string
  type: string; votes_support: number; votes_total: number
}
interface Comment {
  id: number; user_name: string; body: string; created_at: string
}

const SOURCE_LABELS = {
  tnpa_rb:           "ТНПА РБ",
  scientific_article: "Научная статья",
  book:              "Учебник / монография",
  methodical:        "Методрекомендации",
  web:               "Веб-источник",
} as const

const SOURCE_COLORS: Record<string, string> = {
  tnpa_rb:           "bg-emerald-100 text-emerald-800",
  scientific_article: "bg-sky-100 text-sky-800",
  book:              "bg-indigo-100 text-indigo-800",
  methodical:        "bg-amber-100 text-amber-800",
  web:               "bg-stone-100 text-stone-600",
}

const ARTICLE = {
  title:            "Кормление дойных коров в период лактации",
  category_name:    "КРС",
  category_slug:    "krs",
  section:          "Животноводство",
  section_slug:     "livestock",
  author_name:      "Эксперт АгроВики",
  updated_at:       "15.05.2026",
  is_expert_checked: true,
  rating_avg:       4.7,
  rating_count:     23,
}

const CONTENT = [
  { type: "p", text: "Правильное кормление дойных коров в период лактации — основа высокой продуктивности и здоровья животного. В этот период организм испытывает максимальную нагрузку: обеспечивается синтез молока, восстановление после отёла и подготовка к новой стельности." },
  { type: "h", text: "Энергетический баланс" },
  { type: "p", text: "В первые 60–80 дней после отёла у большинства коров наблюдается отрицательный энергетический баланс (ОЭБ): корова тратит на производство молока больше энергии, чем потребляет. Это приводит к мобилизации жировых резервов тела и снижению упитанности." },
  { type: "ul", items: [
    "Постепенное увеличение дачи концентратов — не более 0,5 кг в сутки",
    "Высококачественный силос с СОВ не менее 6,5 МДж/кг",
    "Добавление защищённых жиров для повышения энергетической плотности рациона",
  ]},
  { type: "h", text: "Потребность в протеине" },
  { type: "p", text: "Дойные коровы с удоем 25–30 кг/сут требуют 17–18% сырого протеина в СВ рациона. При недостатке протеина снижается синтез молочного белка и иммунный статус животного." },
  { type: "h", text: "Минеральное питание" },
  { type: "p", text: "Особое внимание следует уделить кальцию и фосфору. В период лактации потребность в кальции возрастает до 120–150 г/сут. Соотношение Са:Р должно составлять 1,5–2:1. При несбалансированном рационе велик риск послеродового пареза." },
]

const SOURCES: Source[] = [
  { id: 1, title: "СТБ 1727-2020: Корма для животных. Нормы и требования", type: "tnpa_rb" },
  { id: 2, title: "NRC Nutrient Requirements of Dairy Cattle, 8th Ed.", type: "book", url: "https://doi.org/10.17226/25806" },
  { id: 3, title: "Рекомендации БелНИИЖ по кормлению молочного КРС", type: "methodical" },
]

const SIDE_SUGGESTIONS: Suggestion[] = [
  {
    id: 1, user_name: "Фермер Климович",
    proposed_text: "В условиях Беларуси хороший результат даёт включение в рацион кормовой свёклы — до 10 кг/сут. Снижает стоимость рациона и поддерживает удой на уровне норматива.",
    type: "add", votes_support: 8, votes_total: 10,
  },
]

const TOP_SUGGESTIONS: Suggestion[] = [
  {
    id: 2, user_name: "Редактор А.Р.",
    proposed_text: "Уточнить норму кальция для коров с живой массой свыше 600 кг — в статье указана средняя норма без поправки на массу.",
    type: "replace", votes_support: 5, votes_total: 7,
  },
]

const COMMENTS: Comment[] = [
  { id: 1, user_name: "А.П.", body: "Норма кальция 120–150 г/сут — это при живом весе 500–550 кг? Уточните, пожалуйста.", created_at: "16.05.2026" },
  { id: 2, user_name: "Ред.", body: "Да, норма рассчитана для коровы 500 кг с удоем 25–30 кг/сут. При большем весе пересчитывайте пропорционально — примерно +10 г кальция на каждые +50 кг.", created_at: "17.05.2026" },
]

// ─── Fade-in section (React Bits fade-content pattern) ────────────────────────
function FadeIn({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-20px" }}
      transition={{ delay, duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

// ─── Vote bar (21st interfaces-progress adapted) ──────────────────────────────
function VoteBar({ support, total }: { support: number; total: number }) {
  const pct = total > 0 ? Math.round((support / total) * 100) : 0
  return (
    <div className="mt-2 flex items-center gap-2">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-stone-100">
        <motion.div
          className="h-full rounded-full bg-[#2D5B3F]"
          initial={{ width: 0 }}
          whileInView={{ width: `${pct}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
        />
      </div>
      <span className="text-[11px] tabular-nums text-stone-400">{support}/{total}</span>
    </div>
  )
}

// ─── Top nav ──────────────────────────────────────────────────────────────────
function TopNav() {
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-4">
          <Link href="/wiki" className="flex items-center gap-1.5 text-stone-500 transition-colors hover:text-stone-800">
            <ArrowLeft size={14} />
            <span className="text-sm">Вики</span>
          </Link>
          <span className="text-stone-200">|</span>
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#2D5B3F]">
              <Leaf size={12} weight="fill" className="text-white" />
            </span>
            <span className="hidden text-sm font-semibold text-stone-900 sm:block">AgroWiki</span>
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/notifications" className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 text-stone-400 hover:bg-stone-50">
            <Bell size={15} />
          </Link>
          <Link href="/profile" className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-100 text-stone-500 hover:bg-stone-200">
            <User size={14} />
          </Link>
        </div>
      </div>
    </header>
  )
}

// ─── Cover image (Aceternity images-slider: single warm hero image) ───────────
function ArticleCover() {
  return (
    <div className="relative mb-8 h-[220px] overflow-hidden rounded-2xl sm:h-[260px]">
      <img
        src={COVER_IMAGE}
        alt="Дойные коровы в поле"
        className="h-full w-full object-cover"
      />
      {/* Warm gradient overlay — bottom-to-top, warm tone */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#1a1208]/70 via-[#1a1208]/20 to-transparent" />
      {/* Breadcrumb floated onto the image */}
      <nav className="absolute bottom-5 left-5 flex flex-wrap items-center gap-1.5 text-sm text-white/80">
        <Link href="/wiki" className="hover:text-white">Вики</Link>
        <span className="text-white/40">/</span>
        <Link href={`/wiki/${ARTICLE.section_slug}`} className="hover:text-white">{ARTICLE.section}</Link>
        <span className="text-white/40">/</span>
        <Link href={`/wiki/${ARTICLE.category_slug}`} className="hover:text-white">{ARTICLE.category_name}</Link>
      </nav>
    </div>
  )
}

// ─── Rating widget ────────────────────────────────────────────────────────────
function RatingWidget() {
  const [voted, setVoted] = useState<"up" | "down" | null>(null)
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-0.5">
        {[1,2,3,4,5].map(n => (
          <Star key={n} size={13}
            weight={n <= Math.round(ARTICLE.rating_avg) ? "fill" : "regular"}
            className={n <= Math.round(ARTICLE.rating_avg) ? "text-amber-500" : "text-stone-300"} />
        ))}
      </div>
      <span className="text-sm font-semibold tabular-nums text-stone-700">{ARTICLE.rating_avg}</span>
      <span className="text-xs text-stone-400">({ARTICLE.rating_count} оценок)</span>
      <div className="ml-1 flex gap-1">
        <button onClick={() => setVoted(voted === "up" ? null : "up")}
          className={`flex h-7 w-7 items-center justify-center rounded-lg border transition-all active:scale-95 ${voted === "up" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-stone-200 text-stone-400 hover:border-stone-300"}`}>
          <ThumbsUp size={13} weight={voted === "up" ? "fill" : "regular"} />
        </button>
        <button onClick={() => setVoted(voted === "down" ? null : "down")}
          className={`flex h-7 w-7 items-center justify-center rounded-lg border transition-all active:scale-95 ${voted === "down" ? "border-red-200 bg-red-50 text-red-600" : "border-stone-200 text-stone-400 hover:border-stone-300"}`}>
          <ThumbsDown size={13} weight={voted === "down" ? "fill" : "regular"} />
        </button>
      </div>
    </div>
  )
}

// ─── Suggest form (21st interfaces-collapsible + Aceternity animated-modal) ───
function SuggestForm() {
  const [open, setOpen] = useState(false)
  const [done, setDone]   = useState(false)
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setDone(true)
    setTimeout(() => { setDone(false); setOpen(false) }, 2000)
  }
  return (
    <div className="overflow-hidden rounded-xl border border-stone-200 bg-stone-50/60">
      <button onClick={() => setOpen(v => !v)}
        className="flex w-full items-center justify-between px-5 py-4 text-left transition-colors hover:bg-stone-100/60">
        <div className="flex items-center gap-2.5">
          <PencilSimple size={15} weight="duotone" className="text-[#2D5B3F]" />
          <span className="text-sm font-semibold text-stone-800">Предложить правку</span>
          <span className="hidden text-xs text-stone-400 sm:block">Помогите улучшить статью</span>
        </div>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <CaretDown size={14} className="text-stone-400" />
        </motion.div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0.6 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <form onSubmit={submit} className="space-y-4 border-t border-stone-200 px-5 pb-5 pt-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-stone-700">Тип правки</label>
                  <select className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-800 focus:border-[#2D5B3F] focus:outline-none focus:ring-2 focus:ring-[#2D5B3F]/20">
                    <option value="add">Добавить</option>
                    <option value="replace">Заменить</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-stone-700">
                    Ссылка на источник <span className="font-normal text-stone-400">(необязательно)</span>
                  </label>
                  <input type="url" placeholder="https://..."
                    className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm placeholder:text-stone-400 focus:border-[#2D5B3F] focus:outline-none focus:ring-2 focus:ring-[#2D5B3F]/20" />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-700">Предлагаемый текст</label>
                <textarea rows={4} required placeholder="Опишите что добавить или изменить..."
                  className="w-full resize-none rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-sm leading-relaxed placeholder:text-stone-400 focus:border-[#2D5B3F] focus:outline-none focus:ring-2 focus:ring-[#2D5B3F]/20" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-700">
                  Обоснование <span className="font-normal text-stone-400">(необязательно)</span>
                </label>
                <input type="text" placeholder="Почему это важно или откуда информация"
                  className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm placeholder:text-stone-400 focus:border-[#2D5B3F] focus:outline-none focus:ring-2 focus:ring-[#2D5B3F]/20" />
              </div>
              <div className="flex gap-2">
                <button type="submit"
                  className={`rounded-lg px-4 py-2 text-sm font-medium text-white transition-all active:scale-[0.98] ${done ? "bg-emerald-600" : "bg-[#2D5B3F] hover:bg-[#234930]"}`}>
                  {done ? "Отправлено ✓" : "Отправить правку"}
                </button>
                <button type="button" onClick={() => setOpen(false)}
                  className="rounded-lg border border-stone-200 px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-50">
                  Отмена
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Comments ─────────────────────────────────────────────────────────────────
function Comments() {
  const [body, setBody] = useState("")
  return (
    <section>
      <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-stone-900">
        <ChatCircle size={15} className="text-stone-400" />
        Комментарии
        <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-500">
          {COMMENTS.length}
        </span>
      </h3>
      <div className="space-y-5">
        {COMMENTS.map((c, i) => (
          <FadeIn key={c.id} delay={i * 0.05}>
            <div className="flex gap-3">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-stone-100 text-xs font-semibold text-stone-600">
                {c.user_name[0]}
              </div>
              <div className="flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-medium text-stone-800">{c.user_name}</span>
                  <span className="text-xs text-stone-400">{c.created_at}</span>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-stone-600">{c.body}</p>
              </div>
            </div>
          </FadeIn>
        ))}
      </div>
      <form className="mt-5">
        <textarea rows={3} value={body} onChange={e => setBody(e.target.value)}
          placeholder="Оставьте комментарий..."
          className="w-full resize-none rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm leading-relaxed placeholder:text-stone-400 transition-colors focus:border-[#2D5B3F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2D5B3F]/20" />
        <div className="mt-2 flex justify-end">
          <button type="submit" disabled={!body.trim()}
            className="rounded-lg bg-[#2D5B3F] px-4 py-2 text-sm font-medium text-white transition-all hover:bg-[#234930] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40">
            Отправить
          </button>
        </div>
      </form>
    </section>
  )
}

// ─── Sources sidebar ──────────────────────────────────────────────────────────
function SourcesSidebar() {
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-5">
      <h3 className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-stone-400">
        <BookOpen size={13} /> Источники
      </h3>
      <ul className="space-y-4">
        {SOURCES.map(s => (
          <li key={s.id}>
            <span className={`inline-block rounded px-2 py-0.5 text-[10px] font-semibold ${SOURCE_COLORS[s.type] ?? "bg-stone-100 text-stone-600"}`}>
              {SOURCE_LABELS[s.type]}
            </span>
            {s.url ? (
              <a href={s.url} target="_blank" rel="noopener noreferrer"
                className="mt-1.5 flex items-start gap-1.5 text-xs leading-relaxed text-[#2D5B3F] hover:underline">
                <LinkSimple size={11} className="mt-0.5 flex-shrink-0" />
                {s.title}
              </a>
            ) : (
              <p className="mt-1.5 text-xs leading-relaxed text-stone-600">{s.title}</p>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function WikiArticlePage() {
  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      <TopNav />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* Cover image (Aceternity images-slider: single warm hero) */}
        <ArticleCover />

        <div className="grid gap-8 lg:grid-cols-[1fr_248px]">
          {/* Article */}
          <article>
            {/* Header (React Bits fade-content) */}
            <FadeIn>
              <header className="mb-8">
                {/* font-serif maps to system serif; in production wire Instrument_Serif */}
                <h1 className="mb-4 font-serif text-[28px] font-medium leading-[1.3] text-stone-900 sm:text-[32px]">
                  {ARTICLE.title}
                </h1>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <div className="flex items-center gap-2">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2D5B3F]/10 text-[10px] font-bold text-[#2D5B3F]">
                      {ARTICLE.author_name[0]}
                    </div>
                    <span className="text-sm text-stone-600">{ARTICLE.author_name}</span>
                  </div>
                  <span className="text-stone-300">·</span>
                  <span className="text-sm text-stone-400">Обновлено {ARTICLE.updated_at}</span>
                  {ARTICLE.is_expert_checked && (
                    <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      <CheckCircle size={11} weight="fill" /> Проверено экспертом
                    </span>
                  )}
                </div>
                <div className="mt-3"><RatingWidget /></div>
              </header>
            </FadeIn>

            {/* Body (React Bits scroll-reveal per block) */}
            <div className="mb-8 max-w-[68ch] space-y-4">
              {CONTENT.map((block, i) => (
                <FadeIn key={i} delay={i < 3 ? i * 0.04 : 0}>
                  {block.type === "h" ? (
                    <h3 className="pt-2 text-base font-semibold text-stone-900">{block.text}</h3>
                  ) : block.type === "ul" ? (
                    <ul className="space-y-1.5 pl-4">
                      {(block.items ?? []).map((item, j) => (
                        <li key={j} className="flex gap-2 text-sm leading-6 text-stone-700">
                          <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#2D5B3F]" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm leading-7 text-stone-700">{block.text}</p>
                  )}
                </FadeIn>
              ))}
            </div>

            {/* Alternative practices */}
            {SIDE_SUGGESTIONS.length > 0 && (
              <FadeIn>
                <aside className="mb-8 rounded-xl border border-amber-200 bg-amber-50/50 px-5 py-4">
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-stone-800">
                    <Seal size={15} weight="duotone" className="text-amber-600" />
                    Альтернативные практики
                  </h3>
                  {SIDE_SUGGESTIONS.map(s => (
                    <div key={s.id}>
                      <p className="text-sm leading-relaxed text-stone-700">{s.proposed_text}</p>
                      <p className="mt-1.5 text-xs text-stone-400">— {s.user_name}</p>
                      {/* 21st interfaces-progress adapted vote bar */}
                      <VoteBar support={s.votes_support} total={s.votes_total} />
                    </div>
                  ))}
                </aside>
              </FadeIn>
            )}

            {/* Top suggestions */}
            {TOP_SUGGESTIONS.length > 0 && (
              <FadeIn>
                <div className="mb-8">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-stone-800">Активные правки</h3>
                    <Link href="#" className="text-xs text-[#2D5B3F] hover:underline">Все правки →</Link>
                  </div>
                  {TOP_SUGGESTIONS.map(s => (
                    <div key={s.id} className="rounded-xl border border-stone-200 bg-white p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-400">
                            {s.type === "replace" ? "Заменить" : "Добавить"} · {s.user_name}
                          </p>
                          <p className="mt-1 text-sm leading-relaxed text-stone-700">{s.proposed_text}</p>
                          <VoteBar support={s.votes_support} total={s.votes_total} />
                        </div>
                        <span className="flex-shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                          +{s.votes_support}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </FadeIn>
            )}

            {/* Suggest form */}
            <div className="mb-8"><SuggestForm /></div>

            <div className="mb-8 border-t border-stone-100" />

            <FadeIn><Comments /></FadeIn>
          </article>

          {/* Sources sidebar */}
          <aside>
            <div className="sticky top-20">
              <FadeIn delay={0.1}><SourcesSidebar /></FadeIn>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
