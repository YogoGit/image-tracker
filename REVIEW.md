# Code Review — Image Tracker

Reviewer: Review Agent  
Date: 2026-04-23

---

## Contract Audit

**POST /api/images**
`MISMATCH: POST /api/images — API Spec requires HTTP 201 Created; backend returns HTTP 200 OK`

**GET /api/images**
`OK: GET /api/images — route, query param, and response shape match`

**GET /api/images/:id**
`OK: GET /api/images/:id — route, 404 on missing, response shape match`

**PUT /api/images/:id**
`OK: PUT /api/images/:id — route, 404 on missing, response shape match`

**DELETE /api/images/:id**
`OK: DELETE /api/images/:id — route, 404 on missing, 204 on success match`

**GET /api/tags**
`OK: GET /api/tags — route and response shape (string array) match`

---

## Frontend Review

- **App** ✓ exists, routes correctly wired
- **NavBar** ✓ exists, no data fetching required
- **ImageListPage** ✓ exists, loading + error states handled, orchestrates children
- **TagFilterBar** ✓ exists, PropTypes defined
- **ImageGrid** ✓ exists, empty state rendered
- **ImageCard** ✓ exists, PropTypes defined, calls DELETE endpoint on confirm
- **AddImageButton** ✓ exists, PropTypes defined
- **AddImageModal** ✓ exists, calls POST endpoint; minor UX issue — form fields are not reset when the modal is closed without submitting and then reopened
- **ImageDetailPage** ✓ exists, loading + error states handled, toggles edit mode
- **ImageDetail** ✓ exists, PropTypes defined
- **EditImageForm** ✓ exists, PropTypes defined, calls PUT endpoint

**Frontend quality: 4/5** — All components are present and functional with proper loading/error states; the one UX gap is stale form state on modal reopen.

---

## Backend Review

- **GET /api/images** ✓ fully implemented, uses transaction, try/catch, returns 200
- **POST /api/images** ✗ returns `HttpStatusCode.OK` (200) — spec requires `HttpStatusCode.Created` (201)
- **GET /api/images/:id** ✓ fully implemented, 404 on missing, try/catch
- **PUT /api/images/:id** ✓ fully implemented, 404 on missing, try/catch, updates `updatedAt`
- **DELETE /api/images/:id** ✓ fully implemented, deletes ImageTags first, 204 on success, 404 on missing
- **GET /api/tags** ✓ fully implemented, sorted alphabetically, try/catch
- All DB access is wrapped in Exposed transactions ✓
- No raw SQL string interpolation — Exposed parameterized queries throughout ✓
- Error handling present on all routes ✓

**Backend quality: 4/5** — Solid implementation with one HTTP status code bug on the POST route; everything else matches the spec.

---

## Priority 1 — Fix Before Running

```
File: backend/src/main/kotlin/com/app/routes/ImageRoutes.kt
Issue: POST /api/images returns HTTP 200 OK instead of the spec-required HTTP 201 Created.
       REST clients and test suites that check status codes will treat every image creation
       as a failure or ambiguous response.
Fix: In the post { } handler, change:
       call.respond(HttpStatusCode.OK, image)
     to:
       call.respond(HttpStatusCode.Created, image)
```

---

## Priority 2 — Fix Before Shipping

```
File: frontend/src/components/AddImageModal.jsx
Issue: Form state (title, url, description, tags) is never reset when the user closes the
       modal without submitting. If they open it, type something, cancel, and reopen it,
       they see stale data from the previous session.
Fix: Add a useEffect that resets all fields when `open` transitions from false to true:

  useEffect(() => {
    if (open) {
      setTitle('')
      setUrl('')
      setDescription('')
      setTagsInput('')
      setError(null)
    }
  }, [open])
```

---

## Priority 3 — Nice to Have

- `frontend/src/components/` contains orphaned files from a previous build (AddExpenseButton, AddExpensePage, EditExpensePage, ExpenseDetail, ExpenseDetailPage, ExpenseForm, ExpenseRow, ExpenseTable, FilterBar, SummaryCard) — delete these to avoid confusion.
- `ImageCard.jsx` uses `window.confirm()` for delete confirmation; consider a small inline confirmation UI to avoid the browser-native dialog.
- The `UpdateImageRequest` data class does not distinguish between "field not provided" and "field set to null" — clearing `description` via the PUT endpoint is not possible without a dedicated nullable field strategy.

---

## Quick Win

**Change the POST status code — 1 line, fixes a contract violation.**

Before (`ImageRoutes.kt`, inside the `post { }` handler):
```kotlin
call.respond(HttpStatusCode.OK, image)
```

After:
```kotlin
call.respond(HttpStatusCode.Created, image)
```

This is the single highest-impact change: it brings the API into compliance with the spec, makes the frontend `createImage()` function behave correctly on HTTP-status-aware clients, and is the kind of bug that would be caught immediately in any integration test suite.
