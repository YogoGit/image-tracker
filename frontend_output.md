```json
// FILE: frontend/package.json
{
  "name": "expense-tracker-frontend",
  "version": "1.0.0",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.22.0"
  },
  "devDependencies": {
    "vite": "^5.1.0",
    "@vitejs/plugin-react": "^4.2.1"
  }
}
```

Defines the project metadata, npm scripts, and dependencies for the React 18 + Vite frontend.

```js
// FILE: frontend/vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});
```

Configures Vite with the React plugin and proxies all `/api` requests to the backend at port 3001 to eliminate CORS issues in local development.

```jsx
// FILE: frontend/src/main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
```

Entry point that mounts the React app inside a `BrowserRouter` for client-side routing.

```jsx
// FILE: frontend/src/App.jsx
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import NavBar from './components/NavBar';
import ExpenseListPage from './components/ExpenseListPage';
import ExpenseDetailPage from './components/ExpenseDetailPage';
import AddExpensePage from './components/AddExpensePage';
import EditExpensePage from './components/EditExpensePage';

export default function App() {
  return (
    <>
      <NavBar />
      <Routes>
        <Route path="/" element={<ExpenseListPage />} />
        <Route path="/expenses/new" element={<AddExpensePage />} />
        <Route path="/expenses/:id" element={<ExpenseDetailPage />} />
        <Route path="/expenses/:id/edit" element={<EditExpensePage />} />
      </Routes>
    </>
  );
}
```

Defines the top-level route structure and renders the persistent `NavBar` alongside the page-level route components.

```js
// FILE: frontend/src/services/api.js

// GET /api/expenses — fetches a list of expenses, optionally filtered by month and/or category
export async function getExpenses({ month, category } = {}) {
  const params = new URLSearchParams();
  if (month) params.set('month', month);
  if (category) params.set('category', category);
  const query = params.toString() ? `?${params.toString()}` : '';
  const res = await fetch(`/api/expenses${query}`);
  if (!res.ok) {
    throw new Error(`Failed to fetch expenses (${res.status})`);
  }
  return res.json();
}

// GET /api/expenses/:id — fetches full detail for a single expense by id
export async function getExpenseById(id) {
  const res = await fetch(`/api/expenses/${id}`);
  if (!res.ok) {
    if (res.status === 404) throw new Error('Expense not found');
    throw new Error(`Failed to fetch expense (${res.status})`);
  }
  return res.json();
}

// POST /api/expenses — creates a new expense, returns the created object
export async function createExpense(data) {
  const res = await fetch('/api/expenses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Failed to create expense (${res.status})`);
  }
  return res.json();
}

// PUT /api/expenses/:id — updates an existing expense by id, returns the updated object
export async function updateExpense(id, data) {
  const res = await fetch(`/api/expenses/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    if (res.status === 404) throw new Error('Expense not found');
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Failed to update expense (${res.status})`);
  }
  return res.json();
}

// DELETE /api/expenses/:id — deletes an expense by id, returns nothing on success
export async function deleteExpense(id) {
  const res = await fetch(`/api/expenses/${id}`, { method: 'DELETE' });
  if (!res.ok) {
    if (res.status === 404) throw new Error('Expense not found');
    throw new Error(`Failed to delete expense (${res.status})`);
  }
}

// GET /api/categories — fetches the list of distinct category strings
export async function getCategories() {
  const res = await fetch('/api/categories');
  if (!res.ok) {
    throw new Error(`Failed to fetch categories (${res.status})`);
  }
  return res.json();
}

// GET /api/summary — fetches spending totals, optionally filtered by month
export async function getSummary({ month } = {}) {
  const params = new URLSearchParams();
  if (month) params.set('month', month);
  const query = params.toString() ? `?${params.toString()}` : '';
  const res = await fetch(`/api/summary${query}`);
  if (!res.ok) {
    throw new Error(`Failed to fetch summary (${res.status})`);
  }
  return res.json();
}
```

Exports one async function per API endpoint, each using `fetch()` with the correct method, path, and body, and throwing descriptive errors on non-2xx responses.

```jsx
// FILE: frontend/src/components/NavBar.jsx
import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import styles from './NavBar.module.css';

export default function NavBar() {
  return (
    <nav className={styles.nav}>
      <Link to="/" className={styles.brand}>
        Expense Tracker
      </Link>
      <div className={styles.links}>
        <NavLink
          to="/"
          end
          className={({ isActive }) => (isActive ? styles.activeLink : styles.link)}
        >
          Expenses
        </NavLink>
        <NavLink
          to="/expenses/new"
          className={({ isActive }) => (isActive ? styles.activeLink : styles.link)}
        >
          Add Expense
        </NavLink>
      </div>
    </nav>
  );
}
```

Renders the persistent top navigation bar with links to the expense list and add-expense pages.

```css
/* FILE: frontend/src/components/NavBar.module.css */
.nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1.5rem;
  background-color: #1e293b;
  color: #f8fafc;
}

.brand {
  font-size: 1.25rem;
  font-weight: 700;
  color: #f8fafc;
  text-decoration: none;
}

.links {
  display: flex;
  gap: 1.5rem;
}

.link {
  color: #94a3b8;
  text-decoration: none;
  font-size: 0.95rem;
  transition: color 0.15s;
}

.link:hover {
  color: #f8fafc;
}

.activeLink {
  color: #38bdf8;
  text-decoration: none;
  font-size: 0.95rem;
  font-weight: 600;
}
```

Styles the navigation bar with a dark background, brand text, and active/hover link states.

```jsx
// FILE: frontend/src/components/ExpenseListPage.jsx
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
```

Fetches expenses, summary, and categories from the API and orchestrates the list page layout by composing child components.

```css
/* FILE: frontend/src/components/ExpenseListPage.module.css */
.page {
  max-width: 960px;
  margin: 2rem auto;
  padding: 0 1rem;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
}

.title {
  font-size: 1.75rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0;
}

.status {
  text-align: center;
  margin-top: 3rem;
  color: #64748b;
}

.error {
  text-align: center;
  margin-top: 3rem;
  color: #dc2626;
}
```

Styles the expense list page layout including header alignment, title, and status/error text.

```jsx
// FILE: frontend/src/components/SummaryCard.jsx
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
```

Displays the total spending and per-category breakdown received as props from the parent page.

```css
/* FILE: frontend/src/components/SummaryCard.module.css */
.card {
  background-color: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1rem 1.25rem;
  margin-bottom: 1.25rem;
}

.topRow {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
}

.period {
  font-size: 0.875rem;
  color: #64748b;
}

.total {
  font-size: 1.2rem;
  font-weight: 700;
  color: #0f172a;
}

.categories {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.categoryItem {
  display: flex;
  gap: 0.375rem;
  background-color: #e2e8f0;
  border-radius: 4px;
  padding: 0.25rem 0.625rem;
  font-size: 0.85rem;
}

.categoryName {
  color: #334155;
}

.categoryTotal {
  font-weight: 600;
  color: #0f172a;
}
```

Styles the summary card with a light background, a top row for period and total, and pill-shaped per-category badges.

```jsx
// FILE: frontend/src/components/FilterBar.jsx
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
```

Renders month and category filter controls that call parent-provided callbacks to trigger a re-fetch.

```css
/* FILE: frontend/src/components/FilterBar.module.css */
.bar {
  display: flex;
  align-items: flex-end;
  gap: 1rem;
  margin-bottom: 1.25rem;
  flex-wrap: wrap;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.label {
  font-size: 0.8rem;
  font-weight: 600;
  color: #475569;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.input,
.select {
  padding: 0.4rem 0.6rem;
  border: 1px solid #cbd5e1;
  border-radius: 4px;
  font-size: 0.9rem;
  background-color: #fff;
  color: #1e293b;
}

.input:focus,
.select:focus {
  outline: 2px solid #38bdf8;
  outline-offset: 1px;
}

.clearButton {
  padding: 0.4rem 0.9rem;
  background-color: #e2e8f0;
  border: 1px solid #cbd5e1;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.875rem;
  color: #334155;
  transition: background-color 0.15s;
}

.clearButton:hover {
  background-color: #cbd5e1;
}
```

Styles the filter bar with inline label/input pairs and a contextual clear button.

```jsx
// FILE: frontend/src/components/ExpenseTable.jsx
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
```

Renders a table of expenses by mapping each item to an `ExpenseRow`, or shows an empty state message.

```css
/* FILE: frontend/src/components/ExpenseTable.module.css */
.tableWrapper {
  overflow-x: auto;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
}

.table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}

.th {
  text-align: left;
  padding: 0.6rem 0.9rem;
  background-color: #f8fafc;
  border-bottom: 2px solid #e2e8f0;
  font-size: 0.8rem;
  font-weight: 700;
  color: #475569;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.empty {
  text-align: center;
  padding: 2rem;
  color: #94a3b8;
}
```

Styles the expense table wrapper, header cells, and empty-state message.

```jsx
// FILE: frontend/src/components/ExpenseRow.jsx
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
```

Renders a single table row for an expense with links to the detail and edit pages and a delete button with a confirmation prompt.

```css
/* FILE: frontend/src/components/ExpenseRow.module.css */
.row:hover {
  background-color: #f8fafc;
}

.td {
  padding: 0.6rem 0.9rem;
  border-bottom: 1px solid #e2e8f0;
  color: #1e293b;
  vertical-align: middle;
}

.link {
  color: #0284c7;
  text-decoration: none;
  font-weight: 500;
}

.link:hover {
  text-decoration: underline;
}

.category {
  display: inline-block;
  padding: 0.15rem 0.5rem;
  background-color: #e0f2fe;
  color: #0369a1;
  border-radius: 99px;
  font-size: 0.8rem;
  font-weight: 500;
}

.actions {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.editLink {
  color: #059669;
  text-decoration: none;
  font-size: 0.875rem;
  font-weight: 500;
}

.editLink:hover {
  text-decoration: underline;
}

.deleteButton {
  background: none;
  border: none;
  color: #dc2626;
  cursor: pointer;
  font-size: 0.875rem;
  font-weight: 500;
  padding: 0;
}

.deleteButton:hover {
  text-decoration: underline;
}
```

Styles each table row with hover highlight, category pill badge, and coloured edit/delete action links.

```jsx
// FILE: frontend/src/components/AddExpenseButton.jsx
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
```

Renders a button that navigates to the `/expenses/new` route when clicked.

```css
/* FILE: frontend/src/components/AddExpenseButton.module.css */
.button {
  padding: 0.5rem 1.1rem;
  background-color: #0284c7;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s;
}

.button:hover {
  background-color: #0369a1;
}

.button:active {
  background-color: #075985;
}
```

Styles the add-expense button with a blue background and hover/active states.

```jsx
// FILE: frontend/src/components/AddExpensePage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCategories, createExpense } from '../services/api';
import ExpenseForm from './ExpenseForm';
import styles from './AddExpensePage.module.css';

export default function AddExpensePage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  useEffect(() => {
    getCategories()
      .then((data) => setCategories(data.categories))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (values) => {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await createExpense(values);
      navigate('/');
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <p className={styles.status}>Loading...</p>;
  if (error) return <p className={styles.error}>Error: {error}</p>;

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Add Expense</h1>
      <ExpenseForm
        initialValues={null}
        categories={categories}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        submitError={submitError}
      />
    </main>
  );
}
```

Fetches available categories, then renders `ExpenseForm` for creating a new expense via `POST /api/expenses`.

```css
/* FILE: frontend/src/components/AddExpensePage.module.css */
.page {
  max-width: 560px;
  margin: 2rem auto;
  padding: 0 1rem;
}

.title {
  font-size: 1.75rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 1.5rem;
}

.status {
  text-align: center;
  margin-top: 3rem;
  color: #64748b;
}

.error {
  text-align: center;
  margin-top: 3rem;
  color: #dc2626;
}
```

Styles the add-expense page with centered layout and status/error text helpers.

```jsx
// FILE: frontend/src/components/EditExpensePage.jsx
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
```

Fetches the existing expense and categories, then renders `ExpenseForm` pre-populated for editing via `PUT /api/expenses/:id`.

```css
/* FILE: frontend/src/components/EditExpensePage.module.css */
.page {
  max-width: 560px;
  margin: 2rem auto;
  padding: 0 1rem;
}

.title {
  font-size: 1.75rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 1.5rem;
}

.status {
  text-align: center;
  margin-top: 3rem;
  color: #64748b;
}

.error {
  text-align: center;
  margin-top: 3rem;
  color: #dc2626;
}
```

Styles the edit-expense page with the same centered layout as the add page.

```jsx
// FILE: frontend/src/components/ExpenseForm.jsx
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
```

Shared controlled form component used by both `AddExpensePage` and `EditExpensePage` that validates inputs locally before delegating to the parent's `onSubmit` handler.

```css
/* FILE: frontend/src/components/ExpenseForm.module.css */
.form {
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #475569;
}

.input,
.textarea {
  padding: 0.45rem 0.65rem;
  border: 1px solid #cbd5e1;
  border-radius: 5px;
  font-size: 0.95rem;
  color: #1e293b;
  background-color: #fff;
  transition: border-color 0.15s;
}

.input:focus,
.textarea:focus {
  outline: none;
  border-color: #38bdf8;
  box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.25);
}

.input:disabled,
.textarea:disabled {
  background-color: #f1f5f9;
  color: #94a3b8;
}

.textarea {
  resize: vertical;
}

.error {
  padding: 0.5rem 0.75rem;
  background-color: #fee2e2;
  border: 1px solid #fca5a5;
  border-radius: 5px;
  color: #b91c1c;
  font-size: 0.875rem;
}

.buttons {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 0.5rem;
}

.cancelButton {
  padding: 0.5rem 1.1rem;
  background-color: #e2e8f0;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 0.9rem;
  color: #334155;
  cursor: pointer;
  transition: background-color 0.15s;
}

.cancelButton:hover:not(:disabled) {
  background-color: #cbd5e1;
}

.submitButton {
  padding: 0.5rem 1.25rem;
  background-color: #0284c7;
  border: none;
  border-radius: 6px;
  font-size: 0.9rem;
  font-weight: 600;
  color: #fff;
  cursor: pointer;
  transition: background-color 0.15s;
}

.submitButton:hover:not(:disabled) {
  background-color: #0369a1;
}

.submitButton:disabled,
.cancelButton:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
```

Styles the shared expense form with consistent field layout, focus rings, error banner, and primary/secondary button styles.

```jsx
// FILE: frontend/src/components/ExpenseDetailPage.jsx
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
```

Fetches a single expense by id from `GET /api/expenses/:id` and passes it to the `ExpenseDetail` child component.

```css
/* FILE: frontend/src/components/ExpenseDetailPage.module.css */
.page {
  max-width: 640px;
  margin: 2rem auto;
  padding: 0 1rem;
}

.status {
  text-align: center;
  margin-top: 3rem;
  color: #64748b;
}

.error {
  text-align: center;
  margin-top: 3rem;
  color: #dc2626;
}
```

Styles the expense detail page wrapper with a centred max-width layout and status/error helpers.

```jsx
// FILE: frontend/src/components/ExpenseDetail.jsx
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
```

Displays all fields of a single expense record received via props, with back navigation and a link to the edit page.

```css
/* FILE: frontend/src/components/ExpenseDetail.module.css */
.card {
  background-color: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 1.5rem;
}

.cardHeader {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.5rem;
}

.title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
}

.category {
  display: inline-block;
  padding: 0.2rem 0.65rem;
  background-color: #e0f2fe;
  color: #0369a1;
  border-radius: 99px;
  font-size: 0.8rem;
  font-weight: 600;
}

.amount {
  font-size: 2rem;
  font-weight: 800;
  color: #0f172a;
  margin: 0.75rem 0 1.25rem;
}

.details {
  margin: 0 0 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.detailRow {
  display: flex;
  gap: 1rem;
}

.dt {
  font-size: 0.85rem;
  font-weight: 600;
  color: #64748b;
  min-width: 6rem;
}

.dd {
  font-size: 0.9rem;
  color: #1e293b;
  margin: 0;
}

.actions {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.backButton {
  background: none;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  padding: 0.4rem 0.85rem;
  font-size: 0.875rem;
  color: #475569;
  cursor: pointer;
  transition: background-color 0.15s;
}

.backButton:hover {
  background-color: #f1f5f9;
}

.editLink {
  padding: 0.4rem 0.85rem;
  background-color: #0284c7;
  color: #fff;
  border-radius: 6px;
  text-decoration: none;
  font-size: 0.875rem;
  font-weight: 600;
  transition: background-color 0.15s;
}

.editLink:hover {
  background-color: #0369a1;
}
```

Styles the expense detail card with a large amount display, definition list for metadata fields, and back/edit action buttons.

```css
/* FILE: frontend/src/index.css */
*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  font-size: 16px;
}

body {
  background-color: #f8fafc;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell,
    'Helvetica Neue', sans-serif;
  color: #1e293b;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}

a {
  color: inherit;
}

button,
input,
select,
textarea {
  font-family: inherit;
  font-size: inherit;
}
```

Global CSS reset and base body styles applied to the entire application.
