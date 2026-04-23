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
