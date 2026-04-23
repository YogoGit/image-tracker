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
