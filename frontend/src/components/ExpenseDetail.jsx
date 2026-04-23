import React from 'react';
import PropTypes from 'prop-types';
import { Link, useNavigate } from 'react-router-dom';
import styles from './ExpenseDetail.module.css';

export default function ExpenseDetail({ expense }) {
  const navigate = useNavigate();

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <h1 className={styles.title}>{expense.title}</h1>
        <span className={styles.category}>{expense.category}</span>
      </div>

      <div className={styles.amount}>${Number(expense.amount).toFixed(2)}</div>

      <dl className={styles.details}>
        <div className={styles.detailRow}>
          <dt className={styles.dt}>Date</dt>
          <dd className={styles.dd}>{expense.date}</dd>
        </div>
        {expense.notes && (
          <div className={styles.detailRow}>
            <dt className={styles.dt}>Notes</dt>
            <dd className={styles.dd}>{expense.notes}</dd>
          </div>
        )}
        <div className={styles.detailRow}>
          <dt className={styles.dt}>Created</dt>
          <dd className={styles.dd}>{new Date(expense.created_at).toLocaleString()}</dd>
        </div>
        <div className={styles.detailRow}>
          <dt className={styles.dt}>Updated</dt>
          <dd className={styles.dd}>{new Date(expense.updated_at).toLocaleString()}</dd>
        </div>
      </dl>

      <div className={styles.actions}>
        <button className={styles.backButton} onClick={() => navigate(-1)}>
          ← Back
        </button>
        <Link to={`/expenses/${expense.id}/edit`} className={styles.editLink}>
          Edit
        </Link>
      </div>
    </div>
  );
}

ExpenseDetail.propTypes = {
  expense: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string.isRequired,
    amount: PropTypes.number.isRequired,
    category: PropTypes.string.isRequired,
    date: PropTypes.string.isRequired,
    notes: PropTypes.string,
    created_at: PropTypes.string.isRequired,
    updated_at: PropTypes.string.isRequired,
  }).isRequired,
};
