import { useEffect, useState, useCallback } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const CATEGORIES = ["salary","freelance","investment","rent","utilities","groceries","transport","healthcare","entertainment","education","other"];

const fmt = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n);

const emptyForm = { amount: "", type: "expense", category: "other", date: "", description: "", createdBy: "" };

const Transactions = () => {
  const { user } = useAuth();
  const isAdmin = user.role === "admin";

  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [filters, setFilters] = useState({ type: "", category: "", startDate: "", endDate: "", search: "" });
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [formError, setFormError] = useState("");
  const [page, setPage] = useState(1);
  const [assignableUsers, setAssignableUsers] = useState([]);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10, ...filters };
      // Remove empty params
      Object.keys(params).forEach((k) => !params[k] && delete params[k]);
      const { data } = await api.get("/transactions", { params });
      setTransactions(data.data.transactions);
      setPagination(data.data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => { fetchTransactions(); }, [fetchTransactions]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const { data } = await api.get("/users", { params: { limit: 100 } });
        setAssignableUsers(data.data.users.filter((u) => u.isActive));
      } catch (err) {
        console.error(err);
      }
    };

    if (isAdmin) {
      fetchUsers();
    }
  }, [isAdmin]);

  const handleFilterChange = (e) => {
    setFilters((f) => ({ ...f, [e.target.name]: e.target.value }));
    setPage(1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    try {
      if (editing) {
        await api.put(`/transactions/${editing}`, form);
      } else {
        await api.post("/transactions", form);
      }
      setShowForm(false);
      setEditing(null);
      setForm(emptyForm);
      fetchTransactions();
    } catch (err) {
      setFormError(err.response?.data?.message || (err.response?.data?.errors?.[0]?.msg) || "Failed to save transaction.");
    }
  };

  const handleEdit = (tx) => {
    setEditing(tx._id);
    setForm({
      amount: tx.amount,
      type: tx.type,
      category: tx.category,
      date: tx.date?.split("T")[0] || "",
      description: tx.description || "",
      createdBy: tx.createdBy?._id || "",
    });
    setShowForm(true);
    setFormError("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this transaction?")) return;
    try {
      await api.delete(`/transactions/${id}`);
      fetchTransactions();
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed.");
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h2 style={styles.heading}>Transactions</h2>
        {isAdmin && (
          <button style={styles.addBtn} onClick={() => { setShowForm(true); setEditing(null); setForm(emptyForm); setFormError(""); }}>
            + Add Transaction
          </button>
        )}
      </div>

      {/* Filters */}
      <div style={styles.filters}>
        <select name="type" value={filters.type} onChange={handleFilterChange} style={styles.filterInput}>
          <option value="">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <select name="category" value={filters.category} onChange={handleFilterChange} style={styles.filterInput}>
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <input type="date" name="startDate" value={filters.startDate} onChange={handleFilterChange} style={styles.filterInput} placeholder="Start date" />
        <input type="date" name="endDate" value={filters.endDate} onChange={handleFilterChange} style={styles.filterInput} placeholder="End date" />
        <input type="text" name="search" value={filters.search} onChange={handleFilterChange} style={styles.filterInput} placeholder="Search description..." />
      </div>

      {/* Modal Form */}
      {showForm && isAdmin && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h3 style={styles.modalTitle}>{editing ? "Edit Transaction" : "New Transaction"}</h3>
            {formError && <div style={styles.formError}>{formError}</div>}
            <form onSubmit={handleSubmit} style={styles.form}>
              <label style={styles.label}>Amount (₹)</label>
              <input style={styles.input} type="number" min="0.01" step="0.01" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
              <label style={styles.label}>Type</label>
              <select style={styles.input} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
              <label style={styles.label}>Category</label>
              <select style={styles.input} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <label style={styles.label}>Date</label>
              <input style={styles.input} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              <label style={styles.label}>Assign To User</label>
              <select style={styles.input} required value={form.createdBy} onChange={(e) => setForm({ ...form, createdBy: e.target.value })}>
                <option value="">Select a user</option>
                {assignableUsers.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
              <label style={styles.label}>Description</label>
              <input style={styles.input} type="text" maxLength={300} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Optional note" />
              <div style={styles.modalActions}>
                <button type="button" style={styles.cancelBtn} onClick={() => { setShowForm(false); setEditing(null); }}>Cancel</button>
                <button type="submit" style={styles.submitBtn}>{editing ? "Update" : "Create"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div style={styles.center}>Loading transactions...</div>
      ) : transactions.length === 0 ? (
        <div style={styles.center}>No transactions found.</div>
      ) : (
        <>
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.thead}>
                  <th style={styles.th}>Date</th>
                  <th style={styles.th}>Type</th>
                  <th style={styles.th}>Category</th>
                  <th style={styles.th}>Amount</th>
                  <th style={styles.th}>Description</th>
                  <th style={styles.th}>Created By</th>
                  {isAdmin && <th style={styles.th}>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx._id} style={styles.tr}>
                    <td style={styles.td}>{new Date(tx.date).toLocaleDateString()}</td>
                    <td style={styles.td}>
                      <span style={{ ...styles.badge, background: tx.type === "income" ? "#c6f6d5" : "#fed7d7", color: tx.type === "income" ? "#276749" : "#9b2c2c" }}>
                        {tx.type}
                      </span>
                    </td>
                    <td style={styles.td}>{tx.category}</td>
                    <td style={{ ...styles.td, fontWeight: 700, color: tx.type === "income" ? "#38a169" : "#e53e3e" }}>{fmt(tx.amount)}</td>
                    <td style={styles.td}>{tx.description || "—"}</td>
                    <td style={styles.td}>{tx.createdBy?.name || "—"}</td>
                    {isAdmin && (
                      <td style={styles.td}>
                        <button style={styles.editBtn} onClick={() => handleEdit(tx)}>Edit</button>
                        <button style={styles.delBtn} onClick={() => handleDelete(tx._id)}>Delete</button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div style={styles.pagination}>
            <span style={{ color: "#718096", fontSize: "0.875rem" }}>
              Showing {transactions.length} of {pagination.total} transactions
            </span>
            <div style={styles.pageButtons}>
              <button style={styles.pageBtn} disabled={page === 1} onClick={() => setPage((p) => p - 1)}>← Prev</button>
              <span style={{ fontSize: "0.875rem", color: "#4a5568" }}>Page {page} of {pagination.pages}</span>
              <button style={styles.pageBtn} disabled={page >= pagination.pages} onClick={() => setPage((p) => p + 1)}>Next →</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

const styles = {
  page: { padding: "1.5rem 2rem", maxWidth: "1200px", margin: "0 auto" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" },
  heading: { fontSize: "1.5rem", fontWeight: 700, color: "#1a202c", margin: 0 },
  addBtn: { background: "#3182ce", color: "#fff", border: "none", padding: "0.55rem 1.2rem", borderRadius: "8px", fontWeight: 700, cursor: "pointer", fontSize: "0.9rem" },
  filters: { display: "flex", flexWrap: "wrap", gap: "0.65rem", marginBottom: "1.25rem" },
  filterInput: { padding: "0.5rem 0.75rem", border: "1px solid #e2e8f0", borderRadius: "8px", fontSize: "0.875rem", background: "#fff" },
  tableWrapper: { background: "#fff", borderRadius: "10px", boxShadow: "0 1px 8px rgba(0,0,0,0.06)", overflowX: "auto" },
  table: { width: "100%", borderCollapse: "collapse" },
  thead: { background: "#f7fafc" },
  th: { padding: "0.7rem 1rem", textAlign: "left", fontSize: "0.78rem", fontWeight: 700, color: "#4a5568", textTransform: "uppercase", letterSpacing: "0.04em" },
  tr: { borderBottom: "1px solid #edf2f7" },
  td: { padding: "0.7rem 1rem", fontSize: "0.9rem", color: "#2d3748" },
  badge: { padding: "2px 10px", borderRadius: "99px", fontSize: "0.78rem", fontWeight: 700 },
  editBtn: { background: "#ebf8ff", color: "#2b6cb0", border: "none", borderRadius: "6px", padding: "3px 10px", cursor: "pointer", marginRight: "6px", fontWeight: 600, fontSize: "0.8rem" },
  delBtn: { background: "#fff5f5", color: "#c53030", border: "none", borderRadius: "6px", padding: "3px 10px", cursor: "pointer", fontWeight: 600, fontSize: "0.8rem" },
  pagination: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "1rem" },
  pageButtons: { display: "flex", gap: "0.75rem", alignItems: "center" },
  pageBtn: { background: "#fff", border: "1px solid #e2e8f0", borderRadius: "6px", padding: "4px 14px", cursor: "pointer", fontWeight: 600, fontSize: "0.85rem" },
  center: { textAlign: "center", padding: "3rem", color: "#718096" },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200 },
  modal: { background: "#fff", borderRadius: "12px", padding: "2rem", width: "100%", maxWidth: "460px", boxShadow: "0 8px 40px rgba(0,0,0,0.18)" },
  modalTitle: { margin: "0 0 1.25rem", fontSize: "1.2rem", fontWeight: 700, color: "#1a202c" },
  form: { display: "flex", flexDirection: "column", gap: "0.4rem" },
  label: { fontWeight: 600, fontSize: "0.85rem", color: "#4a5568" },
  input: { padding: "0.6rem 0.8rem", border: "1px solid #e2e8f0", borderRadius: "8px", fontSize: "0.95rem", marginBottom: "0.4rem" },
  modalActions: { display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "0.75rem" },
  cancelBtn: { background: "#edf2f7", color: "#4a5568", border: "none", borderRadius: "8px", padding: "0.55rem 1.2rem", cursor: "pointer", fontWeight: 600 },
  submitBtn: { background: "#3182ce", color: "#fff", border: "none", borderRadius: "8px", padding: "0.55rem 1.4rem", cursor: "pointer", fontWeight: 700 },
  formError: { background: "#fff5f5", border: "1px solid #fed7d7", color: "#c53030", padding: "0.65rem 0.85rem", borderRadius: "8px", marginBottom: "0.85rem", fontSize: "0.875rem" },
};

export default Transactions;
