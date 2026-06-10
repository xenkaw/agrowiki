"use client";
/**
 * AgroWiki — Store Catalog (Screen 10)
 * Search, filters, product grid, pagination
 */

import React, { useState } from "react";
import { motion } from "framer-motion";

const TOKEN = {
  greenDark: "#4A7C59", greenMid: "#6B9E78", amber: "#D4A017", amberLight: "#E8C547",
  beige: "#F5F0E8", beigeDeep: "#EDE8DF", brown: "#3D2B1F", brownLight: "#6B4C3B",
  surface: "#FFFFFF", pageBg: "#FAFAF7", muted: "#7C7269",
};

const CATEGORIES = ["Все", "Удобрения", "СЗР", "Ветпрепараты", "Корма", "Семена", "Оборудование"];

const PRODUCTS = [
  { id: 1, name: "Карбамид (мочевина) 46% N, 25 кг", category: "Удобрения", price: 42.50, oldPrice: 48.00, inStock: true, rating: 4.8, reviews: 124, image: "https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=400&q=75&auto=format&fit=crop", badge: "Хит", supplier: "АгроХим" },
  { id: 2, name: "Аммофос NP 12:52, 25 кг", category: "Удобрения", price: 38.00, oldPrice: null, inStock: true, rating: 4.6, reviews: 87, image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&q=75&auto=format&fit=crop", badge: null, supplier: "БелАгро" },
  { id: 3, name: "Глифосат 36%, 5 л", category: "СЗР", price: 24.90, oldPrice: null, inStock: true, rating: 4.7, reviews: 203, image: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=400&q=75&auto=format&fit=crop", badge: null, supplier: "ФитоЗащита" },
  { id: 4, name: "Байтрил 10% (энрофлоксацин), 100 мл", category: "Ветпрепараты", price: 18.70, oldPrice: null, inStock: false, rating: 4.9, reviews: 56, image: "https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=400&q=75&auto=format&fit=crop", badge: "Нет в наличии", supplier: "ВетФарм" },
  { id: 5, name: "Комбикорм для КРС «Стандарт», 40 кг", category: "Корма", price: 32.00, oldPrice: 35.00, inStock: true, rating: 4.5, reviews: 178, image: "https://images.unsplash.com/photo-1546483875-ad9014c88eba?w=400&q=75&auto=format&fit=crop", badge: "Скидка", supplier: "КормоПром" },
  { id: 6, name: "Семена пшеницы Богатка Эл., 30 кг", category: "Семена", price: 65.00, oldPrice: null, inStock: true, rating: 4.9, reviews: 92, image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400&q=75&auto=format&fit=crop", badge: "Элита", supplier: "СемХоз" },
  { id: 7, name: "Ивермек (ивермектин), 50 мл", category: "Ветпрепараты", price: 12.40, oldPrice: null, inStock: true, rating: 4.8, reviews: 144, image: "https://images.unsplash.com/photo-1517849845537-4d257902454a?w=400&q=75&auto=format&fit=crop", badge: null, supplier: "ВетФарм" },
  { id: 8, name: "Сульфат аммония 21% N, 50 кг", category: "Удобрения", price: 29.80, oldPrice: 33.00, inStock: true, rating: 4.3, reviews: 65, image: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400&q=75&auto=format&fit=crop", badge: null, supplier: "АгроХим" },
];

const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } };
const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.45 } } };

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1,2,3,4,5].map(s => (
        <svg key={s} width="11" height="11" viewBox="0 0 24 24" fill={s <= Math.round(rating) ? TOKEN.amber : "none"} stroke={TOKEN.amber} strokeWidth="2">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.86L12 17.77l-6.18 3.26 1.18-6.86-5-4.87 6.91-1.01z"/>
        </svg>
      ))}
    </div>
  );
}

export default function StoreCatalog() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Все");
  const [sortBy, setSortBy] = useState("popular");
  const [maxPrice, setMaxPrice] = useState(200);
  const [cart, setCart] = useState<number[]>([]);
  const [onlyInStock, setOnlyInStock] = useState(false);

  const filtered = PRODUCTS.filter(p =>
    (category === "Все" || p.category === category) &&
    (p.name.toLowerCase().includes(query.toLowerCase()) || p.category.toLowerCase().includes(query.toLowerCase())) &&
    p.price <= maxPrice &&
    (!onlyInStock || p.inStock)
  );

  const addToCart = (id: number) => setCart(prev => prev.includes(id) ? prev : [...prev, id]);

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", background: TOKEN.pageBg, minHeight: "100vh" }}>
      {/* Store header */}
      <section style={{ background: TOKEN.brown }} className="pt-20 pb-10">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <p className="text-xs font-semibold tracking-widest uppercase mb-3" style={{ color: TOKEN.amberLight }}>Магазин</p>
          <h1 className="text-4xl font-bold text-white mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>Каталог товаров</html>
          </h1>
          {/* Search */}
          <div className="relative max-w-2xl">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={TOKEN.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input type="search" value={query} onChange={e => setQuery(e.target.value)}
              placeholder="Карбамид, байтрил, семена пшеницы…"
              className="w-full pl-11 pr-4 py-3.5 rounded-2xl text-base outline-none"
              style={{ background: "rgba(255,255,255,0.95)", color: TOKEN.brown }}
            />
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-8">
        {/* Category pills */}
        <div className="flex gap-2 flex-wrap mb-8">
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setCategory(c)}
              className="px-4 py-2 rounded-full text-sm font-semibold transition-all"
              style={{
                background: category === c ? TOKEN.greenDark : TOKEN.surface,
                color: category === c ? "#fff" : TOKEN.brown,
                border: `1px solid ${category === c ? TOKEN.greenDark : TOKEN.beigeDeep}`,
              }}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-8 items-start">
          {/* ── Filters sidebar ── */}
          <aside className="rounded-2xl border p-5 space-y-6" style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep, position: "sticky", top: 80 }}>
            <div>
              <h4 className="text-sm font-bold mb-4" style={{ color: TOKEN.brown }}>Фильтры</h4>
              {/* Price range */}
              <div className="mb-5">
                <div className="flex justify-between mb-2">
                  <span className="text-xs font-semibold" style={{ color: TOKEN.brown }}>Цена до</span>
                  <span className="text-xs font-semibold" style={{ color: TOKEN.greenDark }}>{maxPrice} руб.</span>
                </div>
                <input type="range" min="10" max="200" value={maxPrice} onChange={e => setMaxPrice(+e.target.value)}
                  className="w-full" style={{ accentColor: TOKEN.greenDark }}
                />
              </div>
              {/* In stock toggle */}
              <label className="flex items-center gap-3 cursor-pointer">
                <div
                  className="w-9 h-5 rounded-full relative transition-colors"
                  style={{ background: onlyInStock ? TOKEN.greenDark : TOKEN.beigeDeep }}
                  onClick={() => setOnlyInStock(prev => !prev)}
                >
                  <div className="absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all shadow-sm"
                    style={{ left: onlyInStock ? "calc(100% - 18px)" : "2px" }}
                  />
                </div>
                <span className="text-sm" style={{ color: TOKEN.brown }}>Только в наличии</span>
              </label>
            </div>

            {/* Sort */}
            <div>
              <h4 className="text-xs font-bold mb-3" style={{ color: TOKEN.brown }}>Сортировка</h4>
              <div className="space-y-1.5">
                {[
                  { key: "popular", label: "По популярности" },
                  { key: "cheap", label: "Сначала дешевле" },
                  { key: "expensive", label: "Сначала дороже" },
                  { key: "rating", label: "По рейтингу" },
                ].map(s => (
                  <button key={s.key} onClick={() => setSortBy(s.key)}
                    className="w-full text-left px-3 py-2 rounded-lg text-sm transition-colors"
                    style={{ background: sortBy === s.key ? `${TOKEN.greenDark}12` : "transparent", color: sortBy === s.key ? TOKEN.greenDark : TOKEN.brownLight, fontWeight: sortBy === s.key ? 600 : 400 }}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <button className="w-full py-2 rounded-xl text-xs border" style={{ borderColor: TOKEN.beigeDeep, color: TOKEN.muted }}>
              Сбросить фильтры
            </button>
          </aside>

          {/* ── Product grid ── */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm" style={{ color: TOKEN.muted }}>Найдено: <strong style={{ color: TOKEN.brown }}>{filtered.length}</strong> товаров</p>
              <p className="text-xs" style={{ color: TOKEN.muted }}>Корзина: {cart.length} товаров</p>
            </div>

            <motion.div initial="hidden" animate="visible" variants={stagger} className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filtered.map(p => (
                <motion.div key={p.id} variants={fadeUp}
                  className="rounded-2xl border overflow-hidden group transition-all duration-300"
                  style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.boxShadow = "0 12px 40px rgba(61,43,31,0.1)"; (e.currentTarget as HTMLElement).style.transform = "translateY(-3px)"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = "none"; (e.currentTarget as HTMLElement).style.transform = "none"; }}
                >
                  <div className="relative h-44 overflow-hidden" style={{ background: TOKEN.beige }}>
                    <img src={p.image} alt={p.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    {p.badge && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-bold text-white"
                        style={{ background: p.badge === "Нет в наличии" ? TOKEN.muted : p.badge === "Элита" ? TOKEN.amber : p.badge === "Скидка" ? "#D04040" : TOKEN.greenDark }}
                      >
                        {p.badge}
                      </span>
                    )}
                  </div>
                  <div className="p-5">
                    <span className="text-xs font-medium" style={{ color: TOKEN.muted }}>{p.category}</span>
                    <h3 className="font-bold text-sm mt-1 mb-2 leading-snug" style={{ color: TOKEN.brown }}>{p.name}</h3>
                    <div className="flex items-center gap-2 mb-1">
                      <StarRating rating={p.rating} />
                      <span className="text-xs" style={{ color: TOKEN.muted }}>({p.reviews})</span>
                    </div>
                    <p className="text-xs mb-4" style={{ color: TOKEN.muted }}>от {p.supplier}</p>
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-xl font-bold" style={{ color: TOKEN.brown }}>{p.price.toFixed(2)} руб.</span>
                        {p.oldPrice && <span className="text-xs ml-2 line-through" style={{ color: TOKEN.muted }}>{p.oldPrice.toFixed(2)}</span>}
                      </div>
                      <button
                        onClick={() => addToCart(p.id)}
                        disabled={!p.inStock}
                        className="px-4 py-2 rounded-xl text-xs font-semibold transition-all"
                        style={{
                          background: cart.includes(p.id) ? `${TOKEN.greenDark}15` : p.inStock ? TOKEN.greenDark : TOKEN.beigeDeep,
                          color: cart.includes(p.id) ? TOKEN.greenDark : p.inStock ? "#fff" : TOKEN.muted,
                          cursor: p.inStock ? "pointer" : "not-allowed",
                        }}
                        onMouseEnter={e => { if (p.inStock && !cart.includes(p.id)) (e.currentTarget as HTMLElement).style.background = "#3a6347"; }}
                        onMouseLeave={e => { if (p.inStock && !cart.includes(p.id)) (e.currentTarget as HTMLElement).style.background = TOKEN.greenDark; }}
                      >
                        {!p.inStock ? "Нет" : cart.includes(p.id) ? "✓ В корзине" : "В корзину"}
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {filtered.length === 0 && (
              <div className="py-20 text-center">
                <div className="text-4xl mb-3">🔍</div>
                <p className="text-sm" style={{ color: TOKEN.muted }}>Ничего не найдено. Попробуйте изменить запрос или фильтры.</p>
              </div>
            )}

            {/* Pagination */}
            {filtered.length > 0 && (
              <div className="flex items-center justify-center gap-2 mt-10">
                {[1, 2, 3, "...", 8].map((p, i) => (
                  <button key={i}
                    className="w-9 h-9 rounded-lg text-sm font-semibold transition-all"
                    style={{
                      background: p === 1 ? TOKEN.greenDark : "transparent",
                      color: p === 1 ? "#fff" : TOKEN.muted,
                      border: p === 1 ? "none" : `1px solid ${TOKEN.beigeDeep}`,
                    }}
                    onMouseEnter={e => { if (p !== 1) (e.currentTarget as HTMLElement).style.background = TOKEN.beigeDeep; }}
                    onMouseLeave={e => { if (p !== 1) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                  >
                    {p}
                  </button>
                ))}
                <button className="w-9 h-9 rounded-lg border text-sm transition-all" style={{ borderColor: TOKEN.beigeDeep, color: TOKEN.muted }}>→</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
