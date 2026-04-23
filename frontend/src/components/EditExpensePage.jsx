import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getExpenseById, updateExpense, getCategories } from '../services/api';
import ExpenseForm from './ExpenseForm';
import styles from './EditExpensePage.module.css';

export default function EditExpensePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [expense, setExpense] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  useEffect(() => {
    Promise.all([getExpenseById(id), getCategories()])
      .then(([expenseData, categoriesData]) => {
        setExpense(expenseData);
        setCategories(categoriesData.categories);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (values) => {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await updateExpense(id, values);
      navigate(`/expenses/${id}`);
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <p className={styles.status}>Loading...</p>;
  if (error) return <p className={styles.error}>Error: {error}</p>;

  const initialValues = {
    title: expense.title,
    amount: expense.amount,
    category: expense.category,
    date: expense.date,
    notes: expense.notes || '',
  };

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Edit Expense</h1>
      <ExpenseForm
        initialValues={initialValues}
        categories={categories}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        submitError={submitError}
      />
    </main>
  );
}
