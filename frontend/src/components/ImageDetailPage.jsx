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
