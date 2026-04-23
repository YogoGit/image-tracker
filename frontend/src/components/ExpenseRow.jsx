import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import styles from './ExpenseRow.module.css';

export default function ExpenseRow({ expense, onDelete }) {
  const handleDelete = () => {
    if (window.confirm(`Delete "${expense.title}"?`)) {
      onDelete(expense.id);
    }
  };

  return (
    <tr className={styles.row}>
      <td className={styles.td}>{expense.date}</td>
      <td className={styles.td}>
        <Link to={`/expenses/${expense.id}`} className={styles.link}>
          {expense.title}
        </Link>
      </td>
      <td className={styles.td}>
        <span className={styles.category}>{expense.category}</span>
      </td>
      <td className={styles.td}>${Number(expense.amount).toFixed(2)}</td>
      <td className={styles.td}>
        <div className={styles.actions}>
          <Link to={`/expenses/${expense.id}/edit`} className={styles.editLink}>
            Edit
          </Link>
          <button className={styles.deleteButton} onClick={handleDelete}>
            Delete
          </button>
        </div>
      </td>
    </tr>
  );
}

ExpenseRow.propTypes = {
  expense: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string.isRequired,
    amount: PropTypes.number.isRequired,
    category: PropTypes.string.isRequired,
    date: PropTypes.string.isRequired,
    notes: PropTypes.string,
  }).isRequired,
  onDelete: PropTypes.func.isRequired,
};
