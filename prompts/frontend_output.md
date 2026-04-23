
```json
// FILE: frontend/package.json
{
  "name": "image-tracker",
  "version": "1.0.0",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.22.0"
  },
  "devDependencies": {
    "vite": "^5.1.0",
    "@vitejs/plugin-react": "^4.2.1"
  }
}
```
Declares the project metadata, npm scripts, and dependencies for the React + Vite frontend.

```javascript
// FILE: frontend/vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
})
```
Configures Vite with React plugin and proxies all `/api` requests to the backend on port 3001.

```jsx
// FILE: frontend/src/main.jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
)
```
Entry point that mounts the React app inside a BrowserRouter for client-side routing.

```jsx
// FILE: frontend/src/App.jsx
import { Routes, Route } from 'react-router-dom'
import NavBar from './components/NavBar'
import ImageListPage from './components/ImageListPage'
import ImageDetailPage from './components/ImageDetailPage'

export default function App() {
  return (
    <>
      <NavBar />
      <Routes>
        <Route path="/" element={<ImageListPage />} />
        <Route path="/images/:id" element={<ImageDetailPage />} />
      </Routes>
    </>
  )
}
```
Root component that defines all routes and renders the NavBar on every page.

```javascript
// FILE: frontend/src/services/api.js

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
```
Exports one async function per API endpoint, each using fetch() and throwing on non-2xx responses.

```jsx
// FILE: frontend/src/components/NavBar.jsx
import { Link } from 'react-router-dom'
import styles from './NavBar.module.css'

export default function NavBar() {
  return (
    <nav className={styles.nav}>
      <Link to="/" className={styles.brand}>Image Tracker</Link>
    </nav>
  )
}
```
Top navigation bar that renders the app title as a link to the home page.

```css
/* FILE: frontend/src/components/NavBar.module.css */
.nav {
  display: flex;
  align-items: center;
  padding: 0 1.5rem;
  height: 56px;
  background: #1a1a2e;
  box-shadow: 0 2px 4px rgba(0,0,0,0.3);
}

.brand {
  color: #e0e0e0;
  text-decoration: none;
  font-size: 1.25rem;
  font-weight: 700;
  letter-spacing: 0.05em;
}

.brand:hover {
  color: #ffffff;
}
```
Styles the navigation bar with a dark background and a hover effect on the brand link.

```jsx
// FILE: frontend/src/components/ImageListPage.jsx
import { useState, useEffect } from 'react'
import { getImages, getTags } from '../services/api'
import TagFilterBar from './TagFilterBar'
import ImageGrid from './ImageGrid'
import AddImageButton from './AddImageButton'
import AddImageModal from './AddImageModal'
import styles from './ImageListPage.module.css'

export default function ImageListPage() {
  const [images, setImages] = useState([])
  const [tags, setTags] = useState([])
  const [activeTag, setActiveTag] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    getTags().then(setTags).catch(() => {})
  }, [])

  useEffect(() => {
    setLoading(true)
    setError(null)
    getImages(activeTag)
      .then(setImages)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [activeTag])

  function handleCreated(image) {
    setImages(prev => [image, ...prev])
    if (image.tags) {
      setTags(prev => {
        const set = new Set(prev)
        image.tags.forEach(t => set.add(t))
        return Array.from(set)
      })
    }
    setShowModal(false)
  }

  function handleDelete(id) {
    setImages(prev => prev.filter(img => img.id !== id))
  }

  return (
    <div className={styles.page}>
      <div className={styles.toolbar}>
        <TagFilterBar tags={tags} activeTag={activeTag} onSelect={setActiveTag} />
        <AddImageButton onClick={() => setShowModal(true)} />
      </div>
      {loading && <p className={styles.status}>Loading...</p>}
      {error && <p className={styles.error}>{error}</p>}
      {!loading && !error && <ImageGrid images={images} onDelete={handleDelete} />}
      <AddImageModal open={showModal} onClose={() => setShowModal(false)} onCreated={handleCreated} />
    </div>
  )
}
```
Main gallery page that fetches images and tags, handles filtering, and orchestrates the add-image modal.

```css
/* FILE: frontend/src/components/ImageListPage.module.css */
.page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 1.5rem;
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
  gap: 1rem;
  flex-wrap: wrap;
}

.status {
  text-align: center;
  color: #888;
  margin-top: 3rem;
}

.error {
  text-align: center;
  color: #e05252;
  margin-top: 3rem;
}
```
Styles the gallery page layout with a centered container, toolbar, and status/error text.

```jsx
// FILE: frontend/src/components/TagFilterBar.jsx
import PropTypes from 'prop-types'
import styles from './TagFilterBar.module.css'

export default function TagFilterBar({ tags, activeTag, onSelect }) {
  return (
    <div className={styles.bar}>
      <button
        className={activeTag === null ? `${styles.chip} ${styles.active}` : styles.chip}
        onClick={() => onSelect(null)}
      >
        All
      </button>
      {tags.map(tag => (
        <button
          key={tag}
          className={activeTag === tag ? `${styles.chip} ${styles.active}` : styles.chip}
          onClick={() => onSelect(tag)}
        >
          {tag}
        </button>
      ))}
    </div>
  )
}

TagFilterBar.propTypes = {
  tags: PropTypes.arrayOf(PropTypes.string).isRequired,
  activeTag: PropTypes.string,
  onSelect: PropTypes.func.isRequired,
}
```
Renders clickable tag chips to filter the image grid, highlighting the currently selected tag.

```css
/* FILE: frontend/src/components/TagFilterBar.module.css */
.bar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.chip {
  padding: 0.3rem 0.8rem;
  border-radius: 999px;
  border: 1px solid #555;
  background: #2a2a3e;
  color: #ccc;
  cursor: pointer;
  font-size: 0.85rem;
  transition: background 0.15s, color 0.15s;
}

.chip:hover {
  background: #3a3a5e;
  color: #fff;
}

.active {
  background: #5c6bc0;
  border-color: #5c6bc0;
  color: #fff;
}
```
Styles tag chips with a pill shape and highlights the active filter in indigo.

```jsx
// FILE: frontend/src/components/ImageGrid.jsx
import PropTypes from 'prop-types'
import ImageCard from './ImageCard'
import styles from './ImageGrid.module.css'

export default function ImageGrid({ images, onDelete }) {
  if (images.length === 0) {
    return <p className={styles.empty}>No images found. Add one!</p>
  }
  return (
    <div className={styles.grid}>
      {images.map(image => (
        <ImageCard key={image.id} image={image} onDelete={onDelete} />
      ))}
    </div>
  )
}

ImageGrid.propTypes = {
  images: PropTypes.arrayOf(PropTypes.object).isRequired,
  onDelete: PropTypes.func.isRequired,
}
```
Renders a responsive grid of ImageCard components, or an empty-state message when there are no images.

```css
/* FILE: frontend/src/components/ImageGrid.module.css */
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 1.25rem;
}

.empty {
  text-align: center;
  color: #888;
  margin-top: 4rem;
  font-size: 1.1rem;
}
```
Styles the image grid with responsive auto-fill columns and an empty-state message.

```jsx
// FILE: frontend/src/components/ImageCard.jsx
import { Link } from 'react-router-dom'
import PropTypes from 'prop-types'
import { deleteImage } from '../services/api'
import styles from './ImageCard.module.css'

export default function ImageCard({ image, onDelete }) {
  async function handleDelete(e) {
    e.preventDefault()
    if (!window.confirm(`Delete "${image.title}"?`)) return
    try {
      await deleteImage(image.id)
      onDelete(image.id)
    } catch (err) {
      alert(`Failed to delete: ${err.message}`)
    }
  }

  return (
    <div className={styles.card}>
      <Link to={`/images/${image.id}`} className={styles.imageLink}>
        <img
          src={image.url}
          alt={image.title}
          className={styles.thumbnail}
          onError={e => { e.target.src = 'https://placehold.co/400x260?text=No+Image' }}
        />
      </Link>
      <div className={styles.body}>
        <Link to={`/images/${image.id}`} className={styles.title}>{image.title}</Link>
        {image.tags && image.tags.length > 0 && (
          <div className={styles.tags}>
            {image.tags.map(t => (
              <span key={t} className={styles.tag}>{t}</span>
            ))}
          </div>
        )}
        <button className={styles.deleteBtn} onClick={handleDelete}>Delete</button>
      </div>
    </div>
  )
}

ImageCard.propTypes = {
  image: PropTypes.object.isRequired,
  onDelete: PropTypes.func.isRequired,
}
```
Displays an image thumbnail, title, and tags, with a delete button that calls the API on confirmation.

```css
/* FILE: frontend/src/components/ImageCard.module.css */
.card {
  background: #1e1e32;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.4);
  display: flex;
  flex-direction: column;
  transition: transform 0.15s;
}

.card:hover {
  transform: translateY(-2px);
}

.imageLink {
  display: block;
  height: 180px;
  overflow: hidden;
}

.thumbnail {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.body {
  padding: 0.75rem 1rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  flex: 1;
}

.title {
  color: #e0e0e0;
  text-decoration: none;
  font-weight: 600;
  font-size: 1rem;
}

.title:hover {
  color: #fff;
  text-decoration: underline;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
}

.tag {
  background: #3a3a5e;
  color: #aaa;
  border-radius: 999px;
  padding: 0.15rem 0.55rem;
  font-size: 0.75rem;
}

.deleteBtn {
  margin-top: auto;
  padding: 0.35rem 0.75rem;
  background: transparent;
  border: 1px solid #c0392b;
  color: #e05252;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.8rem;
  align-self: flex-start;
  transition: background 0.15s;
}

.deleteBtn:hover {
  background: #c0392b;
  color: #fff;
}
```
Styles the image card with a dark panel, hover lift, truncated thumbnail, tag pills, and a red delete button.

```jsx
// FILE: frontend/src/components/AddImageButton.jsx
import PropTypes from 'prop-types'
import styles from './AddImageButton.module.css'

export default function AddImageButton({ onClick }) {
  return (
    <button className={styles.btn} onClick={onClick}>
      + Add Image
    </button>
  )
}

AddImageButton.propTypes = {
  onClick: PropTypes.func.isRequired,
}
```
A simple button that triggers the AddImageModal when clicked.

```css
/* FILE: frontend/src/components/AddImageButton.module.css */
.btn {
  padding: 0.5rem 1.2rem;
  background: #5c6bc0;
  color: #fff;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.95rem;
  font-weight: 600;
  white-space: nowrap;
  transition: background 0.15s;
}

.btn:hover {
  background: #3f51b5;
}
```
Styles the add button with an indigo background and a hover darkening effect.

```jsx
// FILE: frontend/src/components/AddImageModal.jsx
import { useState } from 'react'
import PropTypes from 'prop-types'
import { createImage } from '../services/api'
import styles from './AddImageModal.module.css'

export default function AddImageModal({ open, onClose, onCreated }) {
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [description, setDescription] = useState('')
  const [tagsInput, setTagsInput] = useState('')
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  if (!open) return null

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setSaving(true)
    try {
      const tags = tagsInput.split(',').map(t => t.trim()).filter(Boolean)
      const image = await createImage({ title, url, description: description || null, tags })
      onCreated(image)
      setTitle(''); setUrl(''); setDescription(''); setTagsInput('')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <h2 className={styles.heading}>Add Image</h2>
        <form onSubmit={handleSubmit} className={styles.form}>
          <label className={styles.label}>
            Title *
            <input className={styles.input} value={title} onChange={e => setTitle(e.target.value)} required />
          </label>
          <label className={styles.label}>
            Image URL *
            <input className={styles.input} type="url" value={url} onChange={e => setUrl(e.target.value)} required placeholder="https://..." />
          </label>
          <label className={styles.label}>
            Description
            <textarea className={styles.input} value={description} onChange={e => setDescription(e.target.value)} rows={3} />
          </label>
          <label className={styles.label}>
            Tags (comma-separated)
            <input className={styles.input} value={tagsInput} onChange={e => setTagsInput(e.target.value)} placeholder="nature, travel, portrait" />
          </label>
          {error && <p className={styles.error}>{error}</p>}
          <div className={styles.actions}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>Cancel</button>
            <button type="submit" className={styles.saveBtn} disabled={saving}>{saving ? 'Saving...' : 'Add Image'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

AddImageModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onCreated: PropTypes.func.isRequired,
}
```
Modal form for creating a new image entry, calling POST /api/images and returning the created image to the parent.

```css
/* FILE: frontend/src/components/AddImageModal.module.css */
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.modal {
  background: #1e1e32;
  border-radius: 12px;
  padding: 2rem;
  width: 100%;
  max-width: 460px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.5);
}

.heading {
  margin: 0 0 1.25rem;
  color: #e0e0e0;
  font-size: 1.25rem;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.label {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  color: #aaa;
  font-size: 0.9rem;
}

.input {
  background: #2a2a44;
  border: 1px solid #444;
  border-radius: 6px;
  padding: 0.5rem 0.75rem;
  color: #e0e0e0;
  font-size: 0.95rem;
  font-family: inherit;
  resize: vertical;
}

.input:focus {
  outline: none;
  border-color: #5c6bc0;
}

.error {
  color: #e05252;
  font-size: 0.85rem;
  margin: 0;
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 0.5rem;
}

.cancelBtn {
  padding: 0.45rem 1rem;
  background: transparent;
  border: 1px solid #555;
  border-radius: 6px;
  color: #aaa;
  cursor: pointer;
}

.cancelBtn:hover {
  background: #333;
}

.saveBtn {
  padding: 0.45rem 1.2rem;
  background: #5c6bc0;
  border: none;
  border-radius: 6px;
  color: #fff;
  cursor: pointer;
  font-weight: 600;
}

.saveBtn:hover:not(:disabled) {
  background: #3f51b5;
}

.saveBtn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
```
Styles the modal overlay and form with a dark card, structured label/input layout, and action buttons.

```jsx
// FILE: frontend/src/components/ImageDetailPage.jsx
import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { getImage, updateImage } from '../services/api'
import ImageDetail from './ImageDetail'
import EditImageForm from './EditImageForm'
import styles from './ImageDetailPage.module.css'

export default function ImageDetailPage() {
  const { id } = useParams()
  const [image, setImage] = useState(null)
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    getImage(id)
      .then(setImage)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [id])

  function handleSaved(updated) {
    setImage(updated)
    setEditing(false)
  }

  return (
    <div className={styles.page}>
      {loading && <p className={styles.status}>Loading...</p>}
      {error && <p className={styles.error}>{error}</p>}
      {image && !editing && <ImageDetail image={image} onEdit={() => setEditing(true)} />}
      {image && editing && <EditImageForm image={image} onSaved={handleSaved} onCancel={() => setEditing(false)} />}
    </div>
  )
}
```
Detail page that fetches a single image by URL param and toggles between the view and edit states.

```css
/* FILE: frontend/src/components/ImageDetailPage.module.css */
.page {
  max-width: 800px;
  margin: 2rem auto;
  padding: 0 1.5rem;
}

.status {
  text-align: center;
  color: #888;
  margin-top: 3rem;
}

.error {
  text-align: center;
  color: #e05252;
  margin-top: 3rem;
}
```
Styles the detail page with a narrow centered container and status/error messages.

```jsx
// FILE: frontend/src/components/ImageDetail.jsx
import PropTypes from 'prop-types'
import styles from './ImageDetail.module.css'

export default function ImageDetail({ image, onEdit }) {
  return (
    <div className={styles.container}>
      <img
        src={image.url}
        alt={image.title}
        className={styles.image}
        onError={e => { e.target.src = 'https://placehold.co/800x500?text=No+Image' }}
      />
      <div className={styles.meta}>
        <h1 className={styles.title}>{image.title}</h1>
        {image.description && <p className={styles.description}>{image.description}</p>}
        {image.tags && image.tags.length > 0 && (
          <div className={styles.tags}>
            {image.tags.map(t => <span key={t} className={styles.tag}>{t}</span>)}
          </div>
        )}
        <p className={styles.date}>Added {new Date(image.createdAt).toLocaleDateString()}</p>
        <button className={styles.editBtn} onClick={onEdit}>Edit</button>
      </div>
    </div>
  )
}

ImageDetail.propTypes = {
  image: PropTypes.object.isRequired,
  onEdit: PropTypes.func.isRequired,
}
```
Renders the full-size image, title, description, tags, and an edit button for the detail view.

```css
/* FILE: frontend/src/components/ImageDetail.module.css */
.container {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.image {
  width: 100%;
  max-height: 500px;
  object-fit: contain;
  border-radius: 10px;
  background: #111;
}

.meta {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.title {
  color: #e0e0e0;
  font-size: 1.6rem;
  margin: 0;
}

.description {
  color: #aaa;
  line-height: 1.6;
  margin: 0;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.tag {
  background: #3a3a5e;
  color: #aaa;
  border-radius: 999px;
  padding: 0.2rem 0.65rem;
  font-size: 0.8rem;
}

.date {
  color: #666;
  font-size: 0.85rem;
  margin: 0;
}

.editBtn {
  padding: 0.5rem 1.4rem;
  background: #5c6bc0;
  border: none;
  border-radius: 8px;
  color: #fff;
  cursor: pointer;
  font-size: 0.95rem;
  font-weight: 600;
  align-self: flex-start;
  transition: background 0.15s;
}

.editBtn:hover {
  background: #3f51b5;
}
```
Styles the detail view with a full-width image, readable meta section, and an indigo edit button.

```jsx
// FILE: frontend/src/components/EditImageForm.jsx
import { useState } from 'react'
import PropTypes from 'prop-types'
import { updateImage } from '../services/api'
import styles from './EditImageForm.module.css'

export default function EditImageForm({ image, onSaved, onCancel }) {
  const [title, setTitle] = useState(image.title)
  const [url, setUrl] = useState(image.url)
  const [description, setDescription] = useState(image.description || '')
  const [tagsInput, setTagsInput] = useState((image.tags || []).join(', '))
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setSaving(true)
    try {
      const tags = tagsInput.split(',').map(t => t.trim()).filter(Boolean)
      const updated = await updateImage(image.id, { title, url, description: description || null, tags })
      onSaved(updated)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <h2 className={styles.heading}>Edit Image</h2>
      <label className={styles.label}>
        Title *
        <input className={styles.input} value={title} onChange={e => setTitle(e.target.value)} required />
      </label>
      <label className={styles.label}>
        Image URL *
        <input className={styles.input} type="url" value={url} onChange={e => setUrl(e.target.value)} required />
      </label>
      <label className={styles.label}>
        Description
        <textarea className={styles.input} value={description} onChange={e => setDescription(e.target.value)} rows={3} />
      </label>
      <label className={styles.label}>
        Tags (comma-separated)
        <input className={styles.input} value={tagsInput} onChange={e => setTagsInput(e.target.value)} />
      </label>
      {error && <p className={styles.error}>{error}</p>}
      <div className={styles.actions}>
        <button type="button" className={styles.cancelBtn} onClick={onCancel}>Cancel</button>
        <button type="submit" className={styles.saveBtn} disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
      </div>
    </form>
  )
}

EditImageForm.propTypes = {
  image: PropTypes.object.isRequired,
  onSaved: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
}
```
Inline edit form pre-populated with the current image data; calls PUT /api/images/:id and returns the updated image.

```css
/* FILE: frontend/src/components/EditImageForm.module.css */
.form {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  background: #1e1e32;
  padding: 2rem;
  border-radius: 12px;
}

.heading {
  margin: 0 0 0.5rem;
  color: #e0e0e0;
  font-size: 1.25rem;
}

.label {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  color: #aaa;
  font-size: 0.9rem;
}

.input {
  background: #2a2a44;
  border: 1px solid #444;
  border-radius: 6px;
  padding: 0.5rem 0.75rem;
  color: #e0e0e0;
  font-size: 0.95rem;
  font-family: inherit;
  resize: vertical;
}

.input:focus {
  outline: none;
  border-color: #5c6bc0;
}

.error {
  color: #e05252;
  font-size: 0.85rem;
  margin: 0;
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 0.5rem;
}

.cancelBtn {
  padding: 0.45rem 1rem;
  background: transparent;
  border: 1px solid #555;
  border-radius: 6px;
  color: #aaa;
  cursor: pointer;
}

.cancelBtn:hover {
  background: #333;
}

.saveBtn {
  padding: 0.45rem 1.2rem;
  background: #5c6bc0;
  border: none;
  border-radius: 6px;
  color: #fff;
  cursor: pointer;
  font-weight: 600;
}

.saveBtn:hover:not(:disabled) {
  background: #3f51b5;
}

.saveBtn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
```
Styles the edit form with the same dark card aesthetic as the add modal for visual consistency.

```css
/* FILE: frontend/src/index.css */
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  background: #12121f;
  color: #e0e0e0;
  min-height: 100vh;
  line-height: 1.5;
}

button {
  font-family: inherit;
}

a {
  color: inherit;
}
```
Global CSS reset and base body styles for the dark-themed application.
