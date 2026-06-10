/**
 * AgroWiki — Profile / Personal Cabinet
 * Stack: React/Next.js · Tailwind CSS · Framer Motion · @phosphor-icons/react
 *
 * npm install framer-motion @phosphor-icons/react
 */

"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import {
  User, ShieldCheck, Bell, Package, PawPrint, Rows,
  FileText, Star, ArrowUpRight, CaretDown, Leaf,
  CheckCircle, Pen,
} from "@phosphor-icons/react"

// ─── Types ────────────────────────────────────────────────────────────────────
interface OrderItem { title: string; quantity: number; price: number }
interface Order {
  id: number
  created_at: string
  delivery_method: string
  address: string
  total: number
  status: string
  items: OrderItem[]
}
interface Animal { id: number; identifier: string; name: string; species: string; breed?: string; status: string }
interface Field { id: number; name: string; area_ha: number; current_crop?: string; current_variety?: string; soil_type?: string }
interface Article { id: number; title: string; slug: string; status: string; updated_at: string }
interface Recommendation { id: number; title: string; target_type: string; priority: string; reason?: string; status: string; updated_at: string }

// ─── Status helpers ───────────────────────────────────────────────────────────
const STATUS_MAP: Record<string, { label: string; bg: string; text: string }> = {
  confirmed:  { label: "Подтверждён",   bg: "bg-sky-100",     text: "text-sky-700" },
  packed:     { label: "Собирается",    bg: "bg-amber-100",   text: "text-amber-700" },
  delivered:  { label: "Доставлен",     bg: "bg-emerald-100", text: "text-emerald-700" },
  cancelled:  { label: "Отменён",       bg: "bg-red-100",     text: "text-red-600" },
  lactation:  { label: "Лактация",      bg: "bg-emerald-100", text: "text-emerald-700" },
  dry:        { label: "Сухостой",      bg: "bg-amber-100",   text: "text-amber-700" },
  sick:       { label: "Болеет",        bg: "bg-red-100",     text: "text-red-600" },
  published:  { label: "Опубликовано",  bg: "bg-emerald-100", text: "text-emerald-700" },
  draft:      { label: "Черновик",      bg: "bg-amber-100",   text: "text-amber-700" },
  open:       { label: "Открыта",       bg: "bg-amber-100",   text: "text-amber-700" },
  accepted:   { label: "Принята",       bg: "bg-emerald-100", text: "text-emerald-700" },
  template:   { label: "Шаблон",        bg: "bg-stone-100",   text: "text-stone-600" },
}

function Badge({ status }: { status: string }) {
  const cfg = STATUS_MAP[status] ?? { label: status, bg: "bg-stone-100", text: "text-stone-500" }
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${cfg.bg} ${cfg.text}`}>
      {cfg.label}
    </span>
  )
}

// ─── Mock data ────────────────────────────────────────────────────────────────
const USER = {
  name: "Климов Андрей Петрович",
  email: "andrey@klimov.farm",
  phone: "+375 29 123-45-67",
  roles: ["user", "author"],
  is_active: true,
  email_verified_at: "10.01.2026",
  created_at: "10.01.2026",
  unreadNotifications: 2,
}

const ORDERS: Order[] = [
  {
    id: 101,
    created_at: "20.05.2026",
    delivery_method: "Самовывоз",
    address: "г. Брест, ул. Ленина 5",
    total: 480,
    status: "confirmed",
    items: [
      { title: "Комбикорм КК-60", quantity: 4, price: 96 },
      { title: "Ветпрепарат Бутафосфан", quantity: 2, price: 48 },
    ],
  },
  {
    id: 98,
    created_at: "10.05.2026",
    delivery_method: "Доставка",
    address: "д. Малые Луки",
    total: 1260,
    status: "delivered",
    items: [
      { title: "Семена озимой пшеницы ТОП-30", quantity: 60, price: 21 },
    ],
  },
]

const ANIMALS: Animal[] = [
  { id: 1, identifier: "БУ-001", name: "Зорька",    species: "КРС",   breed: "Голштин",     status: "lactation" },
  { id: 2, identifier: "БУ-003", name: "Буян",      species: "КРС",   breed: "Герефорд",    status: "sick" },
  { id: 3, identifier: "КЗ-012", name: "Майка",     species: "Коза",  breed: "Зааненская",  status: "lactation" },
]

const FIELDS: Field[] = [
  { id: 1, name: "Поле №1 (Озимая пшеница)", area_ha: 28.5, current_crop: "Озимая пшеница", current_variety: "Актёр",   soil_type: "Суглинок" },
  { id: 3, name: "Поле №3 (Ячмень)",         area_ha: 15.0, current_crop: "Ячмень",         current_variety: "Гонар",   soil_type: "Супесь" },
]

const ARTICLES: Article[] = [
  { id: 1, title: "Болезни КРС: профилактика и лечение", slug: "bolezni-krs", status: "published", updated_at: "12.04.2026" },
]

const RECS: Recommendation[] = [
  { id: 1, title: "Проверить вакцинацию КРС", target_type: "animal", priority: "high", reason: "Нет записей за последние 365 дней", status: "open", updated_at: "25.05.2026" },
  { id: 2, title: "Взвесить тёлку Майку",    target_type: "animal", priority: "medium", status: "open", updated_at: "24.05.2026" },
]

// ─── Sub-components ───────────────────────────────────────────────────────────
function TopNav() {
  return (
    <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/80 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2D5B3F]">
            <Leaf size={13} weight="fill" className="text-white" />
          </span>
          <span className="text-sm font-semibold tracking-tight text-stone-900">AgroWiki</span>
        </Link>
        <nav className="hidden items-center gap-0.5 sm:flex">
          {[
            { label: "Дэшборд", href: "/dashboard" },
            { label: "Животные", href: "/animals" },
            { label: "Поля", href: "/fields" },
            { label: "Профиль", href: "/profile", active: true },
          ].map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                l.active
                  ? "bg-stone-100 font-medium text-stone-900"
                  : "text-stone-500 hover:bg-stone-50 hover:text-stone-700"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}

function UserDataCard({ onEdit }: { onEdit: () => void }) {
  return (
    <section className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-stone-900">
          <User size={14} className="text-stone-400" />
          Мои данные
        </h2>
        <button
          onClick={onEdit}
          className="flex items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-600 transition-all hover:border-stone-300 hover:bg-stone-50"
        >
          <Pen size={11} />
          Изменить
        </button>
      </div>
      <dl className="space-y-0">
        {[
          { label: "Имя",          value: USER.name },
          { label: "Email",        value: USER.email, extra: USER.email_verified_at ? (
            <span className="ml-1.5 inline-flex items-center gap-0.5 text-[10px] text-emerald-600">
              <CheckCircle size={10} weight="fill" /> подтверждён
            </span>
          ) : null },
          { label: "Телефон",      value: USER.phone },
          { label: "Роли",         value: USER.roles.join(", ") },
          { label: "Статус",       value: USER.is_active ? "Активен" : "Заблокирован" },
          { label: "Регистрация",  value: USER.created_at },
        ].map((row) => (
          <div
            key={row.label}
            className="flex items-baseline justify-between gap-4 border-b border-stone-50 py-2.5 last:border-0"
          >
            <dt className="flex-shrink-0 text-xs text-stone-400">{row.label}</dt>
            <dd className="flex items-center text-right text-xs font-medium text-stone-700">
              {row.value}
              {row.extra}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function SecurityCard() {
  return (
    <section className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
      <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-stone-900">
        <ShieldCheck size={14} className="text-stone-400" />
        Безопасность
      </h2>
      <form className="space-y-3">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-stone-700">Текущий пароль</label>
          <input
            type="password"
            autoComplete="current-password"
            required
            className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-stone-800 transition-colors focus:border-[#2D5B3F] focus:outline-none focus:ring-2 focus:ring-[#2D5B3F]/20"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-stone-700">Новый пароль</label>
            <input
              type="password"
              autoComplete="new-password"
              required
              className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-stone-800 transition-colors focus:border-[#2D5B3F] focus:outline-none focus:ring-2 focus:ring-[#2D5B3F]/20"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-stone-700">Повтор</label>
            <input
              type="password"
              autoComplete="new-password"
              required
              className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-stone-800 transition-colors focus:border-[#2D5B3F] focus:outline-none focus:ring-2 focus:ring-[#2D5B3F]/20"
            />
          </div>
        </div>
        <div className="pt-1">
          <button
            type="submit"
            className="rounded-lg bg-[#2D5B3F] px-4 py-2 text-sm font-medium text-white transition-all hover:bg-[#234930] active:scale-[0.98]"
          >
            Сменить пароль
          </button>
        </div>
      </form>
    </section>
  )
}

function OrdersTable() {
  const [expanded, setExpanded] = useState<number | null>(null)

  if (ORDERS.length === 0) {
    return (
      <div className="py-10 text-center text-sm text-stone-400">
        Заказов пока нет.{" "}
        <Link href="/store" className="text-[#2D5B3F] hover:underline">Перейти в магазин</Link>
      </div>
    )
  }

  return (
    <div className="divide-y divide-stone-100">
      {ORDERS.map((order) => (
        <div key={order.id}>
          <button
            onClick={() => setExpanded(expanded === order.id ? null : order.id)}
            className="flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-stone-50/60 sm:px-6"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                <span className="text-sm font-semibold text-stone-900">№{order.id}</span>
                <span className="text-xs text-stone-400">{order.created_at}</span>
              </div>
              <p className="mt-0.5 truncate text-xs text-stone-500">
                {order.delivery_method} · {order.address}
              </p>
            </div>
            <div className="flex flex-shrink-0 items-center gap-3">
              <span className="hidden text-sm font-semibold tabular-nums text-stone-900 sm:block">
                {order.total.toLocaleString("ru-RU")} BYN
              </span>
              <Badge status={order.status} />
              <motion.div animate={{ rotate: expanded === order.id ? 180 : 0 }} transition={{ duration: 0.2 }}>
                <CaretDown size={13} className="text-stone-300" />
              </motion.div>
            </div>
          </button>

          <AnimatePresence>
            {expanded === order.id && (
              <motion.div
                initial={{ height: 0, opacity: 0.7 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="border-t border-stone-100 bg-stone-50/60 px-5 py-4 sm:px-6">
                  <div className="space-y-2">
                    {order.items.map((item, i) => (
                      <div key={i} className="flex items-center justify-between gap-4">
                        <span className="text-sm text-stone-700">{item.title}</span>
                        <span className="flex-shrink-0 tabular-nums text-xs text-stone-500">
                          {item.quantity} × {item.price} BYN
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-stone-200 pt-3">
                    <span className="text-xs font-medium text-stone-400">Итого</span>
                    <span className="text-sm font-semibold tabular-nums text-stone-900">
                      {order.total.toLocaleString("ru-RU")} BYN
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  )
}

function TableSection<T extends { id: number }>({
  title,
  icon: Icon,
  allHref,
  items,
  empty,
  renderHead,
  renderRow,
}: {
  title: string
  icon: React.ElementType
  allHref: string
  items: T[]
  empty: string
  renderHead: () => React.ReactNode
  renderRow: (item: T) => React.ReactNode
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-stone-200 bg-white">
      <div className="flex items-center justify-between border-b border-stone-100 px-5 py-3.5">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-stone-900">
          <Icon size={14} className="text-stone-400" />
          {title}
        </h2>
        <Link href={allHref} className="text-xs text-[#2D5B3F] hover:underline">
          Все →
        </Link>
      </div>
      {items.length === 0 ? (
        <p className="px-5 py-6 text-sm text-stone-400">{empty}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-stone-100">{renderHead()}</tr>
            </thead>
            <tbody className="divide-y divide-stone-50">
              {items.map((item) => renderRow(item))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

const TH = ({ children, right }: { children: React.ReactNode; right?: boolean }) => (
  <th className={`px-5 py-2.5 text-[10px] font-semibold uppercase tracking-wide text-stone-400 ${right ? "text-right" : "text-left"}`}>
    {children}
  </th>
)

// ─── Edit modal ───────────────────────────────────────────────────────────────
function EditModal({ onClose }: { onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-stone-900">Редактирование профиля</h3>
          <button onClick={onClose} className="flex h-7 w-7 items-center justify-center rounded-lg text-stone-400 hover:bg-stone-100">
            ×
          </button>
        </div>
        <form className="space-y-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-stone-700">Имя</label>
            <input
              type="text"
              defaultValue={USER.name}
              required
              className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-stone-800 focus:border-[#2D5B3F] focus:outline-none focus:ring-2 focus:ring-[#2D5B3F]/20"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-stone-700">Телефон</label>
            <input
              type="tel"
              defaultValue={USER.phone}
              className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-stone-800 focus:border-[#2D5B3F] focus:outline-none focus:ring-2 focus:ring-[#2D5B3F]/20"
            />
          </div>
          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              className="rounded-lg bg-[#2D5B3F] px-4 py-2 text-sm font-medium text-white hover:bg-[#234930]"
            >
              Сохранить
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-stone-200 px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-50"
            >
              Отмена
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function ProfilePage() {
  const [editOpen, setEditOpen] = useState(false)

  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      <TopNav />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* Page header */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
          className="mb-7 flex flex-wrap items-end justify-between gap-4"
        >
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-stone-400">
              Личный кабинет
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-stone-900">{USER.name}</h1>
            <p className="mt-0.5 text-sm text-stone-500">
              Профиль, заказы, хозяйство и личные настройки.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/notifications"
              className="relative flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm font-medium text-stone-600 transition-all hover:border-stone-300 hover:shadow-sm"
            >
              <Bell size={14} />
              Уведомления
              {USER.unreadNotifications > 0 && (
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                  {USER.unreadNotifications}
                </span>
              )}
            </Link>
            <Link
              href="/dashboard"
              className="flex items-center gap-1.5 rounded-xl bg-stone-900 px-3.5 py-2 text-sm font-medium text-white transition-all hover:bg-stone-800 hover:shadow-md active:scale-[0.98]"
            >
              Учёт хозяйства
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </motion.div>

        {/* User data + Security */}
        <div className="mb-5 grid gap-4 sm:grid-cols-2">
          <UserDataCard onEdit={() => setEditOpen(true)} />
          <SecurityCard />
        </div>

        {/* Orders */}
        <section className="mb-5 overflow-hidden rounded-xl border border-stone-200 bg-white">
          <div className="flex items-center justify-between border-b border-stone-100 px-5 py-3.5 sm:px-6">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-semibold text-stone-900">
                <Package size={14} className="text-stone-400" />
                Мои заказы
              </h2>
              <p className="mt-0.5 text-xs text-stone-400">История оформленных заказов</p>
            </div>
          </div>
          <OrdersTable />
        </section>

        {/* Animals + Fields */}
        <div className="mb-5 grid gap-4 lg:grid-cols-2">
          <TableSection
            title="Мои животные"
            icon={PawPrint}
            allHref="/animals"
            items={ANIMALS}
            empty="Животных пока нет."
            renderHead={() => (
              <>
                <TH>ID / Кличка</TH>
                <TH>Вид</TH>
                <TH right>Статус</TH>
              </>
            )}
            renderRow={(a) => (
              <tr key={a.id} className="group transition-colors hover:bg-stone-50/60">
                <td className="px-5 py-3">
                  <Link href={`/animals/${a.id}`} className="group-hover:text-[#2D5B3F]">
                    <span className="block text-sm font-medium text-stone-800">
                      {a.identifier} · {a.name}
                    </span>
                  </Link>
                </td>
                <td className="px-5 py-3">
                  <span className="block text-xs text-stone-600">{a.species}</span>
                  {a.breed && <span className="block text-xs text-stone-400">{a.breed}</span>}
                </td>
                <td className="px-5 py-3 text-right">
                  <Badge status={a.status} />
                </td>
              </tr>
            )}
          />

          <TableSection
            title="Мои поля"
            icon={Rows}
            allHref="/fields"
            items={FIELDS}
            empty="Полей пока нет."
            renderHead={() => (
              <>
                <TH>Поле</TH>
                <TH>Культура</TH>
                <TH right>Почва</TH>
              </>
            )}
            renderRow={(f) => (
              <tr key={f.id} className="group transition-colors hover:bg-stone-50/60">
                <td className="px-5 py-3">
                  <Link href={`/fields/${f.id}`}>
                    <span className="block text-sm font-medium text-stone-800 group-hover:text-[#2D5B3F]">
                      {f.name}
                    </span>
                    <span className="block text-xs text-stone-400">{f.area_ha} га</span>
                  </Link>
                </td>
                <td className="px-5 py-3">
                  <span className="block text-xs text-stone-600">{f.current_crop ?? "—"}</span>
                  {f.current_variety && (
                    <span className="block text-xs text-stone-400">{f.current_variety}</span>
                  )}
                </td>
                <td className="px-5 py-3 text-right">
                  <span className="text-xs text-stone-500">{f.soil_type ?? "—"}</span>
                </td>
              </tr>
            )}
          />
        </div>

        {/* Materials */}
        <TableSection
          title="Мои материалы"
          icon={FileText}
          allHref="/wiki"
          items={ARTICLES}
          empty="Материалов пока нет."
          renderHead={() => (
            <>
              <TH>Тип</TH>
              <TH>Материал</TH>
              <TH>Статус</TH>
              <TH right>Дата</TH>
            </>
          )}
          renderRow={(a) => (
            <tr key={a.id} className="group transition-colors hover:bg-stone-50/60">
              <td className="px-5 py-3">
                <span className="rounded bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-stone-500">
                  Статья
                </span>
              </td>
              <td className="px-5 py-3">
                <Link
                  href={`/wiki/articles/${a.slug}`}
                  className="text-sm font-medium text-stone-800 hover:text-[#2D5B3F] hover:underline"
                >
                  {a.title}
                </Link>
              </td>
              <td className="px-5 py-3">
                <Badge status={a.status} />
              </td>
              <td className="px-5 py-3 text-right text-xs tabular-nums text-stone-400">
                {a.updated_at}
              </td>
            </tr>
          )}
        />

        {/* Recommendations (after materials) */}
        {RECS.length > 0 && (
          <section className="mt-5 overflow-hidden rounded-xl border border-stone-200 bg-white">
            <div className="flex items-center justify-between border-b border-stone-100 px-5 py-3.5 sm:px-6">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-stone-900">
                <Star size={14} className="text-stone-400" />
                Мои рекомендации
              </h2>
              <Link href="/recommendations" className="text-xs text-[#2D5B3F] hover:underline">
                Все →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-stone-100">
                    <TH>Название</TH>
                    <TH>Тип</TH>
                    <TH>Статус</TH>
                    <TH right>Дата</TH>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-50">
                  {RECS.map((r) => (
                    <tr key={r.id} className="group transition-colors hover:bg-stone-50/60">
                      <td className="px-5 py-3">
                        <p className="text-sm font-medium text-stone-800">{r.title}</p>
                        {r.reason && (
                          <p className="mt-0.5 text-xs text-stone-400">{r.reason}</p>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <span className="text-xs capitalize text-stone-500">
                          {r.target_type === "animal" ? "Животное" : "Поле"}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <Badge status={r.status} />
                      </td>
                      <td className="px-5 py-3 text-right text-xs tabular-nums text-stone-400">
                        {r.updated_at}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>

      {/* Edit modal */}
      <AnimatePresence>
        {editOpen && <EditModal onClose={() => setEditOpen(false)} />}
      </AnimatePresence>
    </div>
  )
}
