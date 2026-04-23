import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getExpenseById } from '../services/api';
import ExpenseDetail from './ExpenseDetail';
import styles from './ExpenseDetailPage.module.css';

export default function ExpenseDetailPage() {
  const { id } = useParams();
  const [expense, setExpense] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getExpenseById(id)
      .then(setExpense)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className={styles.status}>Loading...</p>;
  if (error) return <p className={styles.error}>Error: {error}</p>;

  return (
    <main className={styles.page}>
      <ExpenseDetail expense={expense} />
    </main>
  );
}
