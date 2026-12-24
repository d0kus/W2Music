# W2Music — Music Playlist Manager

Assignment 3 for **Web Technologies 2 (Back End)**: a RESTful Express.js web application backed by **PostgreSQL** (using the `pg` package with raw parameterized SQL queries, no ORM), two related tables (`genres` and `songs`), server-side external API integration (**iTunes Search API**), centralized database and HTTP error handling, and an interactive frontend dashboard.

## Team (Group SE-2507)
- Diyar Umarov
- Aibek Mukhat
- Arsen Zeinabil
- Kuttybay Tangatar

## Project Overview
- **Topic:** Music Playlist Manager (#13)
- **Database tables (one-to-many):**
  - `genres` (`id`, `name`) — reference table of music genres (9 initial genres)
  - `songs` (`id`, `title`, `artist`, `album`, `duration_sec`, `is_favorite`, `genre_id`) — main table linked to `genres(id)` via foreign key (22 initial songs)
- **API song representation:** `id`, `title`, `artist`, `album`, `durationSec`, `isFavorite`, `genreId`, `genre` (joined genre name)
- **External API:** iTunes Search API (`GET /api/external?query=...`), called from the server using `fetch()` and trimmed to 5 fields (`title`, `artist`, `album`, `genre`, `durationSec`)
- **Database rules & integrity:** database-generated identity PKs, `UNIQUE (title, artist)` (`23505` → `409 Conflict`), `CHECK (duration_sec > 0 AND duration_sec <= 3600)`, `FOREIGN KEY (genre_id) REFERENCES genres(id) ON DELETE RESTRICT` (`23503` → `400 Bad Request`)

## Project Structure
```text
W2Music/
├── server.js                         # Loads .env, starts HTTP server, verifies PostgreSQL connection
├── app.js                            # Configures Express middleware, static files, routes, error handlers
├── package.json                      # ES modules ("type": "module"), express, pg, dotenv, npm scripts
├── package-lock.json
├── .env.example                      # Environment variable template (without real credentials)
├── .gitignore                        # Excludes node_modules/, logs/, and .env
├── README.md
├── config/
│   └── db.js                         # Shared pg.Pool instance and pool error listener
├── db/
│   ├── schema.sql                    # CREATE TABLE statements, constraints, and FK index
│   └── seed.sql                      # Initial INSERT data (9 genres and 22 songs)
├── routes/
│   ├── songs.routes.js               # /api/songs routes + 405 handlers
│   ├── genres.routes.js              # /api/genres route + 405 handler
│   └── external.routes.js            # /api/external route + 405 handler
├── controllers/
│   ├── songs.controller.js           # Thin async HTTP handlers for songs
│   ├── genres.controller.js          # Thin async HTTP handler for genres
│   └── external.controller.js        # Thin async HTTP handler for external API search
├── services/
│   ├── songs.service.js              # ID parsing, query validation, sorting, pagination, stats
│   ├── genres.service.js             # Genres business layer
│   └── external.service.js           # Server-side fetch() to iTunes Search API + field mapping
├── repositories/
│   ├── songs.repository.js           # Parameterized SQL CRUD + JOIN + WHERE filtering/search
│   └── genres.repository.js          # Parameterized SQL queries for genres
├── middleware/
│   ├── logger.js                     # Assigns requestId, logs requests to console and logs/requests.log
│   ├── validateSong.js               # Reusable validation middleware for POST, PUT, and PATCH
│   ├── notFound.js                   # 404 handler (JSON for /api/*, HTML for non-API routes)
│   └── errorHandler.js               # Centralized handler for HTTP, External API (502), and PG errors
├── public/
│   ├── index.html                    # Interactive dashboard, <dialog> modals, genre selects, iTunes search
│   ├── style.css                     # Dark purple theme styling
│   └── app.js                        # Client-side Fetch API integration with safe DOM rendering
└── logs/
    └── requests.log                  # Generated request log file (ignored by Git)
```

## Database Design
- **`genres` (1) → `songs` (N):** each genre can be assigned to many songs, while each song references a single genre through `genre_id`.
- **Constraints:**
  - `id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY` on both tables
  - `genres.name VARCHAR(50) NOT NULL UNIQUE`
  - `songs.duration_sec INTEGER NOT NULL CHECK (duration_sec > 0 AND duration_sec <= 3600)`
  - `songs.genre_id INTEGER NOT NULL REFERENCES genres(id) ON DELETE RESTRICT`
  - `UNIQUE (title, artist)` on `songs`
  - Index `idx_songs_genreId` on `songs(genre_id)`
- **Delete behavior (`ON DELETE RESTRICT`):** PostgreSQL blocks deleting a genre while songs still reference it, preventing orphaned records or accidental mass-deletion of playlist tracks.

## How to Run

Requires **Node.js (LTS)** and **PostgreSQL**.

1. **Create an empty PostgreSQL database** (in pgAdmin or `psql`):
   ```sql
   CREATE DATABASE w2music;
   ```

2. **Initialize the schema and seed data** (in pgAdmin Query Tool or via `psql`):
   ```bash
   psql -U postgres -d w2music -f db/schema.sql
   psql -U postgres -d w2music -f db/seed.sql
   ```

3. **Configure environment variables:** copy `.env.example` to `.env` and set your PostgreSQL password:
   ```env
   PORT=3000
   DB_USER="postgres"
   DB_PASSWORD="your_password_here"
   DB_HOST="localhost"
   DB_NAME="w2music"
   DB_PORT="5432"
   EXTERNAL_API_URL="https://itunes.apple.com/search"
   ```

4. **Install dependencies and start the server:**
   ```bash
   npm install
   npm start        # Production mode
   npm run dev      # Watch mode (development)
   ```

Open `http://localhost:3000` in your browser.

## API Endpoints

| Method | Endpoint | Description | Status |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Serves the interactive dashboard (`public/index.html`) | `200` |
| `GET` | `/style.css`, `/app.js` | Serves static frontend assets via `express.static()` | `200` |
| `GET` | `/api/genres` | Returns all genres from PostgreSQL (`[{ id, name }, ...]`) | `200` |
| `GET` | `/api/songs` | Returns paginated songs (`{ data, pagination }`) with SQL `JOIN` and `WHERE` filtering/search | `200` / `400` |
| `GET` | `/api/songs/stats` | Returns playlist statistics (`totalSongs`, `favoriteSongs`, `totalDurationSec`, `artistsCount`, `genresCount`) | `200` |
| `GET` | `/api/songs/:id` | Returns a single song by numeric ID (non-numeric ID returns `400`) | `200` / `400` / `404` |
| `POST` | `/api/songs` | Validates payload and inserts a song into PostgreSQL (`RETURNING id` + `JOIN`) | `201` / `400` / `409` |
| `PUT` | `/api/songs/:id` | Completely replaces an existing song in PostgreSQL | `200` / `400` / `404` / `409` |
| `PATCH` | `/api/songs/:id` | Partially updates submitted fields of an existing song | `200` / `400` / `404` / `409` |
| `DELETE` | `/api/songs/:id` | Deletes a song from PostgreSQL and returns an empty body | `204` / `400` / `404` |
| `GET` | `/api/external?query=...` | Queries iTunes Search API from the server and returns up to 10 songs with 5 selected fields | `200` / `400` / `404` / `502` |

### Example `POST /api/songs` Request
```json
{
  "title": "Save Your Tears",
  "artist": "The Weeknd",
  "album": "After Hours",
  "durationSec": 215,
  "genreId": 2,
  "isFavorite": true
}
```

### Query Parameters for `GET /api/songs`
All query parameters can be combined together:
- `artist` — Case-insensitive partial filter by artist name (executed in SQL via `WHERE s.artist ILIKE $1`)
- `search` — Case-insensitive partial search across `title`, `artist`, `album`, and `genre` (executed in SQL via `WHERE ... ILIKE`)
- `sort` — Sort field: `title`, `artist`, `album`, `genre`, or `durationSec`
- `order` — Sort direction: `asc` (default) or `desc`
- `page` — Page number (positive integer, default `1`)
- `limit` — Page size (`1`–`100`, default `10`)

Example:
```text
GET /api/songs?artist=weeknd&search=hours&sort=durationSec&order=desc&page=1&limit=5
```

### Error Handling
All API errors return a consistent JSON structure with `requestId`:
- `400 Bad Request` — Malformed JSON, non-numeric song ID, invalid query/body validation, missing external search `query`, or PostgreSQL FK violation (`23503`: selected genre does not exist)
- `404 Not Found` — Unknown song ID, no results from external API, or unknown API route (HTML `404` for unknown browser routes)
- `405 Method Not Allowed` — Unsupported HTTP method on a known API route (includes `Allow` header)
- `409 Conflict` — PostgreSQL unique constraint violation (`23505`: song with the same `title` and `artist` already exists)
- `502 Bad Gateway` — External iTunes API unreachable or returned an invalid/error response
- `500 Internal Server Error` — Unexpected or database connection errors (e.g., PostgreSQL stopped); details are logged only to the terminal and the server stays running

## Interactive Dashboard Features
- Live playlist statistics panel (`GET /api/songs/stats`)
- Create and Edit forms with `<select>` genre dropdowns dynamically loaded from `GET /api/genres`
- Song cards and details modal displaying genre names (from SQL `JOIN`), not raw IDs
- Full CRUD (`POST`, `PUT`, `PATCH` Favorite toggle, `DELETE` with confirmation modal) persisted in PostgreSQL
- API-driven search, artist filter, sorting, page size selector, and pagination
- **Discover Songs (iTunes API)** section powered by `GET /api/external?query=...` with loading and error states
- Safe DOM rendering using `document.createElement()` and `textContent` (no `innerHTML`)
