## API Spec

### GET /api/expenses
- Request body: none
- Query params: `month` (string, optional, format YYYY-MM), `category` (string, optional)
- Success response: 200 OK
  - `expenses`: array of expense objects
    - `id`: integer
    - `title`: string
    - `amount`: number (decimal)
    - `category`: string
    - `date`: string (ISO 8601 date)
    - `notes`: string or null
  - `total`: number (sum of returned expenses)
- Error responses:
  - 500: unexpected server error

### GET /api/expenses/:id
- Request body: none
- Success response: 200 OK
  - `id`: integer
  - `title`: string
  - `amount`: number (decimal)
  - `category`: string
  - `date`: string (ISO 8601 date)
  - `notes`: string or null
  - `created_at`: string (ISO 8601 datetime)
  - `updated_at`: string (ISO 8601 datetime)
- Error responses:
  - 404: expense not found
  - 500: unexpected server error

### POST /api/expenses
- Request body (JSON):
  - `title`: string (required)
  - `amount`: number (required, positive)
  - `category`: string (required)
  - `date`: string (required, ISO 8601 date)
  - `notes`: string (optional)
- Success response: 201 Created
  - `id`: integer
  - `title`: string
  - `amount`: number
  - `category`: string
  - `date`: string
  - `notes`: string or null
  - `created_at`: string
  - `updated_at`: string
- Error responses:
  - 400: missing required field or invalid data (e.g. negative amount, malformed date)
  - 500: unexpected server error

### PUT /api/expenses/:id
- Request body (JSON, all fields optional but at least one required):
  - `title`: string
  - `amount`: number (positive)
  - `category`: string
  - `date`: string (ISO 8601 date)
  - `notes`: string
- Success response: 200 OK
  - `id`: integer
  - `title`: string
  - `amount`: number
  - `category`: string
  - `date`: string
  - `notes`: string or null
  - `created_at`: string
  - `updated_at`: string
- Error responses:
  - 400: invalid data (negative amount, malformed date, no fields provided)
  - 404: expense not found
  - 500: unexpected server error

### DELETE /api/expenses/:id
- Request body: none
- Success response: 204 No Content
- Error responses:
  - 404: expense not found
  - 500: unexpected server error

### GET /api/categories
- Request body: none
- Success response: 200 OK
  - `categories`: array of strings (distinct category values present in expenses)
- Error responses:
  - 500: unexpected server error

### GET /api/summary
- Request body: none
- Query params: `month` (string, optional, format YYYY-MM)
- Success response: 200 OK
  - `total`: number (total spending for period)
  - `by_category`: array of objects
    - `category`: string
    - `total`: number
  - `period`: string (the month applied, or "all-time" if no filter)
- Error responses:
  - 400: malformed month param
  - 500: unexpected server error

---

## DB Schema

### Table: expenses

| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PRIMARY KEY AUTOINCREMENT |
| title | TEXT | NOT NULL |
| amount | REAL | NOT NULL, CHECK(amount > 0) |
| category | TEXT | NOT NULL |
| date | TEXT | NOT NULL (stored as ISO 8601 date string, e.g. 2025-04-21) |
| notes | TEXT | DEFAULT NULL |
| created_at | TEXT | NOT NULL, DEFAULT (datetime('now')) |
| updated_at | TEXT | NOT NULL, DEFAULT (datetime('now')) |

- No foreign keys (single-table design for minimal scope)
- `category` is a free-text field; distinct values are derived at query time for the categories endpoint
- `date` and datetime columns stored as TEXT following SQLite convention for ISO 8601

---

## Component Tree

### App
- Route: all routes (root wrapper)
- Props: none
- Data fetched: none
- API endpoints: none
- Children: NavBar, ExpenseListPage, ExpenseDetailPage, AddExpensePage, EditExpensePage

---

### NavBar
- Route: all routes (persistent)
- Props: none
- Data fetched: none
- API endpoints: none
- Children: none

---

### ExpenseListPage
- Route: /
- Props: none
- Data fetched: list of expenses (with optional month/category filters), summary totals, available categories
- API endpoints: GET /api/expenses, GET /api/summary, GET /api/categories
- Children: SummaryCard, FilterBar, ExpenseTable, AddExpenseButton

---

### SummaryCard
- Route: / (child of ExpenseListPage)
- Props:
  - `total`: number
  - `byCategory`: array of { category: string, total: number }
  - `period`: string
- Data fetched: none (receives data from parent)
- API endpoints: none (data passed via props from GET /api/summary)
- Children: none

---

### FilterBar
- Route: / (child of ExpenseListPage)
- Props:
  - `selectedMonth`: string
  - `selectedCategory`: string
  - `categories`: array of string
  - `onMonthChange`: function
  - `onCategoryChange`: function
- Data fetched: none (categories list passed from parent)
- API endpoints: none (triggers parent re-fetch of GET /api/expenses and GET /api/summary)
- Children: none

---

### ExpenseTable
- Route: / (child of ExpenseListPage)
- Props:
  - `expenses`: array of expense objects
  - `onDelete`: function
- Data fetched: none (data passed from parent)
- API endpoints: DELETE /api/expenses/:id (via onDelete callback)
- Children: ExpenseRow

---

### ExpenseRow
- Route: / (child of ExpenseTable)
- Props:
  - `expense`: { id, title, amount, category, date, notes }
  - `onDelete`: function
- Data fetched: none
- API endpoints: DELETE /api/expenses/:id (invoked via onDelete)
- Children: none

---

### AddExpenseButton
- Route: / (child of ExpenseListPage)
- Props: none
- Data fetched: none
- API endpoints: none (navigates to /expenses/new)
- Children: none

---

### AddExpensePage
- Route: /expenses/new
- Props: none
- Data fetched: available categories (for category dropdown suggestions)
- API endpoints: GET /api/categories, POST /api/expenses
- Children: ExpenseForm

---

### EditExpensePage
- Route: /expenses/:id/edit
- Props: none
- Data fetched: existing expense data for the given id
- API endpoints: GET /api/expenses/:id, PUT /api/expenses/:id
- Children: ExpenseForm

---

### ExpenseForm
- Route: /expenses/new and /expenses/:id/edit (shared form component)
- Props:
  - `initialValues`: { title: string, amount: number, category: string, date: string, notes: string } or null
  - `categories`: array of string
  - `onSubmit`: function
  - `isSubmitting`: boolean
  - `submitError`: string or null
- Data fetched: none (data managed by parent page)
- API endpoints: none directly (calls onSubmit provided by parent, which maps to POST /api/expenses or PUT /api/expenses/:id)
- Children: none

---

### ExpenseDetailPage
- Route: /expenses/:id
- Props: none
- Data fetched: full detail of a single expense
- API endpoints: GET /api/expenses/:id
- Children: ExpenseDetail

---

### ExpenseDetail
- Route: /expenses/:id (child of ExpenseDetailPage)
- Props:
  - `expense`: { id, title, amount, category, date, notes, created_at, updated_at }
- Data fetched: none (data passed from parent)
- API endpoints: none (edit and delete actions navigate to other routes)
- Children: none
