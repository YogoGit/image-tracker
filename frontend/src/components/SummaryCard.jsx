import React from 'react';
import PropTypes from 'prop-types';
import styles from './SummaryCard.module.css';

export default function SummaryCard({ total, byCategory, period }) {
  return (
    <div className={styles.card}>
      <div className={styles.topRow}>
        <span className={styles.period}>Period: {period}</span>
        <span className={styles.total}>Total: ${Number(total).toFixed(2)}</span>
      </div>
      {byCategory && byCategory.length > 0 && (
        <div className={styles.categories}>
          {byCategory.map((item) => (
            <div key={item.category} className={styles.categoryItem}>
              <span className={styles.categoryName}>{item.category}</span>
              <span className={styles.categoryTotal}>${Number(item.total).toFixed(2)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

SummaryCard.propTypes = {
  total: PropTypes.number.isRequired,
  byCategory: PropTypes.arrayOf(
    PropTypes.shape({
      category: PropTypes.string.isRequired,
      total: PropTypes.number.isRequired,
    })
  ).isRequired,
  period: PropTypes.string.isRequired,
};
