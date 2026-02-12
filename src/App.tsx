import { useEffect, useState } from "react";
import type { Expenses } from "./types/Expenses";

function App() {
  const [expenses, setExpenses] = useState<Expenses[]>([]);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  function fetchExpenses() {
    fetch("https://smart-sheets-sjns.onrender.com/expenses")
      .then((res) => res.json())
      .then((data) => setExpenses(data));
  }

  useEffect(() => {
    fetchExpenses();
  }, []);

  function handleExpense() {
    if (!title || !amount || !category) return;

    if (editingId) {
      fetch("https://smart-sheets-sjns.onrender.com/expenses", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          amount: Number(amount),
          category,
          date: new Date().toISOString(),
        }),
      }).then(() => {
        resetForm();
        fetchExpenses();
      });
    } else {
      fetch("https://smart-sheets-sjns.onrender.com/expenses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          amount: Number(amount),
          category,
          date: new Date().toISOString(),
        }),
      }).then(() => {
        resetForm();
        fetchExpenses();
      });
    }
  }

  // Filter by Month
  const filterExpenses = selectedMonth
    ? expenses.filter((expense) => {
        const expenseDate = new Date(expense.date);
        const monthString = expenseDate.toISOString().slice(0, 7);
        return monthString === selectedMonth;
      })
    : expenses;

  // To note the amount Spent
  const totalAmount = filterExpenses.reduce((sum, expense) => {
    return sum + expense.amount;
  }, 0);

  // Group by category
  const categoryTotals: Record<string, number> = {};
  filterExpenses.forEach((expense) => {
    if (!categoryTotals[expense.category]) {
      categoryTotals[expense.category] = 0;
    }
    categoryTotals[expense.category] += expense.amount;
  });

  // High-spending Category
  let highCategory = "";
  let highCategoryAmount = 0;

  Object.entries(categoryTotals).forEach(([cat, total]) => {
    if (total > highCategoryAmount) {
      highCategoryAmount = total;
      highCategory = cat;
    }
  });

  const bigExpense =
    filterExpenses.length > 0
      ? filterExpenses.reduce((max, expense) =>
          expense.amount > max.amount ? expense : max,
        )
      : null;

  function deleteExpense(id: string) {
    fetch(`https://smart-sheets-sjns.onrender.com/expenses/${id}`, {
      method: "DELETE",
    }).then(() => {
      fetchExpenses();
    });
  }

  function resetForm() {
    setTitle("");
    setAmount("");
    setCategory("");
    setEditingId(null);
  }

  return (
    <div className="app-root">
      <div className="app-shell">
        <header className="app-header">
          <h1 className="app-title">
            Human <span className="app-title-accent">Sheets</span>
          </h1>
          <p className="app-subtitle">
            Track and understand your monthly expenses at a glance.
          </p>
        </header>

        <div className="grid-2 grid-2--balanced section">
          <section className="section">
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">
                  {editingId ? "Edit expense" : "Add expense"}
                </h2>
                {editingId && (
                  <span className="badge badge-primary">Editing</span>
                )}
              </div>
              <div className="section-body">
                <form
                  className="form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleExpense();
                  }}
                >
                  <div className="form-row form-row--3">
                    <div className="form-group">
                      <label className="form-label" htmlFor="title">
                        Title
                      </label>
                      <input
                        id="title"
                        className="input"
                        placeholder="e.g. Groceries"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="amount">
                        Amount
                      </label>
                      <input
                        id="amount"
                        type="number"
                        className="input"
                        placeholder="e.g. 120"
                        onChange={(e) => setAmount(e.target.value)}
                        value={amount}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="category">
                        Category
                      </label>
                      <input
                        id="category"
                        className="input"
                        placeholder="e.g. Food"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                      />
                    </div>
                  </div>

                  <button type="submit" className="btn btn-primary btn-full">
                    {editingId ? "Update expense" : "Add expense"}
                  </button>
                </form>
              </div>
            </div>
          </section>

          <section className="section">
            <div className="card card--muted">
              <div className="card-header">
                <h2 className="card-title">Overview</h2>
              </div>
              <div className="section-body stack-md">
                <div className="form-group">
                  <label className="form-label" htmlFor="month">
                    Filter by month
                  </label>
                  <div className="filter-actions">
                    <input
                      id="month"
                      type="month"
                      className="input-month"
                      value={selectedMonth}
                      onChange={(e) => setSelectedMonth(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => setSelectedMonth("")}
                    >
                      Clear filter
                    </button>
                  </div>
                </div>

                <div className="metrics-row">
                  <div className="metric-card">
                    <div className="metric">
                      ${totalAmount.toLocaleString()}
                    </div>
                    <div className="metric-label">Total spent</div>
                  </div>
                  <div className="metric-card">
                    <div className="metric">
                      {expenses.length.toLocaleString()}
                    </div>
                    <div className="metric-label">Total entries</div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="grid-2 grid-2--balanced section">
          <section className="section">
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Spending by category</h2>
              </div>
              <div className="section-body">
                {Object.keys(categoryTotals).length === 0 ? (
                  <p className="text-muted">
                    No category data for the current selection.
                  </p>
                ) : (
                  <ul className="list">
                    {Object.entries(categoryTotals).map(
                      ([cat, total]) => (
                        <li key={cat} className="category-list-item">
                          <span>{cat}</span>
                          <span className="list-item-amount">
                            ${total.toLocaleString()}
                          </span>
                        </li>
                      ),
                    )}
                  </ul>
                )}
              </div>
            </div>
          </section>

          <section className="section">
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Insights</h2>
              </div>
              <div className="section-body stack-md">
                {filterExpenses.length === 0 ? (
                  <p className="insights-message text-muted">
                    No data for this month yet. Try clearing the filter or
                    adding a new expense.
                  </p>
                ) : (
                  <>
                    {highCategory && (
                      <p className="insights-message">
                        Highest spending category:{" "}
                          <strong>{highCategory}</strong>
                      </p>
                    )}

                    {bigExpense && (
                      <p className="insights-message">
                        Biggest single expense:{" "}
                        <strong>{bigExpense.title}</strong>{" "}
                        (${bigExpense.amount})
                      </p>
                    )}

                    {totalAmount > 1000 && (
                      <p className="insights-message insights-message--danger">
                        You spent more than $1,000 this month. Consider
                        reviewing your largest categories.
                      </p>
                    )}

                    {totalAmount > 0 && totalAmount < 3000 && (
                      <p className="insights-message insights-message--success">
                        Great control on spending this month!
                      </p>
                    )}
                  </>
                )}
              </div>
            </div>
          </section>
        </div>

        <section className="section">
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Expenses</h2>
              <span className="card-meta">
                {expenses.length === 0
                  ? "No entries yet"
                  : `${expenses.length} entr${
                      expenses.length === 1 ? "y" : "ies"
                    }`}
              </span>
            </div>
            <div className="section-body">
              {expenses.length === 0 ? (
                <p className="text-muted">
                  Start by adding your first expense above.
                </p>
              ) : (
                <ul className="list">
                  {expenses.map((expense) => (
                    <li key={expense.id} className="list-item">
                      <div className="list-item-main">
                        <span className="list-item-title">
                          {expense.title}
                        </span>
                        <span className="list-item-sub">
                          {expense.category}
                        </span>
                      </div>
                      <div className="list-item-actions">
                        <span className="list-item-amount">
                          ${expense.amount.toLocaleString()}
                        </span>
                        <div className="btn-group">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => {
                              setEditingId(expense.id);
                              setTitle(expense.title);
                              setAmount(expense.amount.toString());
                              setCategory(expense.category);
                            }}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => deleteExpense(expense.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default App;
