import { useState, useEffect } from 'react'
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

  useEffect(() => {
    if (open) {
      setTitle('')
      setUrl('')
      setDescription('')
      setTagsInput('')
      setError(null)
    }
  }, [open])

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
