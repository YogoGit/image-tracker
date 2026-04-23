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
