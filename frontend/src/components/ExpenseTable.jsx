import React from 'react';
import PropTypes from 'prop-types';
import ExpenseRow from './ExpenseRow';
import styles from './ExpenseTable.module.css';

export default function ExpenseTable({ expenses, onDelete }) {
  if (expenses.length === 0) {
    return <p className={styles.empty}>No expenses found.</p>;
  }

  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.th}>Date</th>
            <th className={styles.th}>Title</th>
            <th className={styles.th}>Category</th>
            <th className={styles.th}>Amount</th>
            <th className={styles.th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {expenses.map((expense) => (
            <ExpenseRow key={expense.id} expense={expense} onDelete={onDelete} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

ExpenseTable.propTypes = {
  expenses: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      title: PropTypes.string.isRequired,
      amount: PropTypes.number.isRequired,
      category: PropTypes.string.isRequired,
      date: PropTypes.string.isRequired,
      notes: PropTypes.string,
    })
  ).isRequired,
  onDelete: PropTypes.func.isRequired,
};
