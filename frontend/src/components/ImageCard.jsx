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
