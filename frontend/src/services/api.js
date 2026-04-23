
const BASE = '/api'

function handleResponse(res) {
  if (!res.ok) {
    throw new Error(`API error ${res.status}: ${res.statusText}`)
  }
  if (res.status === 204) return null
  return res.json()
}

// GET /api/images — fetches all images, optionally filtered by tag
export async function getImages(tag) {
  const url = tag ? `${BASE}/images?tag=${encodeURIComponent(tag)}` : `${BASE}/images`
  const res = await fetch(url)
  return handleResponse(res)
}

// GET /api/images/:id — fetches a single image by id
export async function getImage(id) {
  const res = await fetch(`${BASE}/images/${id}`)
  return handleResponse(res)
}

// POST /api/images — creates a new image, returns the created object
export async function createImage(data) {
  const res = await fetch(`${BASE}/images`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  return handleResponse(res)
}

// PUT /api/images/:id — updates an existing image, returns the updated object
export async function updateImage(id, data) {
  const res = await fetch(`${BASE}/images/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  return handleResponse(res)
}

// DELETE /api/images/:id — deletes an image, returns null on success
export async function deleteImage(id) {
  const res = await fetch(`${BASE}/images/${id}`, { method: 'DELETE' })
  return handleResponse(res)
}

// GET /api/tags — fetches all unique tags
export async function getTags() {
  const res = await fetch(`${BASE}/tags`)
  return handleResponse(res)
}
