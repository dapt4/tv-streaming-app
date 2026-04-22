# ShowMe — Implementation Tasks

Dependency graph:

```
Backend:
  #10 User model + subscription
    └─> #11 Content + Season models
         └─> #12 Content repository
              └─> #13 Content routes
                   └─> #14 app.py + seed data
                        └─> #15 Backend tests

Frontend:
  #16 Types + API layer
    ├─> #17 AuthScreen + SubscribeScreen
    ├─> #18 Catalog + ContentCard
    ├─> #19 ContentDetail
    └─> #20 ContentForm
         └─ all 4 ─> #21 App.tsx wiring
         └─ all 4 ─> #22 ShowMe dark theme

Final:
  #15 + #21 + #22 ─> #23 Run tests + verify E2E
```

---

## Backend

### #10 — User model: add subscription fields
- [ ] Add `card_number` (Integer, nullable) column to `User` model
- [ ] Add `subscribed` (Boolean, NOT NULL DEFAULT false) column to `User` model
- [ ] Add `POST /auth/subscribe` endpoint — receives `{ cardNumber: int (6 digits) }`, sets `subscribed=true` and `card_number`
- [ ] Add `GET /auth/me` endpoint — returns current user info including `subscribed`
- [ ] Update login and register responses to include `subscribed` field
- [ ] Update `seed_users.py` to set existing users as `subscribed=true` with fake card numbers

### #11 — Content and Season models
- [ ] Create `Content` model (`id`, `title`, `synopsis`, `type` CHECK IN movie/series, `image_url`, `release_year`, `created_by` FK → users)
- [ ] Create `Season` model (`id`, `content_id` FK CASCADE, `season_number`, `title`, `episode_count`)
- [ ] Add UNIQUE constraint on (`content_id`, `season_number`)
- [ ] Add relationship `Content.seasons` → `Season`
- [ ] Remove `Post` model

### #12 — Content repository
- [ ] Create `repository/content.py`
- [ ] `find_all(type_filter=None, search=None)` — returns list with `id, title, type, imageUrl, releaseYear`
- [ ] `find_by_id(id)` — returns full detail; if series includes `seasons` array
- [ ] `create(data, seasons=[])` — inserts content + seasons for series
- [ ] `replace(id, data, seasons=[])` — full update, replaces seasons
- [ ] `delete(id)` — deletes content (seasons cascade)
- [ ] All dict keys in camelCase (`imageUrl`, `releaseYear`, `seasonNumber`, `episodeCount`)
- [ ] Remove `repository/posts.py`

### #13 — Content routes
- [ ] Create `routes/content.py` with Blueprint `/content`
- [ ] `GET /content` — query params: `type` (movie/series), `search` (title substring)
- [ ] `GET /content/:id` — full detail with seasons
- [ ] `POST /content` — moderator only, body includes optional `seasons`
- [ ] `PUT /content/:id` — moderator only
- [ ] `DELETE /content/:id` — moderator only
- [ ] All endpoints require `@jwt_required`
- [ ] Remove `routes/posts.py`

### #14 — app.py + seed data
- [ ] Register `content_bp` instead of `posts_bp` in `app.py`
- [ ] Create `scripts/seed_content.py` with 12 items:
  - 6 movies: The Last Frontier (2023), Neon Shadows (2021), The Clockmaker's Daughter (2022), Iron Harvest (2020), Echoes of Tomorrow (2024), The Silent Chef (2023)
  - 6 series: Dark Tides (2022, 3 seasons), Code Red (2021, 2 seasons), The Hollow Crown (2020, 4 seasons), Starbound Academy (2023, 2 seasons), Midnight Diner (2019, 5 seasons), The Watcher (2024, 1 season)
  - Images: `https://picsum.photos/seed/{slug}/300/450`
- [ ] Update `seed_users.py` to set `subscribed=true` and fake `card_number` for alice, bob, moderator

### #15 — Backend tests
- [ ] Rewrite `unit_testing.py` for content + season repository (find_all filters, find_by_id with seasons, create, replace, delete); keep JWT + password tests
- [ ] Rewrite `integration_testing.py` for content routes + real SQLite DB
- [ ] Rewrite `api_testing.py` for HTTP contract: `/content` CRUD, `/auth/subscribe`, `/auth/me`
- [ ] All 63+ tests passing

---

## Frontend

### #16 — Types and API layer
- [ ] Replace `types/post.ts` → `types/content.ts` with `Content`, `Season`, `ContentPayload`, `ContentListItem` interfaces
- [ ] Replace `api/posts.ts` → `api/content.ts` with `fetchContent`, `fetchContentById`, `createContent`, `updateContent`, `deleteContent`
- [ ] Update `api/auth.ts`: add `subscribe(cardNumber)`, `me()`, store/get `subscribed` in localStorage

### #17 — AuthScreen + SubscribeScreen
- [ ] Rebrand `AuthScreen` to ShowMe (logo, streaming theme, English text)
- [ ] Create `SubscribeScreen.tsx` — fields: name, email, card number (type=number, max 6 digits); disclaimer; "Start Watching" button; calls `POST /auth/subscribe`
- [ ] Create `SubscribeScreen.scss`
- [ ] Update `AuthScreen.scss` with ShowMe branding

### #18 — Catalog + ContentCard
- [ ] Create `ContentCard.tsx` — poster image, title overlay, type badge (Movie / Series); click opens detail
- [ ] Create `ContentCard.scss` — image-first card, dark theme
- [ ] Build catalog layout in `App.tsx` with filter tabs (All / Movies / Series), search bar, responsive grid
- [ ] Moderator-only "Add Content" button

### #19 — ContentDetail
- [ ] Create `ContentDetail.tsx` — large poster, title, year, type badge, synopsis
- [ ] If `type === 'series'`: seasons section with season number, title, episode count
- [ ] Moderator-only Edit / Delete buttons
- [ ] Create `ContentDetail.scss`

### #20 — ContentForm (moderator)
- [ ] Create `ContentForm.tsx` — fields: title, synopsis, type select (Movie/Series), imageUrl, releaseYear
- [ ] If `type === 'series'`: dynamic seasons list (add/remove rows with seasonNumber, title, episodeCount)
- [ ] Client-side validation
- [ ] Create `ContentForm.scss`

### #21 — App.tsx screen routing
- [ ] State machine: `unauthenticated` → AuthScreen → `authenticated + unsubscribed` → SubscribeScreen → `subscribed` → Catalog
- [ ] Wire all content CRUD handlers (create, edit, delete)
- [ ] Wire filter tabs and search (debounce)
- [ ] Wire detail modal
- [ ] Remove all post-related code
- [ ] All UI text in English

### #22 — ShowMe global theme
- [ ] Update `_variables.scss`: dark palette (deep blacks/grays, red accent `#E50914`, white text)
- [ ] Update `global.scss` for dark background
- [ ] Remove `PostCard.scss`, `PostDetail.scss`, `PostForm.scss`
- [ ] Keep `Modal.scss`, `Toast.scss`, `ConfirmDelete.scss` (update colors if needed)

---

## Final

### #23 — Run tests and verify E2E
- [ ] `poetry run pytest tests/ -v` — all passing
- [ ] Start `run.sh` — Flask + Vite both up
- [ ] Test: login as alice → subscribe flow → catalog loads with 12 items
- [ ] Test: filters (All / Movies / Series) and search bar
- [ ] Test: click card → detail modal with synopsis; series shows seasons
- [ ] Test: login as moderator → add content, edit, delete
- [ ] Test: session expiry toast
