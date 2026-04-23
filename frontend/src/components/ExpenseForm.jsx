import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import styles from './ExpenseForm.module.css';

const EMPTY_VALUES = { title: '', amount: '', category: '', date: '', notes: '' };

export default function ExpenseForm({ initialValues, categories, onSubmit, isSubmitting, submitError }) {
  const navigate = useNavigate();
  const [values, setValues] = useState(initialValues || EMPTY_VALUES);
  const [validationError, setValidationError] = useState(null);

  useEffect(() => {
    if (initialValues) setValues(initialValues);
  }, [initialValues]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setValidationError(null);

    if (!values.title.trim()) return setValidationError('Title is required.');
    const amount = parseFloat(values.amount);
    if (isNaN(amount) || amount <= 0) return setValidationError('Amount must be a positive number.');
    if (!values.category.trim()) return setValidationError('Category is required.');
    if (!values.date) return setValidationError('Date is required.');

    onSubmit({
      title: values.title.trim(),
      amount,
      category: values.category.trim(),
      date: values.date,
      notes: values.notes.trim() || undefined,
    });
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {(validationError || submitError) && (
        <p className={styles.error}>{validationError || submitError}</p>
      )}

      <div className={styles.field}>
        <label htmlFor="title" className={styles.label}>Title *</label>
        <input
          id="title"
          name="title"
          type="text"
          className={styles.input}
          value={values.title}
          onChange={handleChange}
          disabled={isSubmitting}
          required
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="amount" className={styles.label}>Amount *</label>
        <input
          id="amount"
          name="amount"
          type="number"
          step="0.01"
          min="0.01"
          className={styles.input}
          value={values.amount}
          onChange={handleChange}
          disabled={isSubmitting}
          required
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="category" className={styles.label}>Category *</label>
        <input
          id="category"
          name="category"
          type="text"
          list="category-suggestions"
          className={styles.input}
          value={values.category}
          onChange={handleChange}
          disabled={isSubmitting}
          required
        />
        <datalist id="category-suggestions">
          {categories.map((cat) => (
            <option key={cat} value={cat} />
          ))}
        </datalist>
      </div>

      <div className={styles.field}>
        <label htmlFor="date" className={styles.label}>Date *</label>
        <input
          id="date"
          name="date"
          type="date"
          className={styles.input}
          value={values.date}
          onChange={handleChange}
          disabled={isSubmitting}
          required
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="notes" className={styles.label}>Notes</label>
        <textarea
          id="notes"
          name="notes"
          className={styles.textarea}
          value={values.notes}
          onChange={handleChange}
          disabled={isSubmitting}
          rows={3}
        />
      </div>

      <div className={styles.buttons}>
        <button
          type="button"
          className={styles.cancelButton}
          onClick={() => navigate(-1)}
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button type="submit" className={styles.submitButton} disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : 'Save'}
        </button>
      </div>
    </form>
  );
}

ExpenseForm.propTypes = {
  initialValues: PropTypes.shape({
    title: PropTypes.string,
    amount: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    category: PropTypes.string,
    date: PropTypes.string,
    notes: PropTypes.string,
  }),
  categories: PropTypes.arrayOf(PropTypes.string).isRequired,
  onSubmit: PropTypes.func.isRequired,
  isSubmitting: PropTypes.bool.isRequired,
  submitError: PropTypes.string,
};

ExpenseForm.defaultProps = {
  initialValues: null,
  submitError: null,
};
