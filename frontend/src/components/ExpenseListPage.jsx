import React, { useState, useEffect, useCallback } from 'react';
import { getExpenses, getSummary, getCategories, deleteExpense } from '../services/api';
import SummaryCard from './SummaryCard';
import FilterBar from './FilterBar';
import ExpenseTable from './ExpenseTable';
import AddExpenseButton from './AddExpenseButton';
import styles from './ExpenseListPage.module.css';

export default function ExpenseListPage() {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [categories, setCategories] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [expensesData, summaryData, categoriesData] = await Promise.all([
        getExpenses({ month: selectedMonth || undefined, category: selectedCategory || undefined }),
        getSummary({ month: selectedMonth || undefined }),
        getCategories(),
      ]);
      setExpenses(expensesData.expenses);
      setSummary(summaryData);
      setCategories(categoriesData.categories);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [selectedMonth, selectedCategory]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = async (id) => {
    try {
      await deleteExpense(id);
      await fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <p className={styles.status}>Loading...</p>;
  if (error) return <p className={styles.error}>Error: {error}</p>;

  return (
    <main className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Expenses</h1>
        <AddExpenseButton />
      </div>
      {summary && (
        <SummaryCard
          total={summary.total}
          byCategory={summary.by_category}
          period={summary.period}
        />
      )}
      <FilterBar
        selectedMonth={selectedMonth}
        selectedCategory={selectedCategory}
        categories={categories}
        onMonthChange={setSelectedMonth}
        onCategoryChange={setSelectedCategory}
      />
      <ExpenseTable expenses={expenses} onDelete={handleDelete} />
    </main>
  );
}
