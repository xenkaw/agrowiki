"use client";
/**
 * AgroWiki — Cart & Checkout (Screen 12)
 * Cart items list with quantity, order summary, delivery form, submit
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const TOKEN = {
  greenDark: "#4A7C59", greenMid: "#6B9E78", amber: "#D4A017", amberLight: "#E8C547",
  beige: "#F5F0E8", beigeDeep: "#EDE8DF", brown: "#3D2B1F", brownLight: "#6B4C3B",
  surface: "#FFFFFF", pageBg: "#FAFAF7", muted: "#7C7269",
};

const INITIAL_CART = [
  { id: 1, name: "Карбамид (мочевина) 46% N, 25 кг", price: 42.50, qty: 3, image: "https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=200&q=70&auto=format&fit=crop", supplier: "АгроХим" },
  { id: 5, name: "Комбикорм для КРС «Стандарт», 40 кг", price: 32.00, qty: 2, image: "https://images.unsplash.com/photo-1546483875-ad9014c88eba?w=200&q=70&auto=format&fit=crop", supplier: "КормоПром" },
  { id: 6, name: "Семена пшеницы Богатка Эл., 30 кг", price: 65.00, qty: 1, image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=200&q=70&auto=format&fit=crop", supplier: "СемХоз" },
];

export default function CartCheckout() {
  const [items, setItems] = useState(INITIAL_CART);
  const [step, setStep] = useState<"cart" | "delivery" | "success">("cart");
  const [form, setForm] = useState({ name: "", phone: "", address: "", region: "Минская обл.", method: "courier", payment: "card", comment: "" });

  const setQty = (id: number, qty: number) => {
    if (qty < 1) return;
    setItems(prev => prev.map(i => i.id === id ? { ...i, qty } : i));
  };
  const remove = (id: number) => setItems(prev => prev.filter(i => i.id !== id));

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const delivery = form.method === "pickup" ? 0 : 12.50;
  const total = subtotal + delivery;

  if (step === "success") {
    return (
      <div style={{ fontFamily: "'Inter', sans-serif", background: TOKEN.pageBg, minHeight: "100vh" }} className="flex items-center justify-center p-6">
        <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 16 }}
          className="text-center max-w-md"
        >
          <div className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6" style={{ background: `${TOKEN.greenDark}15` }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke={TOKEN.greenDark} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </div>
          <h2 className="text-3xl font-bold mb-3" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>Заказ оформлен!</h2>
          <p className="text-base mb-2" style={{ color: TOKEN.muted }}>Номер заказа: <strong style={{ color: TOKEN.brown }}>#AW-20260525-084</strong></p>
          <p className="text-sm mb-8" style={{ color: TOKEN.muted }}>Мы отправили подтверждение на ваш email. Поставщики свяжутся с вами в течение рабочего дня.</p>
          <div className="flex gap-3 justify-center">
            <a href="/store" className="px-6 py-3 rounded-xl text-white text-sm font-semibold" style={{ background: TOKEN.greenDark }}>Продолжить покупки</a>
            <a href="/profile?tab=orders" className="px-6 py-3 rounded-xl text-sm font-semibold border" style={{ borderColor: TOKEN.beigeDeep, color: TOKEN.brown }}>Мои заказы</a>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", background: TOKEN.pageBg, minHeight: "100vh" }}>
      <div className="max-w-6xl mx-auto px-6 py-10">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>
            {step === "cart" ? "Корзина" : "Оформление заказа"}
          </h1>
          {/* Steps */}
          <div className="flex items-center gap-3">
            {[{ key: "cart", label: "Корзина", n: 1 }, { key: "delivery", label: "Доставка", n: 2 }, { key: "success", label: "Готово", n: 3 }].map((s, i) => (
              <React.Fragment key={s.key}>
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors"
                    style={{ background: s.key === step || (s.n < (step === "delivery" ? 2 : 1)) ? TOKEN.greenDark : TOKEN.beigeDeep, color: s.key === step || (s.n < (step === "delivery" ? 2 : 1)) ? "#fff" : TOKEN.muted }}
                  >{s.n}</div>
                  <span className="text-sm font-medium" style={{ color: s.key === step ? TOKEN.brown : TOKEN.muted }}>{s.label}</span>
                </div>
                {i < 2 && <div className="flex-1 h-0.5" style={{ background: TOKEN.beigeDeep }} />}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8 items-start">

          {/* ── Main area ── */}
          <AnimatePresence mode="wait">
            {step === "cart" ? (
              <motion.div key="cart" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.25 }}>
                <div className="rounded-2xl border overflow-hidden" style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep }}>
                  <div className="px-6 py-4 border-b" style={{ borderColor: TOKEN.beigeDeep }}>
                    <h3 className="font-bold text-sm" style={{ color: TOKEN.brown }}>{items.length} товара</h3>
                  </div>
                  <div className="divide-y" style={{ borderColor: TOKEN.beigeDeep }}>
                    {items.map(item => (
                      <div key={item.id} className="p-5 flex gap-4">
                        <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0" style={{ background: TOKEN.beige }}>
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm mb-0.5" style={{ color: TOKEN.brown }}>{item.name}</p>
                          <p className="text-xs mb-3" style={{ color: TOKEN.muted }}>от {item.supplier}</p>
                          <div className="flex items-center gap-4">
                            {/* Quantity */}
                            <div className="flex items-center border rounded-xl overflow-hidden" style={{ borderColor: TOKEN.beigeDeep }}>
                              <button onClick={() => setQty(item.id, item.qty - 1)} className="px-3 py-1.5 text-sm" style={{ color: TOKEN.brown }}>−</button>
                              <span className="px-3 py-1.5 text-sm font-semibold" style={{ color: TOKEN.brown }}>{item.qty}</span>
                              <button onClick={() => setQty(item.id, item.qty + 1)} className="px-3 py-1.5 text-sm" style={{ color: TOKEN.brown }}>+</button>
                            </div>
                            <span className="text-base font-bold" style={{ color: TOKEN.brown }}>{(item.price * item.qty).toFixed(2)} руб.</span>
                            <button onClick={() => remove(item.id)} className="ml-auto text-xs" style={{ color: TOKEN.muted }}>Удалить</button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div key="delivery" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} transition={{ duration: 0.25 }}>
                <div className="rounded-2xl border p-6 space-y-5" style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep }}>
                  <h3 className="font-bold text-base" style={{ color: TOKEN.brown }}>Данные получателя</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block">
                      <span className="text-xs font-semibold block mb-1" style={{ color: TOKEN.brown }}>Имя и фамилия *</span>
                      <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required
                        className="w-full rounded-xl px-3 py-2.5 text-sm border outline-none" style={{ borderColor: TOKEN.beigeDeep }}
                        placeholder="Иванов Сергей Петрович"
                        onFocus={e => { (e.currentTarget as HTMLElement).style.borderColor = TOKEN.greenDark; }}
                        onBlur={e => { (e.currentTarget as HTMLElement).style.borderColor = TOKEN.beigeDeep; }}
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold block mb-1" style={{ color: TOKEN.brown }}>Телефон *</span>
                      <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} required
                        className="w-full rounded-xl px-3 py-2.5 text-sm border outline-none" style={{ borderColor: TOKEN.beigeDeep }}
                        placeholder="+375 (29) 000-00-00" type="tel"
                        onFocus={e => { (e.currentTarget as HTMLElement).style.borderColor = TOKEN.greenDark; }}
                        onBlur={e => { (e.currentTarget as HTMLElement).style.borderColor = TOKEN.beigeDeep; }}
                      />
                    </label>
                  </div>

                  {/* Delivery method */}
                  <div>
                    <p className="text-xs font-semibold mb-3" style={{ color: TOKEN.brown }}>Способ доставки</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {[
                        { key: "courier", label: "Курьером", sub: "2–3 рабочих дня · 12.50 руб.", icon: "🚚" },
                        { key: "pickup", label: "Самовывоз", sub: "Пункты выдачи · Бесплатно", icon: "🏪" },
                      ].map(m => (
                        <button key={m.key} onClick={() => setForm(f => ({ ...f, method: m.key }))}
                          className="flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all"
                          style={{ borderColor: form.method === m.key ? TOKEN.greenDark : TOKEN.beigeDeep, background: form.method === m.key ? `${TOKEN.greenDark}06` : "transparent" }}
                        >
                          <span className="text-2xl">{m.icon}</span>
                          <div>
                            <p className="font-semibold text-sm" style={{ color: TOKEN.brown }}>{m.label}</p>
                            <p className="text-xs" style={{ color: TOKEN.muted }}>{m.sub}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {form.method === "courier" && (
                    <div className="space-y-4">
                      <label className="block">
                        <span className="text-xs font-semibold block mb-1" style={{ color: TOKEN.brown }}>Регион</span>
                        <select value={form.region} onChange={e => setForm(f => ({ ...f, region: e.target.value }))}
                          className="w-full rounded-xl px-3 py-2.5 text-sm border outline-none" style={{ borderColor: TOKEN.beigeDeep }}
                        >
                          {["Минская обл.", "Брестская обл.", "Витебская обл.", "Гомельская обл.", "Гродненская обл.", "Могилёвская обл.", "Минск"].map(r => (
                            <option key={r}>{r}</option>
                          ))}
                        </select>
                      </label>
                      <label className="block">
                        <span className="text-xs font-semibold block mb-1" style={{ color: TOKEN.brown }}>Адрес доставки *</span>
                        <input value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} required
                          className="w-full rounded-xl px-3 py-2.5 text-sm border outline-none" style={{ borderColor: TOKEN.beigeDeep }}
                          placeholder="г. Слуцк, ул. Ленина, д. 12"
                          onFocus={e => { (e.currentTarget as HTMLElement).style.borderColor = TOKEN.greenDark; }}
                          onBlur={e => { (e.currentTarget as HTMLElement).style.borderColor = TOKEN.beigeDeep; }}
                        />
                      </label>
                    </div>
                  )}

                  {/* Payment */}
                  <div>
                    <p className="text-xs font-semibold mb-3" style={{ color: TOKEN.brown }}>Оплата</p>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { key: "card", label: "Картой онлайн" },
                        { key: "account", label: "По счёту (ИП/ЮЛ)" },
                        { key: "cash", label: "Наличными при получении" },
                      ].map(pm => (
                        <button key={pm.key} onClick={() => setForm(f => ({ ...f, payment: pm.key }))}
                          className="px-4 py-2 rounded-xl border-2 text-sm font-medium transition-all"
                          style={{ borderColor: form.payment === pm.key ? TOKEN.greenDark : TOKEN.beigeDeep, background: form.payment === pm.key ? `${TOKEN.greenDark}08` : "transparent", color: form.payment === pm.key ? TOKEN.greenDark : TOKEN.brown }}
                        >
                          {pm.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="block">
                    <span className="text-xs font-semibold block mb-1" style={{ color: TOKEN.brown }}>Комментарий к заказу</span>
                    <textarea value={form.comment} onChange={e => setForm(f => ({ ...f, comment: e.target.value }))}
                      rows={2} placeholder="Особые пожелания, удобное время доставки…"
                      className="w-full rounded-xl px-3 py-2.5 text-sm border resize-none outline-none" style={{ borderColor: TOKEN.beigeDeep }}
                    />
                  </label>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Order summary ── */}
          <div className="rounded-2xl border p-6 space-y-5" style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep, position: "sticky", top: 80 }}>
            <h3 className="font-bold text-base" style={{ color: TOKEN.brown }}>Ваш заказ</h3>

            <div className="space-y-2 text-sm">
              {items.map(i => (
                <div key={i.id} className="flex justify-between gap-2">
                  <span className="truncate" style={{ color: TOKEN.brownLight, maxWidth: 180 }}>{i.name} × {i.qty}</span>
                  <span className="font-semibold flex-shrink-0" style={{ color: TOKEN.brown }}>{(i.price * i.qty).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t space-y-2 text-sm" style={{ borderColor: TOKEN.beigeDeep }}>
              <div className="flex justify-between" style={{ color: TOKEN.muted }}>
                <span>Товары</span><span>{subtotal.toFixed(2)} руб.</span>
              </div>
              <div className="flex justify-between" style={{ color: TOKEN.muted }}>
                <span>Доставка</span><span>{delivery === 0 ? "Бесплатно" : `${delivery.toFixed(2)} руб.`}</span>
              </div>
              <div className="flex justify-between pt-2 text-base font-bold border-t" style={{ borderColor: TOKEN.beigeDeep, color: TOKEN.brown }}>
                <span>Итого</span><span>{total.toFixed(2)} руб.</span>
              </div>
            </div>

            {step === "cart" ? (
              <button onClick={() => setStep("delivery")}
                className="w-full py-3.5 rounded-xl text-white font-semibold text-sm transition-all"
                style={{ background: items.length ? TOKEN.greenDark : TOKEN.beigeDeep, color: items.length ? "#fff" : TOKEN.muted, cursor: items.length ? "pointer" : "not-allowed" }}
                onMouseEnter={e => { if (items.length) (e.currentTarget as HTMLElement).style.background = "#3a6347"; }}
                onMouseLeave={e => { if (items.length) (e.currentTarget as HTMLElement).style.background = TOKEN.greenDark; }}
                disabled={!items.length}
              >
                Перейти к оформлению →
              </button>
            ) : (
              <button onClick={() => setStep("success")}
                className="w-full py-3.5 rounded-xl text-white font-semibold text-sm transition-all"
                style={{ background: TOKEN.greenDark }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "#3a6347"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = TOKEN.greenDark; }}
              >
                Оформить заказ
              </button>
            )}

            {step === "delivery" && (
              <button onClick={() => setStep("cart")} className="w-full py-2.5 text-sm" style={{ color: TOKEN.muted }}>← Вернуться в корзину</button>
            )}

            <p className="text-xs text-center" style={{ color: TOKEN.muted }}>
              Нажимая «Оформить», вы соглашаетесь с <a href="/terms" style={{ color: TOKEN.greenDark }}>условиями сервиса</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
