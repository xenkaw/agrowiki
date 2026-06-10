# Current Defence Fix Plan

This document is the current working priority list for Claude Code before defence. Treat it as more up-to-date than older audit notes when there is a conflict.

## Working Rule

Do not only make visual changes. For every changed workflow, verify the route, form, CSRF, validation, persistence, redirect/flash, and browser result. User-facing form errors must be shown near the form or through a clear alert/flash, not as raw Zod JSON on a separate error page.

Recommended skills when available:
- `qa-testing-playwright` for browser smoke checks and role scenarios.
- `frontend-design`, `design-review`, `ux-audit`, `responsiveness-check` for UI/UX, contrast, responsive layout, and interaction quality.

## Editor

Primary files:
- `src/routes/editor.js`
- `views/editor/form.ejs`
- `views/editor/index.ejs`
- `views/editor/preview.ejs`
- `views/editor/versions.ejs`
- `views/wiki/article.ejs`
- `database/schema.sql`
- `scripts/setup-db.js`
- `src/utils/multipart.js`

Required behaviour:
- Article cover, gallery images, and inline media must prefer uploaded files. URL input is only an additional fallback.
- Video must prefer uploaded files when supported by the existing upload pipeline. YouTube/Vimeo links are allowed as an additional option.
- Editors must see previews of selected and already saved images/videos in the form.
- Existing articles must support adding, removing, replacing, and reordering gallery images and video.
- Sources must be a real multi-source editor:
  - add several sources to an article;
  - choose from `reference_sources`;
  - add a manual source with title, type, year/status/note, and URL;
  - remove sources from an article;
  - validate URLs and show clear errors.
- Editor article rows need quick actions: edit, preview, and open published article.
- After create/update, show a success message with links to preview/open the article.
- Publishing must be reliable. If the UI has "pending review", the database and route logic must support that status, or the UI must use only real statuses.
- Mutations must call `audit`.
- Rich content saved by the editor must render on the public article page with sanitized HTML, gallery, video, links, quotes, lists, and headings.
- Never output editor HTML directly without server-side sanitization or a strict allowlist.

Validation requirements:
- Do client-side hints where useful, but enforce validation on the server.
- On invalid title, summary, category, content, source URL, video URL, file type, or file size, re-render the form with entered data and a readable Russian error.
- Do not silently ignore invalid media URLs.

## Wiki Article Page

Primary files:
- `src/routes/wiki/article.js`
- `views/wiki/article.ejs`
- `views/wiki/index.ejs`
- `public/assets/css/style.css`

Required behaviour:
- Version history on the article page must be a compact collapsible block showing only the latest 3 versions. A separate link/button can show the full history.
- Comments must show only the latest 5 by default.
- Additional comments open via "Показать остальные комментарии".
- Add comment sorting/filtering at least for newest/oldest; add "mine" for logged-in users when practical.
- Comment cards must show author, date, text, and moderator/admin actions when allowed.
- Move "Оценка полезности" and "Предложить правку" under the main article text. Do not keep them as right-column cards.
- The article content column should expand to use freed space.
- The Wiki/materials left sidebar must be hideable and restorable. The article text must resize when the sidebar is toggled. Persist this preference in `localStorage`.
- Verify the Wiki bottom block "Последние правки сообщества": real data, correct links, correct statuses, and useful empty state.

## Supplier Products

Primary files:
- `src/routes/supplier.js`
- `views/suppliers/products.ejs`
- `views/store/product.ejs`
- `views/store/index.ejs`
- `database/schema.sql`
- `scripts/setup-db.js`

Required behaviour:
- Supplier product forms must support a gallery of uploaded product photos, with URL fallback as secondary.
- Show previews of selected and saved product images.
- Editing a product must allow add/remove/replace media.
- Products must support video upload when supported by the upload pipeline, plus YouTube/Vimeo link fallback.
- Store product page must show product gallery and video.
- Supplier product list must include quick actions: open product, edit, preview, and view in store when published.
- After product create/update, show a success message and direct link to preview/open.

## Checkout And Payment Simulation

Primary files:
- `src/routes/store.js`
- `views/store/cart.ejs`
- `views/store/orders.ejs`
- `database/schema.sql`

Required behaviour:
- After order creation, add a simulated card payment step.
- The payment form should include masked card number, expiry `MM/YY`, CVC, cardholder name, order amount, fake processing state, success state, and validation errors.
- This is a simulation only; do not integrate a real payment provider.
- Add order payment fields if missing, such as `payment_status`, `payment_method`, and `payment_paid_at`.
- Invalid payment data must show errors on the payment page, not a raw error page.

## Dashboard Review

Primary files:
- `src/routes/dashboard/*`
- `views/dashboard/*`
- `src/services/*`

Required behaviour:
- Recheck livestock, crops, and recommendations workflows end to end.
- Improve small UX problems directly when low-risk.
- If larger work is needed, create `docs/DASHBOARD_UX_PLAN.md` with:
  - what works now;
  - what is confusing;
  - what is missing;
  - what should be done before defence;
  - what belongs to post-MVP.
- Keep common workflows short: create animal, add weight/event/productivity/document/feeding plan; create field, add operation/input/harvest; request recommendation.

## Site-Wide UX And Error Handling

Primary files:
- `src/core/http.js`
- `src/middleware/app.js`
- `src/app.js`
- `views/errors/*`
- `public/assets/css/style.css`
- all touched forms/routes

Required behaviour:
- Improve contrast where cards, panels, inputs, and active states blend into the background.
- Keep the current visual direction, but add clearer task-colour accents:
  - Wiki/materials;
  - dashboard/accounting;
  - store/products;
  - editor;
  - admin/moderation;
  - errors/destructive actions.
- Add clear hover, focus, and active states.
- Avoid new inline styles when the style belongs in CSS.
- Form validation errors must be readable in Russian and tied to the current form whenever possible.
- The checkout address validation error must not show raw Zod JSON.

## Final Verification

Run:

```bash
npm run check
npm run db:setup
npm start
```

Then verify with browser/Playwright:
- Editor creates an article with cover file, gallery files, video, and several sources.
- Editor edits an existing article and adds gallery/video.
- Published article shows sanitized rich content, gallery, video, sources, compact history, and comments.
- Comments show 5 by default and can reveal more.
- Supplier creates a product with gallery/video and can quickly open it.
- User opens product, sees gallery/video, adds to cart, checks out, and completes fake card payment.
- Form errors render in-place or through friendly alerts, never as raw Zod JSON pages.
