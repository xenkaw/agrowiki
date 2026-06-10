"use client";
/**
 * AgroWiki — Product Card (Screen 11)
 * Image gallery, name/price/stock, description, specs, add-to-cart, recommended products
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const TOKEN = {
  greenDark: "#4A7C59", greenMid: "#6B9E78", amber: "#D4A017", amberLight: "#E8C547",
  beige: "#F5F0E8", beigeDeep: "#EDE8DF", brown: "#3D2B1F", brownLight: "#6B4C3B",
  surface: "#FFFFFF", pageBg: "#FAFAF7", muted: "#7C7269",
};

const IMAGES = [
  "https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=700&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=700&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=700&q=80&auto=format&fit=crop",
];

const SPECS = [
  { label: "Действующее вещество", value: "Мочевина, 46% N" },
  { label: "Фасовка", value: "25 кг (мешок)" },
  { label: "Производитель", value: "«ГродноАзот», Беларусь" },
  { label: "ГОСТ / ТУ", value: "ГОСТ 2081-2010" },
  { label: "Срок хранения", value: "24 месяца" },
  { label: "Условия хранения", value: "Сухое место, t до +30°C" },
];

const RECOMMENDED = [
  { id: 2, name: "Аммофос NP 12:52, 25 кг", price: 38.00, image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=300&q=75&auto=format&fit=crop", category: "Удобрения" },
  { id: 5, name: "Комбикорм для КРС «Стандарт», 40 кг", price: 32.00, image: "https://images.unsplash.com/photo-1546483875-ad9014c88eba?w=300&q=75&auto=format&fit=crop", category: "Корма" },
  { id: 3, name: "Глифосат 36%, 5 л", price: 24.90, image: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=300&q=75&auto=format&fit=crop", category: "СЗР" },
];

function StarRating({ rating, reviews }: { rating: number; reviews: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex gap-0.5">
        {[1,2,3,4,5].map(s => (
          <svg key={s} width="14" height="14" viewBox="0 0 24 24" fill={s <= Math.round(rating) ? TOKEN.amber : "none"} stroke={TOKEN.amber} strokeWidth="2">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.86L12 17.77l-6.18 3.26 1.18-6.86-5-4.87 6.91-1.01z"/>
          </svg>
        ))}
      </div>
      <span className="text-sm" style={{ color: TOKEN.muted }}>{rating} ({reviews} отзывов)</span>
    </div>
  );
}

export default function ProductCard() {
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);
  const [activeTab, setActiveTab] = useState<"desc" | "specs">("desc");

  const handleAddToCart = () => {
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2500);
  };

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", background: TOKEN.pageBg, minHeight: "100vh" }}>
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-10">

        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-sm mb-8" style={{ color: TOKEN.muted }}>
          {["Главная", "Магазин", "Удобрения", "Карбамид (мочевина) 46%"].map((c, i, arr) => (
            <React.Fragment key={c}>
              {i < arr.length - 1 ? (
                <>
                  <a href="#" style={{ color: TOKEN.brownLight }}>{c}</a>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6"/></svg>
                </>
              ) : <span>{c}</span>}
            </React.Fragment>
          ))}
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* ── Gallery ── */}
          <div>
            <div className="rounded-2xl overflow-hidden mb-3" style={{ height: 420, background: TOKEN.beige }}>
              <AnimatePresence mode="wait">
                <motion.img key={activeImg}
                  initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
                  src={IMAGES[activeImg]} alt="Карбамид"
                  className="w-full h-full object-cover"
                />
              </AnimatePresence>
            </div>
            <div className="flex gap-3">
              {IMAGES.map((img, i) => (
                <button key={i} onClick={() => setActiveImg(i)}
                  className="w-20 h-20 rounded-xl overflow-hidden border-2 transition-all"
                  style={{ borderColor: activeImg === i ? TOKEN.greenDark : "transparent" }}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* ── Info ── */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ background: `${TOKEN.greenDark}15`, color: TOKEN.greenDark }}>Удобрения</span>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ background: `${TOKEN.greenDark}15`, color: TOKEN.greenDark }}>В наличии</span>
            </div>
            <h1 className="text-3xl font-bold mb-3" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>
              Карбамид (мочевина) 46% N, 25 кг
            </h1>

            <StarRating rating={4.8} reviews={124} />

            <div className="flex items-baseline gap-3 mt-5 mb-6">
              <span className="text-4xl font-bold" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>42.50 руб.</span>
              <span className="text-xl line-through" style={{ color: TOKEN.muted }}>48.00</span>
              <span className="px-2 py-0.5 rounded text-xs font-bold" style={{ background: "#FFECEC", color: "#D04040" }}>-12%</span>
            </div>

            <p className="text-base leading-relaxed mb-6" style={{ color: TOKEN.brownLight }}>
              Азотное удобрение с высоким содержанием азота (46% N). Подходит для подкормки зерновых, кормовых трав и овощей. Производство Беларусь, ГОСТ 2081-2010.
            </p>

            {/* Supplier */}
            <div className="flex items-center gap-3 p-4 rounded-xl mb-6" style={{ background: TOKEN.beige }}>
              <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-sm" style={{ background: TOKEN.greenDark }}>А</div>
              <div>
                <p className="text-sm font-semibold" style={{ color: TOKEN.brown }}>АгроХим Беларусь</p>
                <p className="text-xs" style={{ color: TOKEN.muted }}>Проверенный поставщик · Минск</p>
              </div>
              <a href="#" className="ml-auto text-xs font-semibold" style={{ color: TOKEN.greenDark }}>Все товары →</a>
            </div>

            {/* Quantity + Add to cart */}
            <div className="flex items-center gap-4 mb-5">
              <div className="flex items-center border rounded-xl overflow-hidden" style={{ borderColor: TOKEN.beigeDeep }}>
                <button onClick={() => setQty(q => Math.max(1, q - 1))} className="px-4 py-2.5 text-lg font-medium transition-colors" style={{ color: TOKEN.brown }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = TOKEN.beigeDeep; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                >−</button>
                <span className="px-4 py-2.5 text-sm font-semibold min-w-[40px] text-center" style={{ color: TOKEN.brown }}>{qty}</span>
                <button onClick={() => setQty(q => q + 1)} className="px-4 py-2.5 text-lg font-medium transition-colors" style={{ color: TOKEN.brown }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = TOKEN.beigeDeep; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                >+</button>
              </div>

              <button onClick={handleAddToCart}
                className="flex-1 py-3 rounded-xl text-white font-semibold text-sm transition-all flex items-center justify-center gap-2"
                style={{ background: addedToCart ? TOKEN.greenMid : TOKEN.greenDark }}
                onMouseEnter={e => { if (!addedToCart) (e.currentTarget as HTMLElement).style.background = "#3a6347"; }}
                onMouseLeave={e => { if (!addedToCart) (e.currentTarget as HTMLElement).style.background = TOKEN.greenDark; }}
              >
                {addedToCart ? (
                  <><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>Добавлено!</>
                ) : (
                  <><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>В корзину · {(42.50 * qty).toFixed(2)} руб.</>
                )}
              </button>
            </div>

            {/* Delivery */}
            <div className="space-y-2">
              {[
                { icon: "🚚", text: "Доставка по Беларуси 2–3 дня" },
                { icon: "🏪", text: "Самовывоз из точек выдачи" },
                { icon: "💳", text: "Оплата картой, по счёту, наличными" },
              ].map(d => (
                <div key={d.icon} className="flex items-center gap-2 text-xs" style={{ color: TOKEN.muted }}>
                  <span>{d.icon}</span> {d.text}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs: description / specs */}
        <div className="mb-12">
          <div className="flex gap-1 p-1 rounded-xl mb-6 max-w-md" style={{ background: TOKEN.beigeDeep }}>
            {[{ key: "desc", label: "Описание" }, { key: "specs", label: "Характеристики" }].map(t => (
              <button key={t.key} onClick={() => setActiveTab(t.key as any)}
                className="flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all"
                style={{ background: activeTab === t.key ? TOKEN.surface : "transparent", color: activeTab === t.key ? TOKEN.brown : TOKEN.muted }}
              >
                {t.label}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {activeTab === "desc" ? (
              <motion.div key="desc" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
                className="max-w-3xl space-y-4 text-base leading-relaxed" style={{ color: TOKEN.brownLight }}
              >
                <p>Карбамид (мочевина) — концентрированное азотное удобрение, содержащее 46% азота в амидной форме. При внесении в почву быстро гидролизуется до аммония, доступного растениям.</p>
                <p>Применяется под все сельскохозяйственные культуры: зерновые, технические, картофель, кормовые травы. Особенно эффективен для подкормок в период вегетации.</p>
                <p><strong>Преимущества:</strong> высокая концентрация N, хорошая растворимость, пригодность для листовых подкормок, меньший риск ожогов по сравнению с нитратами при правильном применении.</p>
              </motion.div>
            ) : (
              <motion.div key="specs" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                <div className="rounded-2xl overflow-hidden border max-w-2xl" style={{ borderColor: TOKEN.beigeDeep }}>
                  {SPECS.map((s, i) => (
                    <div key={s.label} className="flex border-b last:border-0" style={{ borderColor: TOKEN.beigeDeep, background: i % 2 === 0 ? TOKEN.surface : TOKEN.pageBg }}>
                      <div className="px-5 py-3.5 w-48 flex-shrink-0 text-sm font-semibold" style={{ color: TOKEN.muted }}>{s.label}</div>
                      <div className="px-5 py-3.5 text-sm" style={{ color: TOKEN.brown }}>{s.value}</div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Recommended */}
        <div>
          <h2 className="text-2xl font-bold mb-2" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>
            Рекомендовано для вашего хозяйства
          </h2>
          <p className="text-sm mb-6" style={{ color: TOKEN.muted }}>Подобрано на основе вашего профиля хозяйства (КРС, озимая пшеница).</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {RECOMMENDED.map(p => (
              <a key={p.id} href={`/store/${p.id}`}
                className="rounded-2xl border overflow-hidden group transition-all duration-300"
                style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep, textDecoration: "none" }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.boxShadow = "0 12px 40px rgba(61,43,31,0.1)"; (e.currentTarget as HTMLElement).style.transform = "translateY(-3px)"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = "none"; (e.currentTarget as HTMLElement).style.transform = "none"; }}
              >
                <div className="h-36 overflow-hidden">
                  <img src={p.image} alt={p.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div className="p-4">
                  <span className="text-xs" style={{ color: TOKEN.muted }}>{p.category}</span>
                  <h4 className="font-bold text-sm mt-1 mb-2" style={{ color: TOKEN.brown }}>{p.name}</h4>
                  <p className="font-bold text-base" style={{ color: TOKEN.greenDark }}>{p.price.toFixed(2)} руб.</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
