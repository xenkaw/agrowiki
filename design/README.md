# AgroWiki — Design Components (warm-modern)

Premium React/Next.js UI components generated via Taste Skill (warm-modern style).
Use as implementation reference or migrate the project to this stack.

## Files — All 16 Screens

| File | Screen | Route |
|---|---|---|
| `LandingPage.tsx` | Главная (лендинг) | `/` |
| `WikiPage.tsx` | База знаний — главная | `/wiki` |
| `ArticlePage.tsx` | Карточка статьи | `/wiki/articles/:slug` |
| `SuggestEditForm.tsx` | Форма «Предложить правку» | `/wiki/articles/:slug/suggest` |
| `DashboardSelector.tsx` | Дэшборд — выбор раздела | `/dashboard` |
| `LivestockDashboard.tsx` | Дэшборд животноводства | `/animals` |
| `CropsDashboard.tsx` | Дэшборд растениеводства | `/fields` |
| `RecommendationsPage.tsx` | Рекомендации | `/recommendations` |
| `StoreCatalog.tsx` | Каталог магазина | `/store` |
| `ProductCard.tsx` | Карточка товара | `/store/:id` |
| `CartCheckout.tsx` | Корзина и оформление | `/cart` |
| `ProfilePage.tsx` | Профиль пользователя | `/profile` |
| `AdminPanel.tsx` | Панель администратора | `/admin` |
| `AuthPages.tsx` | Вход / Регистрация | `/login`, `/register` |
| `FarmDashboard.tsx` | (расширенный дэшборд фермы) | — |
| `WikiArticle.tsx` | (расширенная статья) | — |

## Setup

```bash
npm install framer-motion @phosphor-icons/react
```

Tailwind v3 required. Add to `tailwind.config.js`:
```js
content: ["./design/**/*.{ts,tsx}"]
```

## Typography

For the article page serif heading, wire up `Instrument_Serif` in `app/layout.tsx`:
```tsx
import { Instrument_Serif } from "next/font/google"
const serif = Instrument_Serif({ subsets: ["cyrillic"], weight: "400" })
// apply serif.className to the article h1
```

## Design tokens

```
Primary green:  #2D5B3F   hover: #234930
Page bg:        #FAFAF8   (warm near-white)
Card surface:   #FFFFFF
Border:         stone-200
Text:           stone-900
Muted:          stone-500
Alert surface:  amber-50/60 + amber-200 border
```

## Style: warm-modern

DESIGN_VARIANCE: 5 · MOTION_INTENSITY: 4 · VISUAL_DENSITY: 6 (app sections)

Key decisions:
- Stone family (warm grays) throughout — no cold blue-gray
- Forest green `#2D5B3F` as the single accent color
- Framer Motion for AnimatePresence collapses + staggered fade-up on mount
- CountUp animation on dashboard stat numbers
- Timeline dot layout for events (not a card stack)
- Accordion rows for orders (no modal pop-up, inline expand)
- Suggestion form behind collapsible — zero chrome when not in use
- Tables use dividers + hover bg, no nested card wrapping
- All interactive elements have hover, active (scale-[0.98]), focus-ring states
- Sticky sidebar on dashboard recommendations (top-20)
- Mobile: 2-col stat grid collapses gracefully, tables scroll horizontally
