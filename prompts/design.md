# Design Specification — Image Tracker

Backend: Kotlin + Ktor + Exposed + SQLite

---

## API Spec

### GET /api/images
- **Purpose:** List all images, optionally filtered by tag
- **Query params:** `tag` (string, optional) — filter by tag name
- **Request body:** none
- **Success response:** `200 OK`
  ```json
  [
    {
      "id": 1,
      "title": "string",
      "url": "string",
      "description": "string | null",
      "tags": ["string"],
      "createdAt": "ISO-8601 string",
      "updatedAt": "ISO-8601 string"
    }
  ]
  ```
- **Error responses:** none expected

---

### POST /api/images
- **Purpose:** Create a new image entry
- **Request body:**
  - `title` (string, required)
  - `url` (string, required)
  - `description` (string, optional)
  - `tags` (array of strings, optional)
- **Success response:** `201 Created`
  ```json
  {
    "id": 1,
    "title": "string",
    "url": "string",
    "description": "string | null",
    "tags": ["string"],
    "createdAt": "ISO-8601 string",
    "updatedAt": "ISO-8601 string"
  }
  ```
- **Error responses:**
  - `400 Bad Request` — missing required fields

---

### GET /api/images/:id
- **Purpose:** Retrieve a single image by ID
- **Request body:** none
- **Success response:** `200 OK`
  ```json
  {
    "id": 1,
    "title": "string",
    "url": "string",
    "description": "string | null",
    "tags": ["string"],
    "createdAt": "ISO-8601 string",
    "updatedAt": "ISO-8601 string"
  }
  ```
- **Error responses:**
  - `404 Not Found` — image does not exist

---

### PUT /api/images/:id
- **Purpose:** Update an existing image entry
- **Request body:**
  - `title` (string, optional)
  - `url` (string, optional)
  - `description` (string, optional)
  - `tags` (array of strings, optional) — replaces existing tags
- **Success response:** `200 OK` — updated image object (same shape as GET /api/images/:id)
- **Error responses:**
  - `400 Bad Request` — invalid body
  - `404 Not Found` — image does not exist

---

### DELETE /api/images/:id
- **Purpose:** Delete an image entry and its tag associations
- **Request body:** none
- **Success response:** `204 No Content`
- **Error responses:**
  - `404 Not Found` — image does not exist

---

### GET /api/tags
- **Purpose:** List all unique tags across all images
- **Request body:** none
- **Success response:** `200 OK`
  ```json
  ["string"]
  ```
- **Error responses:** none expected

---

## DB Schema

### Table: images
| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PRIMARY KEY AUTOINCREMENT |
| title | TEXT | NOT NULL |
| url | TEXT | NOT NULL |
| description | TEXT | NULL |
| created_at | TEXT | NOT NULL DEFAULT (datetime('now')) |
| updated_at | TEXT | NOT NULL DEFAULT (datetime('now')) |

### Table: tags
| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PRIMARY KEY AUTOINCREMENT |
| name | TEXT | NOT NULL UNIQUE |

### Table: image_tags
| Column | Type | Constraints |
|---|---|---|
| image_id | INTEGER | NOT NULL, FOREIGN KEY → images(id) ON DELETE CASCADE |
| tag_id | INTEGER | NOT NULL, FOREIGN KEY → tags(id) ON DELETE CASCADE |
| PRIMARY KEY | (image_id, tag_id) | composite |

---

## Component Tree

### App
- **Route:** root layout
- **Props:** none
- **Purpose:** Root component; sets up React Router and global layout
- **API endpoints:** none
- **Children:** NavBar, ImageListPage, ImageDetailPage

---

### NavBar
- **Route:** all routes
- **Props:** none
- **Purpose:** Top navigation bar with app title and link to home
- **API endpoints:** none
- **Children:** none

---

### ImageListPage
- **Route:** `/`
- **Props:** none
- **Purpose:** Main gallery page; fetches and displays all images with tag filter
- **API endpoints:** `GET /api/images`, `GET /api/tags`
- **Children:** TagFilterBar, ImageGrid, AddImageButton, AddImageModal

---

### TagFilterBar
- **Route:** `/`
- **Props:**
  - `tags: string[]`
  - `activeTag: string | null`
  - `onSelect: (tag: string | null) => void`
- **Purpose:** Renders clickable tag chips to filter the image grid
- **API endpoints:** none (receives tags as props)
- **Children:** none

---

### ImageGrid
- **Route:** `/`
- **Props:**
  - `images: Image[]`
  - `onDelete: (id: number) => void`
- **Purpose:** Renders a responsive grid of image cards
- **API endpoints:** none (receives images as props)
- **Children:** ImageCard

---

### ImageCard
- **Route:** `/`
- **Props:**
  - `image: Image`
  - `onDelete: (id: number) => void`
- **Purpose:** Displays image thumbnail, title, and tags; links to detail page; has delete button
- **API endpoints:** `DELETE /api/images/:id`
- **Children:** none

---

### AddImageButton
- **Route:** `/`
- **Props:**
  - `onClick: () => void`
- **Purpose:** Button that opens the AddImageModal
- **API endpoints:** none
- **Children:** none

---

### AddImageModal
- **Route:** `/`
- **Props:**
  - `open: boolean`
  - `onClose: () => void`
  - `onCreated: (image: Image) => void`
- **Purpose:** Modal form for creating a new image entry (title, URL, description, tags)
- **API endpoints:** `POST /api/images`
- **Children:** none

---

### ImageDetailPage
- **Route:** `/images/:id`
- **Props:** none (reads `:id` from URL)
- **Purpose:** Full detail view for one image; supports inline editing
- **API endpoints:** `GET /api/images/:id`, `PUT /api/images/:id`
- **Children:** ImageDetail, EditImageForm

---

### ImageDetail
- **Route:** `/images/:id`
- **Props:**
  - `image: Image`
  - `onEdit: () => void`
- **Purpose:** Renders the large image preview, title, description, and tag list; has Edit button
- **API endpoints:** none (receives image as props)
- **Children:** none

---

### EditImageForm
- **Route:** `/images/:id`
- **Props:**
  - `image: Image`
  - `onSaved: (image: Image) => void`
  - `onCancel: () => void`
- **Purpose:** Inline edit form for updating title, URL, description, and tags
- **API endpoints:** `PUT /api/images/:id`
- **Children:** none
