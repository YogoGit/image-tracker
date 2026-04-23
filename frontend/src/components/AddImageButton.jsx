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
