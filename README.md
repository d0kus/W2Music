# W2Music — Music Playlist Manager

Assignment 2 for **Web Technologies 2 (Back End)**: a RESTful web application migrated to **Express.js** with a layered architecture, full CRUD operations, advanced querying (filtering, search, sorting, pagination), reusable validation middleware, centralized error handling, and an interactive frontend dashboard. Data is persisted asynchronously in a JSON file.

## Team (Group SE-2507)
- Diyar Umarov
- Aibek Mukhat
- Arsen Zeinabil
- Kuttybay Tangatar

## Project Overview
- **Topic:** Music Playlist Manager (#13)
- **Main resource:** `songs` (`id`, `title`, `artist`, `album`, `durationSec`, `genre`, `isFavorite`)
- **Original filter field:** `artist`
- **Business rules & statistics:** duplicate `(title + artist)` prevention (`409 Conflict`), server-generated UUIDs, protected `id` field, and live library statistics (`/api/songs/stats`)

## Project Structure
```text
W2Music/
├── server.js                      # Starts HTTP server on process.env.PORT || 3000
├── app.js                         # Configures Express middleware, static files, routes, and error handlers
├── package.json                   # ES modules ("type": "module"), Express dependency, npm scripts
├── package-lock.json
├── README.md
├── routes/
│   └── songs.routes.js            # Express Router mapping HTTP methods/paths + 405 handlers
├── controllers/
│   └── songs.controller.js        # Thin HTTP request/response handlers
├── services/
│   └── songs.service.js           # Business logic: querying, sorting, pagination, duplicate check, stats
├── repositories/
│   └── songs.repository.js        # Async JSON file persistence (node:fs/promises)
├── middleware/
│   ├── logger.js                  # Assigns requestId, logs requests to console and logs/requests.log
│   ├── validateSong.js            # Reusable validation middleware for POST, PUT, and PATCH
│   ├── notFound.js                # 404 handler (JSON for /api/*, HTML for non-API routes)
│   └── errorHandler.js            # Centralized error handler (400, 404, 405, 409, 500)
├── data/
│   └── songs.json                 # Persistent JSON dataset (22 songs)
├── public/
│   ├── index.html                 # Interactive dashboard markup + native <dialog> modals
│   ├── style.css                  # Dark theme styling
│   └── app.js                     # Client-side Fetch API integration with safe DOM (textContent)
└── logs/
    └── requests.log               # Generated request log file (ignored by Git)
```

## How to Run

Requires Node.js (LTS).

```bash
# Install dependencies
npm install

# Start the server
npm start

# Start in watch mode (development)
npm run dev
```

Open the application in your browser at `http://localhost:3000` (or the port specified in `PORT`).

## API Endpoints

| Method | Endpoint | Description | Status |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Serves the interactive dashboard (`public/index.html`) | `200` |
| `GET` | `/style.css`, `/app.js` | Serves static frontend assets via `express.static()` | `200` |
| `GET` | `/api/songs` | Returns paginated songs (`{ data, pagination }`) with optional query params | `200` / `400` |
| `GET` | `/api/songs/stats` | Returns playlist statistics (`totalSongs`, `favoriteSongs`, `totalDurationSec`, `artistsCount`, `genresCount`) | `200` |
| `GET` | `/api/songs/:id` | Returns a single song by ID | `200` / `404` |
| `POST` | `/api/songs` | Validates payload, prevents duplicates, generates UUID, creates a song | `201` / `400` / `409` |
| `PUT` | `/api/songs/:id` | Completely replaces an existing song (keeps original `id`) | `200` / `400` / `404` / `409` |
| `PATCH` | `/api/songs/:id` | Partially updates submitted fields of an existing song | `200` / `400` / `404` / `409` |
| `DELETE` | `/api/songs/:id` | Deletes a song and returns an empty body | `204` / `404` |

### Query Parameters for `GET /api/songs`
All query parameters can be combined together:
- `artist` — Case-insensitive partial filter by artist name
- `search` — Case-insensitive partial search across `title`, `artist`, `album`, and `genre`
- `sort` — Sort field: `title`, `artist`, `album`, `genre`, or `durationSec`
- `order` — Sort direction: `asc` (default) or `desc`
- `page` — Page number (positive integer, default `1`)
- `limit` — Page size (`1`–`100`, default `10`)

Example:
```text
GET /api/songs?artist=weeknd&search=lights&sort=durationSec&order=desc&page=1&limit=5
```

### Error Handling
All API errors include a consistent JSON structure with `requestId`:
- `400 Bad Request` — Malformed JSON, invalid query parameters, or validation errors (`{ error: "Validation failed", details: [...] }`, including protected `id` checks and numeric ranges)
- `404 Not Found` — Unknown song ID or unknown API route (HTML `404` for unknown browser routes)
- `405 Method Not Allowed` — Unsupported HTTP method on a known API route (includes `Allow` header)
- `409 Conflict` — Duplicate song (`title` + `artist`) already exists
- `500 Internal Server Error` — Unexpected error or corrupted JSON storage (full details logged only in terminal; server remains running)

## Interactive Dashboard Features
- Live playlist statistics panel (`GET /api/songs/stats`)
- Create, view details (`GET /api/songs/:id`), edit (`PUT`), quick favorite toggle (`PATCH`), and delete (`DELETE`) with confirmation dialog — all via `fetch()` without page reloads
- API-driven search, artist filter, sorting, page size selector, and pagination controls
- Handling of `loading`, `empty`, `success`, and `error` states
- Safe DOM rendering using `document.createElement()` and `textContent` (no untrusted `innerHTML`)
