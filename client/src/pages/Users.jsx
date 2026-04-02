import { useEffect, useState, useCallback } from "react";
import api from "../api/axios";

const roleBadge = { admin: { bg: "#fed7d7", color: "#9b2c2c" }, analyst: { bg: "#e9d8fd", color: "#553c9a" }, viewer: { bg: "#c6f6d5", color: "#276749" } };

const Users = () => {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [filterRole, setFilterRole] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [editing, setEditing] = useState(null); // { _id, role, isActive, name }
  const [editError, setEditError] = useState("");

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (filterRole) params.role = filterRole;
      if (filterStatus !== "") params.isActive = filterStatus;
      const { data } = await api.get("/users", { params });
      setUsers(data.data.users);
      setPagination(data.data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, filterRole, filterStatus]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    setEditError("");
    try {
      await api.patch(`/users/${editing._id}`, {
        role: editing.role,
        isActive: editing.isActive,
        name: editing.name,
      });
      setEditing(null);
      fetchUsers();
    } catch (err) {
      setEditError(err.response?.data?.message || "Update failed.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Permanently delete this user?")) return;
    try {
      await api.delete(`/users/${id}`);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed.");
    }
  };

  return (
    <div style={styles.page}>
      <h2 style={styles.heading}>User Management</h2>

      {/* Filters */}
      <div style={styles.filters}>
        <select style={styles.filterInput} value={filterRole} onChange={(e) => { setFilterRole(e.target.value); setPage(1); }}>
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="analyst">Analyst</option>
          <option value="viewer">Viewer</option>
        </select>
        <select style={styles.filterInput} value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}>
          <option value="">All Status</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      </div>

      {/* Edit Modal */}
      {editing && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h3 style={styles.modalTitle}>Edit User</h3>
            {editError && <div style={styles.formError}>{editError}</div>}
            <form onSubmit={handleUpdateUser} style={styles.form}>
              <label style={styles.label}>Name</label>
              <input style={styles.input} value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              <label style={styles.label}>Role</label>
              <select style={styles.input} value={editing.role} onChange={(e) => setEditing({ ...editing, role: e.target.value })}>
                <option value="viewer">Viewer</option>
                <option value="analyst">Analyst</option>
                <option value="admin">Admin</option>
              </select>
              <label style={styles.label}>Status</label>
              <select style={styles.input} value={String(editing.isActive)} onChange={(e) => setEditing({ ...editing, isActive: e.target.value === "true" })}>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
              <div style={styles.modalActions}>
                <button type="button" style={styles.cancelBtn} onClick={() => setEditing(null)}>Cancel</button>
                <button type="submit" style={styles.submitBtn}>Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div style={styles.center}>Loading users...</div>
      ) : (
        <>
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.thead}>
                  <th style={styles.th}>Name</th>
                  <th style={styles.th}>Email</th>
                  <th style={styles.th}>Role</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Joined</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const rb = roleBadge[u.role] || { bg: "#edf2f7", color: "#4a5568" };
                  return (
                    <tr key={u._id} style={styles.tr}>
                      <td style={styles.td}>{u.name}</td>
                      <td style={styles.td}>{u.email}</td>
                      <td style={styles.td}>
                        <span style={{ ...styles.badge, background: rb.bg, color: rb.color }}>{u.role}</span>
                      </td>
                      <td style={styles.td}>
                        <span style={{ ...styles.badge, background: u.isActive ? "#c6f6d5" : "#fed7d7", color: u.isActive ? "#276749" : "#9b2c2c" }}>
                          {u.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td style={styles.td}>{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td style={styles.td}>
                        <button style={styles.editBtn} onClick={() => { setEditing({ _id: u._id, role: u.role, isActive: u.isActive, name: u.name }); setEditError(""); }}>Edit</button>
                        <button style={styles.delBtn} onClick={() => handleDelete(u._id)}>Delete</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div style={styles.pagination}>
            <span style={{ color: "#718096", fontSize: "0.875rem" }}>{pagination.total} users total</span>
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
  page: { padding: "1.5rem 2rem", maxWidth: "1100px", margin: "0 auto" },
  heading: { fontSize: "1.5rem", fontWeight: 700, color: "#1a202c", marginBottom: "1.25rem" },
  filters: { display: "flex", gap: "0.65rem", marginBottom: "1.25rem" },
  filterInput: { padding: "0.5rem 0.75rem", border: "1px solid #e2e8f0", borderRadius: "8px", fontSize: "0.875rem", background: "#fff" },
  tableWrapper: { background: "#fff", borderRadius: "10px", boxShadow: "0 1px 8px rgba(0,0,0,0.06)", overflowX: "auto" },
  table: { width: "100%", borderCollapse: "collapse" },
  thead: { background: "#f7fafc" },
  th: { padding: "0.7rem 1rem", textAlign: "left", fontSize: "0.78rem", fontWeight: 700, color: "#4a5568", textTransform: "uppercase", letterSpacing: "0.04em" },
  tr: { borderBottom: "1px solid #edf2f7" },
  td: { padding: "0.7rem 1rem", fontSize: "0.9rem", color: "#2d3748" },
  badge: { padding: "2px 10px", borderRadius: "99px", fontSize: "0.78rem", fontWeight: 700, textTransform: "capitalize" },
  editBtn: { background: "#ebf8ff", color: "#2b6cb0", border: "none", borderRadius: "6px", padding: "3px 10px", cursor: "pointer", marginRight: "6px", fontWeight: 600, fontSize: "0.8rem" },
  delBtn: { background: "#fff5f5", color: "#c53030", border: "none", borderRadius: "6px", padding: "3px 10px", cursor: "pointer", fontWeight: 600, fontSize: "0.8rem" },
  pagination: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "1rem" },
  pageButtons: { display: "flex", gap: "0.75rem", alignItems: "center" },
  pageBtn: { background: "#fff", border: "1px solid #e2e8f0", borderRadius: "6px", padding: "4px 14px", cursor: "pointer", fontWeight: 600, fontSize: "0.85rem" },
  center: { textAlign: "center", padding: "3rem", color: "#718096" },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200 },
  modal: { background: "#fff", borderRadius: "12px", padding: "2rem", width: "100%", maxWidth: "420px", boxShadow: "0 8px 40px rgba(0,0,0,0.18)" },
  modalTitle: { margin: "0 0 1.25rem", fontSize: "1.2rem", fontWeight: 700, color: "#1a202c" },
  form: { display: "flex", flexDirection: "column", gap: "0.4rem" },
  label: { fontWeight: 600, fontSize: "0.85rem", color: "#4a5568" },
  input: { padding: "0.6rem 0.8rem", border: "1px solid #e2e8f0", borderRadius: "8px", fontSize: "0.95rem", marginBottom: "0.4rem" },
  modalActions: { display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "0.75rem" },
  cancelBtn: { background: "#edf2f7", color: "#4a5568", border: "none", borderRadius: "8px", padding: "0.55rem 1.2rem", cursor: "pointer", fontWeight: 600 },
  submitBtn: { background: "#3182ce", color: "#fff", border: "none", borderRadius: "8px", padding: "0.55rem 1.4rem", cursor: "pointer", fontWeight: 700 },
  formError: { background: "#fff5f5", border: "1px solid #fed7d7", color: "#c53030", padding: "0.65rem 0.85rem", borderRadius: "8px", marginBottom: "0.85rem", fontSize: "0.875rem" },
};

export default Users;
