# Dashboard UX Plan

> Created as part of the defence preparation audit. Describes current state, identified gaps, and what to do before/after defence.

## What Works Now

- **Overview page** (`/dashboard`): farm name, hero header with quick-nav chips (Animals, Fields, Recommendations, Store, Wiki), stat tiles (animal count, field count), recent events list, and recommendations counter badge. Clean layout.
- **Animals list** (`/animals`): filterable by type/status, photo thumbnail, quick-link to individual animal, inline stat summary. Works end-to-end.
- **Animal detail** (`/animals/:id`): weight history chart (Chart.js), events log, productivity records, document uploads, feeding plan — all functional and connected to DB.
- **Fields list** (`/fields`): area, crop cycles, status badge. Functional.
- **Field detail** (`/fields/:id`): crop cycle list, field operations (work calendar), inputs (fertilizers/pesticides), harvests — all writable.
- **Recommendations** (`/recommendations`): stat tiles (open/accepted/templates), full-text search for generating recs, list with status badge, accept/modify/close actions, save-as-template button.

## What Is Confusing

1. **Recommendations are full-text search, not rule-based.** The user types a query like "вакцинация КРС" and gets back Wiki articles, not parameter-driven recommendations. This diverges from the TZ which calls for rule-based generation (animal type + last event date + field crop stage → specific recommendations with `reason` and `action_text`).

2. **"Сохранить как шаблон" button is invisible.** The `template` status is present in the DB and partially shown in the UI (templateRecs filter exists in the view), but no button is shown in the recommendations list to mark a recommendation as a template. The `status='template'` DB field is never set from the UI.

3. **No empty-state guidance.** When a new farmer has no animals or fields, the dashboard shows empty tiles with no call-to-action explaining what to do first. Users are expected to discover `/animals` and `/fields` on their own.

4. **Animal weight history chart has no date range selector.** For animals with many weight records, all points are shown on one chart. A simple "last 30 / 90 / all" toggle would significantly improve readability.

5. **Feeding plan UX is basic.** You can add a feeding plan entry (feed type, quantity, times per day), but there's no "apply plan to today" shortcut and no summary of total daily intake. It's a raw list.

6. **Field operations list is a plain table** with no grouping by month/season. For fields with many operations, this becomes hard to scan.

7. **No cross-entity navigation.** From an animal's page there's no shortcut to "recommendations for this animal type." From a field, no shortcut to "Wiki articles for this crop." These would dramatically reduce navigation friction.

## What Is Missing Before Defence

### High priority

1. **"Сохранить как шаблон" button** on recommendations list — one-click to set `status='template'`. The DB column exists; only the form button is missing. (15 min fix)

2. **Empty-state cards** for animals and fields lists — show a helpful card with "Добавьте первое животное" when the list is empty. Currently shows an empty table row with minimal text. (30 min fix)

3. **Recommendations section: show templates separately** — the recommendations view already splits `templateRecs` and `activeRecs` in JS but only renders `activeRecs` in the main table. Add a collapsible "Шаблоны" section below to display `templateRecs`. (30 min fix)

### Medium priority

4. **Cross-entity links** — on each animal detail page add a "Рекомендации для {{type}}" link pointing to `/recommendations?q={{type}}`. On each field add a "База знаний по {{crop}}" link pointing to `/wiki?q={{crop}}`. (1 hour)

5. **Recommendations: show reason and action text prominently** — the current cards show title and status, but `reason` and `action_text` fields exist in DB. Render these as the primary content of each recommendation card. (30 min)

## What Belongs to Post-MVP

- Rule-based recommendations engine (replaces full-text search; requires `recommendations.service.js` with parameter-driven logic).
- Animal weight chart date range filter.
- Feed stock tracking and write-off workflow.
- Field operation grouping by season.
- Cost-per-animal/group analytics.
- Export to PDF/Excel.

## Files to Touch for Before-Defence Fixes

| Fix | Files |
|-----|-------|
| Save-as-template button | `views/dashboard/recommendations.ejs`, `src/routes/dashboard/recommendations.js` (already has the route) |
| Empty state — animals | `views/dashboard/animals.ejs` |
| Empty state — fields | `views/dashboard/fields.ejs` |
| Template section in recommendations view | `views/dashboard/recommendations.ejs` |
| Cross-entity links | `views/dashboard/animal.ejs`, `views/dashboard/field.ejs` |
| Reason/action_text in rec cards | `views/dashboard/recommendations.ejs` |
