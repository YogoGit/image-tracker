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
