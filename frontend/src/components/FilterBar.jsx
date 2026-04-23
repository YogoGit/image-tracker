import React from 'react';
import PropTypes from 'prop-types';
import styles from './FilterBar.module.css';

export default function FilterBar({
  selectedMonth,
  selectedCategory,
  categories,
  onMonthChange,
  onCategoryChange,
}) {
  return (
    <div className={styles.bar}>
      <div className={styles.field}>
        <label htmlFor="month-filter" className={styles.label}>
          Month
        </label>
        <input
          id="month-filter"
          type="month"
          className={styles.input}
          value={selectedMonth}
          onChange={(e) => onMonthChange(e.target.value)}
        />
      </div>
      <div className={styles.field}>
        <label htmlFor="category-filter" className={styles.label}>
          Category
        </label>
        <select
          id="category-filter"
          className={styles.select}
          value={selectedCategory}
          onChange={(e) => onCategoryChange(e.target.value)}
        >
          <option value="">All categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>
      {(selectedMonth || selectedCategory) && (
        <button
          className={styles.clearButton}
          onClick={() => {
            onMonthChange('');
            onCategoryChange('');
          }}
        >
          Clear filters
        </button>
      )}
    </div>
  );
}

FilterBar.propTypes = {
  selectedMonth: PropTypes.string.isRequired,
  selectedCategory: PropTypes.string.isRequired,
  categories: PropTypes.arrayOf(PropTypes.string).isRequired,
  onMonthChange: PropTypes.func.isRequired,
  onCategoryChange: PropTypes.func.isRequired,
};
