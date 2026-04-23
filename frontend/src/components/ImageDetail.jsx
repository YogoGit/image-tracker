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
