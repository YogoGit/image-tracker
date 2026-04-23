import React from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './AddExpenseButton.module.css';

export default function AddExpenseButton() {
  const navigate = useNavigate();

  return (
    <button className={styles.button} onClick={() => navigate('/expenses/new')}>
      + Add Expense
    </button>
  );
}
