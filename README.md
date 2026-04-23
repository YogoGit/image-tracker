# Image Tracker

A full-stack web app for cataloguing images with tags. Browse your collection in a responsive gallery, filter by tag, and manage images with full CRUD support.

Built by a multi-agent pipeline using Claude Code.

## Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + CSS Modules |
| Backend | Kotlin + Ktor 2 + Exposed ORM |
| Database | SQLite |

## Features

- Gallery view with responsive grid layout
- Filter images by tag
- Add images by URL with title, description, and tags
- Edit image details inline
- Delete images
- 3 seed images loaded on first run

## Prerequisites

- JDK 21+
- Node.js 18+
- Gradle (or use the wrapper: `./gradlew`)

## Running Locally

**1. Start the backend**

```bash
cd backend
./gradlew run
```

API runs at `http://localhost:3001`. First run downloads dependencies (~1–2 min).

**2. Start the frontend**

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173`.

## API Endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/api/images` | List all images (optional `?tag=` filter) |
| POST | `/api/images` | Create a new image |
| GET | `/api/images/:id` | Get a single image |
| PUT | `/api/images/:id` | Update an image |
| DELETE | `/api/images/:id` | Delete an image |
| GET | `/api/tags` | List all tags |

## Resetting the Database

```bash
rm backend/data/app.db   # Mac/Linux
```

Restart the backend — tables and seed data are recreated automatically.
