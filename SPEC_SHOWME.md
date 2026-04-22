# ShowMe - TV Streaming Platform

Migration spec: transform the posts CRUD app into a Netflix-style streaming catalog called **ShowMe**.

---

## 1. Data Model

### 1.1 Users (extend existing table)

Keep existing columns (`id`, `username`, `password_hash`, `role`).
Keep existing users: alice (user), bob (user), moderator (moderator).

New columns:

| Column        | Type    | Constraints              | Description                          |
|---------------|---------|--------------------------|--------------------------------------|
| `card_number` | INTEGER | nullable                 | Fake credit card (6 digits, not real)|
| `subscribed`  | BOOLEAN | NOT NULL DEFAULT false   | Whether user has an active plan      |

Subscription flow: after registering (or logging in without subscription), the user lands on a **Subscribe** screen where they enter a 6-digit card number. On submit, `card_number` and `subscribed=true` are saved. Already-subscribed users go straight to the catalog.

### 1.2 Content (replaces `posts` table)

| Column        | Type    | Constraints                        |
|---------------|---------|------------------------------------|
| `id`          | SERIAL  | PRIMARY KEY                        |
| `title`       | TEXT    | NOT NULL                           |
| `synopsis`    | TEXT    | NOT NULL DEFAULT ''                |
| `type`        | TEXT    | NOT NULL, CHECK IN ('movie','series') |
| `image_url`   | TEXT    | NOT NULL                           |
| `release_year`| INTEGER | NOT NULL                           |
| `created_by`  | INTEGER | FK -> users(id), NOT NULL          |

### 1.3 Season (new table, only for series)

| Column         | Type    | Constraints                           |
|----------------|---------|---------------------------------------|
| `id`           | SERIAL  | PRIMARY KEY                           |
| `content_id`   | INTEGER | FK -> content(id) ON DELETE CASCADE   |
| `season_number`| INTEGER | NOT NULL                              |
| `title`        | TEXT    | NOT NULL                              |
| `episode_count`| INTEGER | NOT NULL                              |

UNIQUE constraint on (`content_id`, `season_number`).

---

## 2. API Endpoints

### 2.1 Auth (update existing)

| Method | Path              | Auth     | Description                              |
|--------|-------------------|----------|------------------------------------------|
| POST   | `/auth/login`     | public   | Returns token + user info + `subscribed` |
| POST   | `/auth/register`  | public   | Creates user, returns token + user info  |
| POST   | `/auth/subscribe` | required | Receives `cardNumber` (6-digit int), sets `subscribed=true` |
| GET    | `/auth/me`        | required | Returns current user info (for subscription check on refresh) |

Login and register responses add the `subscribed` field:
```json
{
  "token": "...",
  "username": "alice",
  "userId": 1,
  "role": "user",
  "subscribed": true
}
```

Subscribe request:
```json
{ "cardNumber": 123456 }
```

### 2.2 Content (replaces `/posts`)

| Method | Path              | Auth       | Description                                  |
|--------|-------------------|------------|----------------------------------------------|
| GET    | `/content`        | required   | List all content. Query params: `type` (movie/series), `search` (title substring) |
| GET    | `/content/:id`    | required   | Detail with synopsis. If series, includes `seasons` array |
| POST   | `/content`        | moderator  | Create content (+ seasons if series)         |
| PUT    | `/content/:id`    | moderator  | Full update (+ replace seasons if series)    |
| DELETE | `/content/:id`    | moderator  | Delete content (cascade deletes seasons)     |

**GET /content** response:
```json
[
  {
    "id": 1,
    "title": "The Matrix",
    "type": "movie",
    "imageUrl": "https://picsum.photos/seed/matrix/300/450",
    "releaseYear": 1999
  }
]
```

**GET /content/:id** response (series example):
```json
{
  "id": 2,
  "title": "Breaking Bad",
  "synopsis": "A chemistry teacher turned drug lord...",
  "type": "series",
  "imageUrl": "https://picsum.photos/seed/bb/300/450",
  "releaseYear": 2008,
  "seasons": [
    { "id": 1, "seasonNumber": 1, "title": "Season 1", "episodeCount": 7 },
    { "id": 2, "seasonNumber": 2, "title": "Season 2", "episodeCount": 13 }
  ]
}
```

**POST /content** request (series):
```json
{
  "title": "Breaking Bad",
  "synopsis": "A chemistry teacher turned drug lord...",
  "type": "series",
  "imageUrl": "https://picsum.photos/seed/bb/300/450",
  "releaseYear": 2008,
  "seasons": [
    { "seasonNumber": 1, "title": "Season 1", "episodeCount": 7 },
    { "seasonNumber": 2, "title": "Season 2", "episodeCount": 13 }
  ]
}
```

For movies, the `seasons` field is omitted or ignored.

---

## 3. Frontend Screens

All UI text in **English**.

### 3.1 Login / Register Screen

Update existing `AuthScreen` component:
- Rebrand to "ShowMe" with streaming-themed logo/styling.
- Keep login and register tabs.
- All labels and messages in English.

### 3.2 Subscribe Screen

Shown when user is authenticated but `subscribed === false`.

- Heading: "Choose your plan" or similar.
- Fake form fields: full name (text), email (text), card number (6-digit integer input, `maxLength=6`, `type="number"`).
- A clear disclaimer: "This is a demo. No real payment is processed."
- Submit button: "Start Watching".
- On submit: calls `POST /auth/subscribe` with the card number.

### 3.3 Catalog Screen (main)

Replaces the current posts grid. Visible to all subscribed users and moderators.

- **Header**: "ShowMe" branding, search bar, user menu with logout.
- **Filter tabs**: "All", "Movies", "Series" (client-side or query param).
- **Search bar**: filters content by title (debounced, sends `search` query param to API).
- **Content grid**: cards arranged in a responsive grid.
- **Moderator button**: "Add Content" button only visible to moderators.

Each **ContentCard** shows:
- Poster image (from `imageUrl`).
- Title overlay at the bottom.
- Type badge: "Movie" or "Series" (small pill/tag on the card).
- Clicking the card navigates to the detail view.

### 3.4 Detail View

Opens when clicking a card (can be a modal or a full-screen overlay).

- Large poster image.
- Title, release year, type badge.
- Synopsis paragraph.
- If series: a "Seasons" section listing each season with its title and episode count.
- Moderator actions: "Edit" and "Delete" buttons (only for moderator role).

### 3.5 Content Form (moderator only)

Modal form for creating/editing content.

Fields:
- Title (text, required).
- Synopsis (textarea, required).
- Type (select: "Movie" or "Series").
- Image URL (text, required).
- Release Year (number, required).
- If type === "series": dynamic seasons section where moderator can add/remove seasons, each with season number, title, and episode count.

---

## 4. Seed Data

Keep existing users (alice, bob, moderator) with their current passwords.
Set all three as `subscribed=true` with fake card numbers.

### Content seed (12 items):

**Movies (6):**

| Title                    | Year | Synopsis |
|--------------------------|------|----------|
| The Last Frontier        | 2023 | A lone astronaut must survive on a dying space station while Earth goes silent. |
| Neon Shadows             | 2021 | In a rain-soaked cyberpunk city, a detective hunts a killer who leaves holographic clues. |
| The Clockmaker's Daughter| 2022 | A young woman inherits a mysterious clock shop and discovers each clock holds a trapped memory. |
| Iron Harvest             | 2020 | After a global blackout, a farming community defends its land against roving scavengers. |
| Echoes of Tomorrow       | 2024 | A physicist accidentally opens a portal to a parallel timeline and meets her other self. |
| The Silent Chef          | 2023 | A mute chef competes in the world's most prestigious cooking tournament and wins hearts. |

**Series (6):**

| Title               | Year | Seasons | Synopsis |
|----------------------|------|---------|----------|
| Dark Tides           | 2022 | 3       | A coastal town's dark secrets surface when a lighthouse keeper vanishes overnight. |
| Code Red             | 2021 | 2       | A team of ethical hackers uncovers a government surveillance program and goes rogue. |
| The Hollow Crown     | 2020 | 4       | Political intrigue and betrayal in a fictional European kingdom spanning decades. |
| Starbound Academy    | 2023 | 2       | Teenagers train at an orbital academy to become humanity's first interstellar pilots. |
| Midnight Diner       | 2019 | 5       | Each episode follows a different customer at a mysterious diner that only opens at midnight. |
| The Watcher          | 2024 | 1       | A true-crime podcaster becomes the target of the very killer she's been investigating. |

Season details auto-generated: Season N with episode counts between 6-12.

Images: use `https://picsum.photos/seed/{slug}/300/450` where `{slug}` is a URL-safe version of the title (e.g., `the-last-frontier`).

---

## 5. Backend Tests

Update all three test files to cover the new domain:

- **unit_testing.py**: Test content and season repository functions (CRUD), subscription logic, JWT (keep existing).
- **integration_testing.py**: Test routes + repository together with SQLite in-memory DB.
- **api_testing.py**: Test HTTP contract for `/content`, `/auth/subscribe`, `/auth/me` endpoints (mock repository).

---

## 6. Migration Notes

- The `posts` table is **dropped** and replaced by `content` + `season`.
- The `posts-crud` frontend directory can be renamed to `showme-ui` or kept as-is (internal name).
- `run.sh` and `tests.sh` require no structural changes (same Flask + Vite commands).
- All existing SCSS architecture (variables, mixins, global styles) is reused and extended with a streaming-themed color palette.
- The frontend stays as a single-page React app (no router needed). Screen switching is handled by state (login -> subscribe -> catalog, with modals for detail/form).
