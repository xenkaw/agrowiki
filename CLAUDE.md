# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

AgroWiki is a Node.js/Express/MySQL web platform for agricultural knowledge and farm management. It includes a Wiki knowledge base, farm accounting, product recommendations, an e-commerce store, supplier management, and a full admin panel with moderation.

**Stack:** Node.js 18+, Express 4.21, EJS templates, MySQL 8/MariaDB, Zod validation, Helmet security

## Common Commands

```bash
# Install dependencies
npm install

# Setup database (creates schema and seed data)
npm run db:setup

# Run server (port 3000)
npm start

# Run with auto-reload on file changes
npm run dev

# Validate JavaScript syntax
npm run check

# Backup database
npm run db:backup

# Restore database from SQL file
npm run db:restore -- storage/backups/name.sql
```

**Demo accounts** (created by db:setup):
- admin@agrowiki.local / admin123
- farmer@agrowiki.local / farmer123
- editor@agrowiki.local / editor123
- supplier@agrowiki.local / supplier123

## Architecture Overview

### Directory Structure

```
src/app.js                    Creates Express app with middleware pipeline
src/config/                   Environment, paths, roles/access, navigation
src/core/                     HTTP error handling, async wrapper, slug helpers
src/middleware/               Session, CSRF, RBAC, audit, flash messages
src/routes/index.js           Mounts all route modules
src/routes/                   Route handlers by domain (wiki, store, admin, etc.)
src/services/                 Shared business logic (requisites, farm operations)
src/utils/                    Form helpers, file upload handling
src/db.js                     MySQL pool with query/first/transaction helpers
src/security.js               Password hashing (scrypt), CSRF tokens, JSON safety
database/schema.sql           Complete database schema with indices
views/                        EJS templates (shells, partials, domain-specific)
public/assets/                CSS, JS, images
scripts/                      Setup, backup, restore, syntax check
storage/uploads/              User-uploaded files (photos, documents)
storage/backups/              SQL backup files
```

### Request Pipeline

1. Helmet + compression (security headers)
2. Body/JSON parsing (2MB limit)
3. Session management (7-day cookie)
4. Static assets & uploads serving
5. `attachUser` — loads user from session with roles
6. `flash` — one-time flash messages
7. `locals` — view helpers, navigation, cart count
8. `multipartForm` — file upload handling
9. `csrf` — CSRF token validation (except API, GET, HEAD, OPTIONS)
10. Route handlers
11. 404 handler
12. Error handler (JSON for `/api`, HTML for others)

### Role-Based Access Control

**Roles in code** (`src/config/access.js`):
- `user` — default for registered users
- `author` — can create wiki articles
- `editor` — can moderate article suggestions
- `moderator` — can hide dangerous content
- `supplier` — can manage their own products
- `admin` — full system access

**Role groups** (used for bulk checks):
- `ROLE_GROUPS.wikiWrite` — user, author, editor, moderator, admin
- `ROLE_GROUPS.editorial` — editor, moderator, admin
- `ROLE_GROUPS.moderation` — editor, moderator, admin
- `ROLE_GROUPS.administration` — admin only
- `ROLE_GROUPS.supplierArea` — supplier, admin

**Access enforcement:**
- `requireAuth` middleware — redirects to `/login?next=...` if not logged in
- `requireRole(...roles)` middleware — returns 403 if insufficient permissions
- Unprotected routes render 404 or error page for unauthorized access

### Database Design

All tables use InnoDB, UTF8MB4, named Primary Keys (`id INT UNSIGNED AUTO_INCREMENT`).

**Core entities:**
- `users` — account info, password hash (scrypt), reputation, active flag
- `user_roles` — many-to-many role assignment
- `farms` — farm record per user (can have multiple animals/fields)

**Wiki module:**
- `article_categories` — sections/subsections
- `articles` — published article with author, status, slug
- `article_versions` — version history of articles
- `article_sources` — external references for articles
- `reference_sources` — centralized source library
- `suggestions` — user-proposed edits to articles
- `suggestion_votes` — voting on suggestions (support/against/clarify)
- `comments` — article comments
- `ratings` — article usefulness ratings

**Farm accounting:**
- `animals` — livestock with photo, type, name, status
- `animal_weights` — weight tracking history
- `animal_events` — vaccinations, inspections, illness
- `animal_documents` — photo/files attached to animals
- `feeding_plans` — feeding plans for animals
- `animal_productivity` — milk, eggs, weight gain output
- `fields` — farm fields/plots
- `crop_cycles` — crop planting with season/year
- `field_operations` — work calendar entries
- `field_inputs` — fertilizer/pesticide applications
- `harvests` — yield records with storage location

**Store & suppliers:**
- `product_categories` — store product categories
- `products` — products with stock, price, supplier link
- `orders` — customer orders with frozen buyer/seller details
- `order_items` — items in order with snapshot price
- `supplier_applications` — new supplier applications
- `supplier_profiles` — approved supplier with requisites (organization type, UNP, addresses, bank details)
- `supplier_invites` — registration codes for suppliers

**Admin & moderation:**
- `audit_logs` — who did what, when, where, with IP and payload
- `reports` — user reports (spam, abuse, inappropriate content)
- `site_settings` — organization requisites, other global config
- `recommendations` — farm recommendation requests with status (open/adopted/modified/template/closed)

**Reference data:**
- `feed_items` — animal feed types (cached from DB or ref library)
- `agro_inputs` — fertilizers, pesticides, etc.

### Route Organization

Routes are mounted by domain module (`src/routes/index.js`):
- `/` — home, profile, auth
- `/wiki` — knowledge base (index, article view, create, edit, interactions)
- `/dashboard` — farm accounting (animals, fields, recommendations, overview)
- `/` — store (products, cart, orders)
- `/` — supplier (apply, register, products)
- `/admin` — admin panel (11 sub-routes for different admin sections)
- `/api` — REST endpoints for client-side requests

Within each module, sub-routers handle specific sections:
- `src/routes/wiki/index.js` — list & search
- `src/routes/wiki/article.js` — view, sources, versions, suggestions
- `src/routes/wiki/create.js` — new article
- `src/routes/wiki/edit.js` — edit & versioning
- `src/routes/wiki/interactions.js` — suggestions, votes, comments, ratings, reports

**Pattern:** Routes call services for business logic, then render views. Avoid SQL in routes; use `src/services/` for reusable logic.

### Key Patterns

**Async error handling:**
```js
const { asyncHandler } = require('../core/http');
router.get('/path', asyncHandler(async (req, res) => { ... }));
```
Wraps async handlers and passes errors to Express error handler.

**Database operations:**
```js
const { query, first, transaction } = require('../db');
const rows = await query('SELECT ... WHERE id = ?', [id]);
const user = await first('SELECT * FROM users WHERE id = ?', [id]);
await transaction(async (conn) => {
  await conn.execute('INSERT ...', [...]);
});
```
All queries are parameterized; use `?` placeholders.

**Input validation:**
```js
const { z } = require('zod');
const data = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email()
}).parse(req.body);
```
Parse `req.body` with Zod schemas; throws 400 on validation error (caught by asyncHandler).

**CSRF protection:**
All non-GET forms include `<input type="hidden" name="_csrf" value="<%= csrfToken %>">`.
POST/PUT/DELETE without valid CSRF returns 403.

**Audit logging:**
```js
const { audit } = require('../middleware/app');
await audit(req, 'action', 'entity_type', entityId, { key: 'value' });
```
Logs user, action, entity, payload, IP. Queryable in `/admin/audit`.

**Flash messages:**
```js
req.flash('success', 'Operation completed.');
res.redirect('/path');
```
One-time message displayed on next page render.

**File uploads:**
Files are multipart-parsed into `req.uploadedFiles` object.
Stored in `storage/uploads/` with random hash filename.
Always validate MIME type and file size before saving.

### View Hierarchy

**Shells** (page layout structure):
- `views/shells/public.ejs` — main layout with header/footer
- Rendered with `page`, `viewPath`, `title`, and view-specific data

**Pattern:**
```js
res.render('shells/public', {
  title: 'Page Title',
  page: 'identifier',
  viewPath: 'module/page',
  data: { ... }
});
```
The shell includes `views/module/page.ejs` and passes all variables.

**Partials** (reusable components):
- `views/partials/alerts.ejs` — flash message display
- `views/partials/pagination.ejs` — pagination controls
- `views/partials/table.ejs` — standard table rendering
- `views/partials/form-fields.ejs` — common form inputs

## Development Notes

### Current Defence Priorities

Before starting any substantial work, read `docs/CURRENT_DEFENCE_FIX_PLAN.md`. It contains the current defence-critical plan for the editor, Wiki article page, supplier products, checkout payment simulation, dashboard UX review, and site-wide error handling. When it conflicts with older audit notes, treat `docs/CURRENT_DEFENCE_FIX_PLAN.md` as the more current source.

Key current priorities:
- Editor media must prefer uploaded files for covers, galleries, and video; URL inputs are secondary fallbacks.
- Editors must see previews of selected and saved media, and must have quick links to preview/open articles.
- Article sources must support multiple sources, including existing `reference_sources` and manual source entries.
- Rich editor content must render on public article pages, but only through server-side sanitization or a strict allowlist. Do not output user/editor HTML directly with `<%- ... %>` unless it has been sanitized.
- Public article pages should avoid wasted side-column space: move rating and suggest-edit actions under the article text, collapse version history to the latest 3 entries, and show only the latest 5 comments by default.
- Supplier product media should mirror article media: uploaded gallery/video first, URL fallback second, visible previews, and quick open/preview links.
- Checkout must include a simulated card-payment step after order creation.
- User-facing form validation errors must be readable and shown on the current form or through flash/alert. Do not send users to raw Zod JSON error pages.

### Before Making Changes

1. Check `docs/ROUTE_MAP.md` for URL structure
2. Check `docs/RBAC_MATRIX.md` for role/permission rules
3. Review `docs/DATABASE_MAP.md` for entity schema
4. Check `docs/CURRENT_DEFENCE_FIX_PLAN.md` for current defence-critical priorities
5. Check existing similar routes for pattern consistency
6. Verify CSRF token is in POST/PUT/DELETE forms

### When Adding a New Feature

1. **Database:** Add table to `database/schema.sql` with proper indices and foreign keys
2. **Routes:** Create or extend route file in `src/routes/module/`
3. **Validation:** Add Zod schema in route or separate validation file; re-render forms with readable errors instead of exposing raw Zod errors
4. **Services:** Extract reusable logic to `src/services/`
5. **Middleware:** Add auth/role checks using `requireAuth`, `requireRole(...)`
6. **View:** Create EJS template in `views/module/`
7. **Audit:** Call `audit(req, action, entityType, entityId, payload)` for all mutations
8. **Navigation:** Add link to `src/config/navigation.js` if user-facing

### Common Tasks

**Add a new admin section:**
1. Create `src/routes/admin/module.js`
2. Import and mount in `src/routes/admin.js`
3. Require `requireRole(ROLES.ADMIN)` middleware
4. Create views in `views/admin/module/`
5. Add navigation entry in `src/config/navigation.js`

### Testing

See `docs/MANUAL_CHECKLIST.md` for comprehensive user scenario testing.
No automated tests in this MVP; manual checklist covers:
- Login & role-based access
- Wiki articles (create, edit, suggest, vote)
- Farm accounting (animals, fields, events)
- Store (cart, orders, suppliers)
- Admin operations (moderation, settings, user management)

## .env Variables

```env
APP_PORT=3000                           # Server port
APP_SECRET=change_this_secret           # Session encryption key
APP_URL=http://localhost:3000           # Public URL (used in emails, links)
DB_HOST=127.0.0.1                       # MySQL host
DB_PORT=3306                            # MySQL port
DB_USER=root                            # MySQL user
DB_PASSWORD=root                        # MySQL password
DB_NAME=agrowiki                        # Database name
DB_BACKUP_DIR=storage/backups           # Backup directory
```

In production, change `APP_SECRET` to a strong random string.

## File Upload Handling

Uploads are stored in `storage/uploads/` with a hashed filename to prevent collisions.

**Validation required:**
- Check MIME type (e.g., image/* for photos, application/pdf for documents)
- Check file size against limit (typically < 2MB for images, < 10MB for documents)
- Sanitize original filename or ignore it
- Use `crypto.randomBytes` to generate safe storage filename
- For editor articles and supplier products, uploaded files are the primary path for covers, galleries, and video. URL fields are secondary fallbacks only.
- Show previews of uploaded and saved media in editing forms wherever practical.

Example:
```js
const { multipartForm } = require('../utils/multipart');
// In middleware: app.use(multipartForm);
// In route: req.uploadedFiles['fieldname'] = { path, originalName, mimeType }
```

## Security Practices

- **Password hashing:** `crypto.scryptSync` with random salt (16 bytes), not bcrypt
- **CSRF:** Random 32-byte hex token, validated on all POST/PUT/DELETE
- **SQL injection:** All queries parameterized with `?` placeholders
- **XSS:** EJS auto-escapes `<%= ... %>` (use `<%- ... %>` only for trusted or sanitized HTML)
- **Rich content:** Editor/article HTML must be sanitized server-side or represented as safe structured blocks before public rendering
- **Session:** 7-day cookie, `httpOnly`, `sameSite=lax`, `secure` in production
- **Headers:** Helmet configured (CSP disabled for flexibility)

## Performance & Scaling

- MySQL connection pool (10 connections default, configurable)
- Compression middleware enabled
- Static assets served directly (browser cache)
- Upload directory separate from database
- No N+1 queries; group-fetch related data in routes

## Support Files

- `docs/ARCHITECTURE.md` — original design notes
- `docs/CURRENT_DEFENCE_FIX_PLAN.md` — current defence-critical fixes and verification plan
- `docs/MANUAL_CHECKLIST.md` — test scenarios for MVP
- `docs/ROUTE_MAP.md` — all URLs and their purposes
- `docs/RBAC_MATRIX.md` — role and permission matrix
- `docs/DATABASE_MAP.md` — entity relationship overview
- `docs/MODULE_MAP.md` — file-by-file module responsibility
- `README.md` — user-facing installation & feature overview

---

## TZ Gap Analysis & Work Plan

Technical specification: `H:\Дипломы\ТЗ Суринович животноводство и сельхоз.docx`

### Known Deviations from TZ (must fix before defence)

1. **Suggestions on article page** — show only top 3–4 by votes, rest behind "see all" link.
   - Files: `src/routes/wiki/article.js`, `views/wiki/article.ejs`, new route `/wiki/articles/:slug/suggestions`

2. **Accepted "side" suggestions** — no dedicated "Alternative practices" block on article page.
   - Files: `views/wiki/article.ejs`

3. **Admin suggestion review** — must show merged preview + editable textarea before applying.
   - Files: `src/routes/admin/moderation.js`, `views/admin/moderation.ejs`, new GET `/moderation/suggestions/:id/preview`

4. **Email confirmation** — `email_verified_at` is set to NOW() on register; no real flow.
   - Files: `src/routes/auth.js`, `database/schema.sql` (add token table), new route `/verify/:token`

5. **Source URL mask** — `official_url` field has no URL validation in form or Zod schema.
   - Files: `src/routes/wiki/shared.js`, `views/wiki/new.ejs`, `views/wiki/edit.ejs`

6. **Recommendations engine** — currently just full-text search. TZ requires rule-based generation
   from animal/field parameters with `reason`, `action_text`, and source references.
   - Files: new `src/services/recommendations.service.js`, `src/routes/dashboard/recommendations.js`

7. **Save recommendation as template** — status='template' exists in DB, no UI for it.
   - Files: `views/dashboard/recommendations.ejs`

8. **Section icons** — Livestock / Crops icons missing in wiki index and sidebar.
   - Files: `views/wiki/index.ejs`, `public/assets/css/`

9. **Cart icon in header** — must be a standalone nav tab with icon + badge.
   - Files: `src/config/navigation.js`, header partial/shell

10. **"Profile" in main nav** — TZ requires: Вики / Дэшборды / Магазин / Профиль.
    - Files: `src/config/navigation.js`

11. **Moderation log with search** — `audit_logs` not filterable by moderation actions in UI.
    - Files: new admin route, new view `views/admin/moderation-log.ejs`

12. **Starter content** — 20–50 base articles required by TZ (stage 5 of development plan).
    - Files: `scripts/setup-db.js` (seed data)

### Out of TZ (present as extensions, not mismatches)

- Supplier role, supplier applications/invites/profiles
- `site_settings` table, org requisites
- Buyer/seller snapshot in orders
- Extended `/profile` personal cabinet

### Pending Extensions (post-MVP, lower priority)

- Animal groups (herd / fattening batch)
- Reproduction calendar
- Feed stock & write-offs
- Cost per animal / group
- Field maps
- Equipment & labour tracking
- Fertilizer normalization by soil analysis
- Promo codes / discounts
- Payment / delivery simulation
- Recommended products from recommendations
