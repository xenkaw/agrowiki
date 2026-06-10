"use client";
/**
 * AgroWiki — Auth Pages (Screen 15)
 * Login form + Registration form with email confirmation notice
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const TOKEN = {
  greenDark: "#4A7C59", greenMid: "#6B9E78", amber: "#D4A017", amberLight: "#E8C547",
  beige: "#F5F0E8", beigeDeep: "#EDE8DF", brown: "#3D2B1F", brownLight: "#6B4C3B",
  surface: "#FFFFFF", pageBg: "#FAFAF7", muted: "#7C7269",
};

function InputField({ label, type = "text", placeholder, value, onChange, required }: {
  label: string; type?: string; placeholder: string; value: string;
  onChange: (v: string) => void; required?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <label className="block">
      <span className="text-sm font-semibold block mb-1.5" style={{ color: TOKEN.brown }}>{label}{required && <span className="ml-1" style={{ color: "#e05" }}>*</span>}</span>
      <input
        type={type} value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder} required={required}
        className="w-full rounded-xl px-4 py-3 text-base outline-none border transition-all"
        style={{ borderColor: focused ? TOKEN.greenDark : TOKEN.beigeDeep, background: TOKEN.surface, color: TOKEN.brown, boxShadow: focused ? `0 0 0 3px ${TOKEN.greenDark}18` : "none" }}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      />
    </label>
  );
}

function LoginForm({ onSwitch }: { onSwitch: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => setSubmitting(false), 1500);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35 }}>
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>Войти в аккаунт</h1>
        <p className="text-base" style={{ color: TOKEN.muted }}>С возвращением! Введите ваши данные.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <InputField label="Email" type="email" placeholder="farmer@example.by" value={email} onChange={setEmail} required />
        <InputField label="Пароль" type="password" placeholder="••••••••" value={password} onChange={setPassword} required />

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer">
            <div
              className="w-4.5 h-4.5 rounded border-2 flex items-center justify-center transition-all"
              style={{ width: 18, height: 18, borderColor: remember ? TOKEN.greenDark : TOKEN.beigeDeep, background: remember ? TOKEN.greenDark : "transparent" }}
              onClick={() => setRemember(p => !p)}
            >
              {remember && <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
            </div>
            <span className="text-sm" style={{ color: TOKEN.brownLight }}>Запомнить меня</span>
          </label>
          <a href="/reset-password" className="text-sm font-semibold" style={{ color: TOKEN.greenDark }}>Забыли пароль?</a>
        </div>

        <button type="submit" disabled={submitting}
          className="w-full py-3.5 rounded-xl text-white font-semibold text-base transition-all flex items-center justify-center gap-2"
          style={{ background: submitting ? TOKEN.greenMid : TOKEN.greenDark }}
          onMouseEnter={e => { if (!submitting) (e.currentTarget as HTMLElement).style.background = "#3a6347"; }}
          onMouseLeave={e => { if (!submitting) (e.currentTarget as HTMLElement).style.background = TOKEN.greenDark; }}
        >
          {submitting ? (
            <><svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>Входим…</>
          ) : "Войти"}
        </button>
      </form>

      {/* Divider */}
      <div className="flex items-center gap-3 my-6">
        <div className="flex-1 h-px" style={{ background: TOKEN.beigeDeep }} />
        <span className="text-xs" style={{ color: TOKEN.muted }}>или</span>
        <div className="flex-1 h-px" style={{ background: TOKEN.beigeDeep }} />
      </div>

      {/* Social */}
      <div className="space-y-3">
        {[
          { label: "Войти через Яндекс", icon: "Я", color: "#FC3F1D" },
          { label: "Войти через VK", icon: "V", color: "#0077FF" },
        ].map(s => (
          <button key={s.label}
            className="w-full py-3 rounded-xl border text-sm font-semibold flex items-center justify-center gap-3 transition-colors"
            style={{ borderColor: TOKEN.beigeDeep, color: TOKEN.brown }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = TOKEN.beigeDeep; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
          >
            <span className="w-6 h-6 rounded flex items-center justify-center text-white text-xs font-bold" style={{ background: s.color }}>{s.icon}</span>
            {s.label}
          </button>
        ))}
      </div>

      <p className="text-center text-sm mt-6" style={{ color: TOKEN.muted }}>
        Нет аккаунта?{" "}
        <button onClick={onSwitch} className="font-semibold" style={{ color: TOKEN.greenDark }}>Зарегистрироваться</button>
      </p>
    </motion.div>
  );
}

function RegisterForm({ onSwitch }: { onSwitch: () => void }) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [role, setRole] = useState("user");
  const [agree, setAgree] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDone(true);
  };

  if (done) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35 }} className="text-center py-4">
        <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6" style={{ background: `${TOKEN.greenDark}12` }}>
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={TOKEN.greenDark} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
          </svg>
        </div>
        <h2 className="text-2xl font-bold mb-2" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>Подтвердите email</h2>
        <p className="text-base mb-3" style={{ color: TOKEN.muted }}>Мы отправили письмо на <strong style={{ color: TOKEN.brown }}>{email || "ваш email"}</strong></p>
        <p className="text-sm mb-6" style={{ color: TOKEN.muted }}>Перейдите по ссылке в письме, чтобы завершить регистрацию. Ссылка действительна 24 часа.</p>
        <div className="rounded-xl p-4 text-sm text-left" style={{ background: `${TOKEN.amber}12`, border: `1px solid ${TOKEN.amber}30` }}>
          <strong style={{ color: TOKEN.brown, display: "block", marginBottom: 4 }}>💡 Для разработчика</strong>
          <p style={{ color: TOKEN.muted }}>Ссылка подтверждения отображается в панели администратора в разделе «Пользователи».</p>
        </div>
        <button onClick={() => setDone(false)} className="mt-6 text-sm font-semibold" style={{ color: TOKEN.greenDark }}>Зарегистрироваться с другим email</button>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35 }}>
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>Создать аккаунт</h1>
        <p className="text-base" style={{ color: TOKEN.muted }}>Присоединяйтесь к сообществу фермеров Беларуси.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <InputField label="Имя и фамилия" placeholder="Иванов Сергей" value={name} onChange={setName} required />
        <InputField label="Email" type="email" placeholder="farmer@example.by" value={email} onChange={setEmail} required />

        {/* Role select */}
        <div>
          <label className="block text-sm font-semibold mb-1.5" style={{ color: TOKEN.brown }}>Роль</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { key: "user", label: "Фермер", icon: "🌾" },
              { key: "author", label: "Агроном", icon: "🔬" },
              { key: "supplier", label: "Поставщик", icon: "🚚" },
            ].map(r => (
              <button key={r.key} type="button" onClick={() => setRole(r.key)}
                className="flex flex-col items-center gap-1 py-3 rounded-xl border-2 text-sm font-semibold transition-all"
                style={{ borderColor: role === r.key ? TOKEN.greenDark : TOKEN.beigeDeep, background: role === r.key ? `${TOKEN.greenDark}08` : "transparent", color: role === r.key ? TOKEN.greenDark : TOKEN.muted }}
              >
                <span className="text-xl">{r.icon}</span>
                <span>{r.label}</span>
              </button>
            ))}
          </div>
        </div>

        <InputField label="Пароль" type="password" placeholder="Не менее 8 символов" value={password} onChange={setPassword} required />
        <InputField label="Подтвердите пароль" type="password" placeholder="Повторите пароль" value={confirm} onChange={setConfirm} required />

        {password && confirm && password !== confirm && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs" style={{ color: "#D04040" }}>Пароли не совпадают</motion.p>
        )}

        {/* Password strength */}
        {password && (
          <div>
            <div className="flex gap-1 mt-1">
              {[1,2,3,4].map(i => (
                <div key={i} className="flex-1 h-1 rounded-full transition-colors"
                  style={{ background: password.length >= i * 3 ? (password.length >= 10 ? TOKEN.greenDark : TOKEN.amber) : TOKEN.beigeDeep }}
                />
              ))}
            </div>
            <p className="text-xs mt-1" style={{ color: TOKEN.muted }}>
              {password.length < 6 ? "Слабый" : password.length < 10 ? "Средний" : "Надёжный"} пароль
            </p>
          </div>
        )}

        {/* Agreement */}
        <label className="flex items-start gap-3 cursor-pointer">
          <div
            className="w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all"
            style={{ borderColor: agree ? TOKEN.greenDark : TOKEN.beigeDeep, background: agree ? TOKEN.greenDark : "transparent" }}
            onClick={() => setAgree(p => !p)}
          >
            {agree && <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
          </div>
          <span className="text-sm" style={{ color: TOKEN.brownLight }}>
            Я согласен(-на) с <a href="/terms" className="font-semibold" style={{ color: TOKEN.greenDark }}>условиями сервиса</a> и <a href="/privacy" className="font-semibold" style={{ color: TOKEN.greenDark }}>политикой конфиденциальности</a>
          </span>
        </label>

        <button type="submit" disabled={!agree || (password !== confirm && !!confirm)}
          className="w-full py-3.5 rounded-xl text-white font-semibold text-base transition-all"
          style={{ background: (!agree || (password !== confirm && !!confirm)) ? TOKEN.beigeDeep : TOKEN.greenDark, color: (!agree || (password !== confirm && !!confirm)) ? TOKEN.muted : "#fff", cursor: (!agree || (password !== confirm && !!confirm)) ? "not-allowed" : "pointer" }}
          onMouseEnter={e => { if (agree) (e.currentTarget as HTMLElement).style.background = "#3a6347"; }}
          onMouseLeave={e => { if (agree) (e.currentTarget as HTMLElement).style.background = TOKEN.greenDark; }}
        >
          Создать аккаунт
        </button>
      </form>

      <p className="text-center text-sm mt-6" style={{ color: TOKEN.muted }}>
        Уже есть аккаунт?{" "}
        <button onClick={onSwitch} className="font-semibold" style={{ color: TOKEN.greenDark }}>Войти</button>
      </p>
    </motion.div>
  );
}

export default function AuthPages() {
  const [mode, setMode] = useState<"login" | "register">("login");

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", minHeight: "100vh", display: "flex" }}>
      {/* Left: form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12" style={{ background: TOKEN.surface }}>
        <div className="w-full max-w-md">
          {/* Logo */}
          <a href="/" className="flex items-center gap-2.5 mb-10 group">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold" style={{ background: TOKEN.greenDark }}>А</div>
            <span className="font-bold text-xl" style={{ fontFamily: "'Playfair Display', serif", color: TOKEN.brown }}>AgroWiki</span>
          </a>

          <AnimatePresence mode="wait">
            {mode === "login" ? (
              <LoginForm key="login" onSwitch={() => setMode("register")} />
            ) : (
              <RegisterForm key="register" onSwitch={() => setMode("login")} />
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Right: image panel */}
      <div className="hidden lg:flex w-[45%] relative overflow-hidden" style={{ background: TOKEN.brown }}>
        <img
          src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=900&q=80&auto=format&fit=crop"
          alt="Поле на закате"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="relative z-10 flex flex-col justify-end p-12 text-white">
          <div className="mb-6">
            <div className="flex gap-1 mb-4">
              {[1,2,3,4,5].map(s => (
                <svg key={s} width="16" height="16" viewBox="0 0 24 24" fill={TOKEN.amber} stroke={TOKEN.amber} strokeWidth="2">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.86L12 17.77l-6.18 3.26 1.18-6.86-5-4.87 6.91-1.01z"/>
                </svg>
              ))}
            </div>
            <p className="text-lg leading-relaxed mb-4 font-medium" style={{ fontFamily: "'Playfair Display', serif" }}>
              «AgroWiki помогает мне вести учёт стада и получать своевременные советы. Это как иметь агронома под рукой.»
            </p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-bold text-sm">И</div>
              <div>
                <p className="font-semibold text-sm">Иванов Сергей Петрович</p>
                <p className="text-xs opacity-60">Фермер, Брестская область</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-6 border-t" style={{ borderColor: "rgba(255,255,255,0.2)" }}>
            {[
              { value: "340+", label: "хозяйств" },
              { value: "1 200+", label: "статей" },
              { value: "0 руб.", label: "навсегда" },
            ].map(s => (
              <div key={s.label}>
                <div className="text-2xl font-bold mb-0.5" style={{ fontFamily: "'Playfair Display', serif" }}>{s.value}</div>
                <div className="text-xs opacity-60">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
