"use client";
/**
 * AgroWiki — Suggest Edit Form (Screen 5)
 * Original fragment highlighted, proposed text, justification, URL source
 */

import React, { useState } from "react";
import { motion } from "framer-motion";

const TOKEN = {
  greenDark: "#4A7C59", greenMid: "#6B9E78", amber: "#D4A017", amberLight: "#E8C547",
  beige: "#F5F0E8", beigeDeep: "#EDE8DF", brown: "#3D2B1F", brownLight: "#6B4C3B",
  surface: "#FFFFFF", pageBg: "#FAFAF7", muted: "#7C7269",
};

const ORIGINAL_FRAGMENT =
  "Норма карбамида для подкормки озимой пшеницы в фазе кущения составляет 80–100 кг/га д.в. Внесение проводят при температуре воздуха не ниже +5°C.";

export default function SuggestEditForm() {
  const [proposed, setProposed] = useState("");
  const [justification, setJustification] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [urlError, setUrlError] = useState("");

  const validateUrl = (val: string) => {
    if (!val) return setUrlError("");
    try { new URL(val); setUrlError(""); }
    catch { setUrlError("Введите корректный URL, например https://..."); }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (urlError) return;
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div style={{ fontFamily: "'Inter', sans-serif", background: TOKEN.pageBg, minHeight: "100vh" }}>
        <div className="max-w-2xl mx-auto px-6 py-20 text-center">
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 16 }}
            className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
            style={{ background: `${TOKEN.greenDark}15` }}
          >
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={TOKEN.greenDark} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </motion.div>
          <motion.h2 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="text-2xl font-bold mb-3" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}
          >
            Правка отправлена!
          </motion.h2>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}
            className="text-base mb-8" style={{ color: TOKEN.muted }}
          >
            Редактор рассмотрит ваше предложение в течение 3 рабочих дней. Мы уведомим вас по email.
          </motion.p>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }} className="flex gap-3 justify-center">
            <a href="#" className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white" style={{ background: TOKEN.greenDark }}>Вернуться к статье</a>
            <button onClick={() => setSubmitted(false)} className="px-5 py-2.5 rounded-xl text-sm font-semibold border" style={{ borderColor: TOKEN.beigeDeep, color: TOKEN.brownLight }}>
              Ещё одна правка
            </button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", background: TOKEN.pageBg, minHeight: "100vh" }}>
      <div className="max-w-2xl mx-auto px-6 py-10">

        {/* Back link */}
        <a href="#" className="inline-flex items-center gap-2 text-sm mb-8" style={{ color: TOKEN.greenDark, textDecoration: "none" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          Вернуться к статье
        </a>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <div className="mb-8">
            <p className="text-sm font-semibold tracking-widest uppercase mb-2" style={{ color: TOKEN.greenDark }}>Предложение</p>
            <h1 className="text-3xl font-bold mb-2" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>
              Предложить правку
            </h1>
            <p className="text-sm" style={{ color: TOKEN.muted }}>
              Статья: <span style={{ color: TOKEN.brownLight, fontWeight: 500 }}>Подготовка почвы под озимую пшеницу</span>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Original fragment */}
            <div className="rounded-2xl border p-5" style={{ background: TOKEN.surface, borderColor: TOKEN.beigeDeep }}>
              <label className="block text-sm font-semibold mb-3" style={{ color: TOKEN.brown }}>
                Исходный фрагмент
              </label>
              <div className="rounded-xl px-4 py-4 text-sm leading-relaxed relative" style={{ background: `${TOKEN.amber}12`, border: `1px solid ${TOKEN.amber}35`, color: TOKEN.brown }}>
                <svg className="absolute top-3 right-3 opacity-40" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={TOKEN.amber} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/>
                  <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"/>
                </svg>
                <p>{ORIGINAL_FRAGMENT}</p>
              </div>
              <p className="text-xs mt-2" style={{ color: TOKEN.muted }}>Этот фрагмент взят из раздела «Нормы внесения удобрений».</p>
            </div>

            {/* Proposed change */}
            <div>
              <label className="block text-sm font-semibold mb-1.5" style={{ color: TOKEN.brown }}>
                Предлагаемый вариант <span style={{ color: "#e05" }}>*</span>
              </label>
              <p className="text-xs mb-2" style={{ color: TOKEN.muted }}>Напишите исправленный или дополненный текст.</p>
              <textarea
                required value={proposed} onChange={e => setProposed(e.target.value)}
                rows={4} placeholder="Норма карбамида для подкормки озимой пшеницы…"
                className="w-full rounded-xl px-4 py-3 text-sm resize-none outline-none border transition-colors"
                style={{ borderColor: TOKEN.beigeDeep, background: TOKEN.surface, color: TOKEN.brown }}
                onFocus={e => { (e.currentTarget as HTMLElement).style.borderColor = TOKEN.greenDark; }}
                onBlur={e => { (e.currentTarget as HTMLElement).style.borderColor = TOKEN.beigeDeep; }}
              />
              {proposed && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                  className="mt-2 rounded-xl px-4 py-3 text-sm" style={{ background: `${TOKEN.greenDark}10`, border: `1px solid ${TOKEN.greenDark}25`, color: TOKEN.brown }}
                >
                  <span className="text-xs font-semibold block mb-1" style={{ color: TOKEN.greenDark }}>Предпросмотр:</span>
                  {proposed}
                </motion.div>
              )}
            </div>

            {/* Justification */}
            <div>
              <label className="block text-sm font-semibold mb-1.5" style={{ color: TOKEN.brown }}>
                Обоснование <span style={{ color: "#e05" }}>*</span>
              </label>
              <p className="text-xs mb-2" style={{ color: TOKEN.muted }}>Почему эта правка улучшает статью? Ссылайтесь на практический опыт, нормативы или исследования.</p>
              <textarea
                required value={justification} onChange={e => setJustification(e.target.value)}
                rows={3} placeholder="По данным ТКП 675-2020 и практическому опыту…"
                className="w-full rounded-xl px-4 py-3 text-sm resize-none outline-none border transition-colors"
                style={{ borderColor: TOKEN.beigeDeep, background: TOKEN.surface, color: TOKEN.brown }}
                onFocus={e => { (e.currentTarget as HTMLElement).style.borderColor = TOKEN.greenDark; }}
                onBlur={e => { (e.currentTarget as HTMLElement).style.borderColor = TOKEN.beigeDeep; }}
              />
            </div>

            {/* Source URL */}
            <div>
              <label className="block text-sm font-semibold mb-1.5" style={{ color: TOKEN.brown }}>
                Источник (URL)
                <span className="font-normal ml-1.5" style={{ color: TOKEN.muted }}>— необязательно</span>
              </label>
              <p className="text-xs mb-2" style={{ color: TOKEN.muted }}>Ссылка на нормативный документ, публикацию или ресурс. Начинается с https://</p>
              <div className="relative">
                <svg className="absolute left-3.5 top-1/2 -translate-y-1/2" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={TOKEN.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
                </svg>
                <input
                  type="url" value={sourceUrl}
                  onChange={e => { setSourceUrl(e.target.value); validateUrl(e.target.value); }}
                  placeholder="https://normativka.by/..."
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none border transition-colors"
                  style={{ borderColor: urlError ? "#e05" : TOKEN.beigeDeep, background: TOKEN.surface, color: TOKEN.brown }}
                  onFocus={e => { (e.currentTarget as HTMLElement).style.borderColor = urlError ? "#e05" : TOKEN.greenDark; }}
                  onBlur={e => { (e.currentTarget as HTMLElement).style.borderColor = urlError ? "#e05" : TOKEN.beigeDeep; }}
                />
              </div>
              {urlError && <p className="text-xs mt-1" style={{ color: "#e05" }}>{urlError}</p>}
            </div>

            {/* Notice */}
            <div className="rounded-xl p-4 text-sm" style={{ background: TOKEN.beigeDeep, color: TOKEN.muted }}>
              <strong style={{ color: TOKEN.brown }}>Условия публикации:</strong> Отправляя правку, вы соглашаетесь с тем, что она может быть изменена редактором и опубликована под лицензией платформы. Предложения, нарушающие нормы, будут отклонены.
            </div>

            {/* Submit */}
            <div className="flex gap-3 pt-2">
              <button type="submit"
                className="flex-1 py-3.5 rounded-xl text-white text-sm font-semibold transition-all"
                style={{ background: TOKEN.greenDark }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "#3a6347"; (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)"; (e.currentTarget as HTMLElement).style.boxShadow = "0 6px 20px rgba(74,124,89,0.3)"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = TOKEN.greenDark; (e.currentTarget as HTMLElement).style.transform = "none"; (e.currentTarget as HTMLElement).style.boxShadow = "none"; }}
              >
                Отправить предложение
              </button>
              <a href="#" className="px-6 py-3.5 rounded-xl text-sm font-semibold border transition-colors flex items-center"
                style={{ borderColor: TOKEN.beigeDeep, color: TOKEN.muted }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = TOKEN.beigeDeep; (e.currentTarget as HTMLElement).style.color = TOKEN.brown; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "transparent"; (e.currentTarget as HTMLElement).style.color = TOKEN.muted; }}
              >
                Отмена
              </a>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
