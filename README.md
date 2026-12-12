# W2Music — Music Playlist Manager

Assignment 1 for **Web Technologies 2 (Back End)**: a web server and REST API built with pure Node.js built-in modules (`node:http`, `node:fs/promises`, `node:path`, `node:crypto`) without any external frameworks.

## Team
- Diyar Umarov
- Aibek Mukhat
- Arsen Zeinabil
- Kuttybay Tangatar

## Project Idea
- **Title:** Music Playlist Manager
- **Main resource:** `songs` (`title`, `artist`, `album`, `durationSec`, `genre`, `isFavorite`)
- **Filter field:** `artist`

## Project Structure
```text
W2Music/
├── server.js            # Creates HTTP server, connects logger, router, and 500 error handling
├── package.json         # ES modules ("type": "module") and npm scripts
├── README.md
├── modules/
│   ├── storage.js       # Async JSON file read/write (getAll, getById, create)
│   ├── router.js        # Manual HTTP routing, validation, and 400/404/405 responses
│   └── logger.js        # Logs every request to terminal and logs/requests.log
├── data/
│   └── songs.json       # Song records stored in JSON format
├── public/
│   ├── index.html       # Frontend UI (display, add, and filter songs)
│   ├── style.css        # Dark theme styling
│   └── app.js           # Client-side Fetch API integration
└── logs/
    └── requests.log     # Generated request log file
```

## How to Run

Requires Node.js (LTS). No external dependencies to install.

```bash
# Start the server
npm start

# Start in watch mode (development)
npm run dev
```

By default, the server runs at `http://localhost:3000` (or on the port set via `PORT` environment variable).

## API Endpoints

| Method | Path | Description | Status |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Serves the frontend HTML page | `200` |
| `GET` | `/style.css`, `/app.js` | Serves static CSS and JS files | `200` |
| `GET` | `/api/songs` | Returns all songs as JSON | `200` |
| `GET` | `/api/songs?artist=<value>` | Filters songs by artist (case-insensitive) | `200` |
| `GET` | `/api/songs/:id` | Returns one song by ID | `200` / `404` |
| `POST` | `/api/songs` | Validates body, generates UUID, saves new song | `201` / `400` |

### Error Responses
- `400 Bad Request` — Invalid JSON or missing/invalid song fields
- `404 Not Found` — JSON error for unknown `/api/...` routes or unknown song ID; HTML page for other routes
- `405 Method Not Allowed` — Unsupported HTTP method on known routes (includes `Allow` header)
- `500 Internal Server Error` — Unexpected server error (details logged only in terminal)
