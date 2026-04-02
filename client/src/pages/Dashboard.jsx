import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend,
  PieChart, Pie, Cell, ResponsiveContainer
} from "recharts";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const COLORS = ["#3182ce", "#e53e3e", "#38a169", "#805ad5", "#dd6b20", "#d69e2e"];

const StatCard = ({ label, value, color }) => (
  <div style={{ ...styles.card, borderTop: `4px solid ${color}` }}>
    <p style={styles.cardLabel}>{label}</p>
    <p style={{ ...styles.cardValue, color }}>{value}</p>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [viewerTransactions, setViewerTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const { data } = await api.get("/dashboard/summary");
        setSummary(data.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load dashboard.");
      } finally {
        setLoading(false);
      }
    };

    const fetchViewerTransactions = async () => {
      try {
        const { data } = await api.get("/transactions", { params: { limit: 5 } });
        setViewerTransactions(data.data.transactions);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load your transactions.");
      } finally {
        setLoading(false);
      }
    };

    if (user.role === "admin" || user.role === "analyst") {
      fetchSummary();
    } else if (user.role === "viewer") {
      fetchViewerTransactions();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fmt = (n) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n || 0);

  if (loading) return <div style={styles.center}>Loading dashboard...</div>;
  if (error) return <div style={styles.error}>{error}</div>;

  if (user.role === "viewer") {
    const income = viewerTransactions
      .filter((tx) => tx.type === "income")
      .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
    const expenses = viewerTransactions
      .filter((tx) => tx.type === "expense")
      .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
    const balance = income - expenses;

    return (
      <div style={styles.page}>
        <h2 style={styles.heading}>Welcome, {user.name}</h2>
        <div style={styles.viewerNote}>
          <p>You have <strong>Viewer</strong> access. You can browse transactions assigned to you.</p>
          <p style={{ marginTop: "0.5rem", color: "#718096", fontSize: "0.9rem" }}>
            Dashboard analytics are available to Analysts and Admins.
          </p>
        </div>

        <div style={styles.cards}>
          <StatCard label="Your Income" value={fmt(income)} color="#38a169" />
          <StatCard label="Your Expenses" value={fmt(expenses)} color="#e53e3e" />
          <StatCard label="Your Balance" value={fmt(balance)} color={balance >= 0 ? "#3182ce" : "#e53e3e"} />
          <StatCard label="Assigned Transactions" value={viewerTransactions.length} color="#805ad5" />
        </div>

        <div style={styles.recentBox}>
          <h3 style={styles.chartTitle}>Recent Assigned Transactions</h3>
          {viewerTransactions.length === 0 ? (
            <div style={styles.center}>No transactions assigned yet.</div>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr style={styles.thead}>
                  <th style={styles.th}>Date</th>
                  <th style={styles.th}>Type</th>
                  <th style={styles.th}>Category</th>
                  <th style={styles.th}>Amount</th>
                  <th style={styles.th}>Description</th>
                </tr>
              </thead>
              <tbody>
                {viewerTransactions.map((tx) => (
                  <tr key={tx._id} style={styles.tr}>
                    <td style={styles.td}>{new Date(tx.date).toLocaleDateString()}</td>
                    <td style={styles.td}>
                      <span style={{ ...styles.typeBadge, background: tx.type === "income" ? "#c6f6d5" : "#fed7d7", color: tx.type === "income" ? "#276749" : "#9b2c2c" }}>
                        {tx.type}
                      </span>
                    </td>
                    <td style={styles.td}>{tx.category}</td>
                    <td style={{ ...styles.td, fontWeight: 600, color: tx.type === "income" ? "#38a169" : "#e53e3e" }}>{fmt(tx.amount)}</td>
                    <td style={styles.td}>{tx.description || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    );
  }

  if (!summary) return null;

  const { overview, categoryBreakdown, monthlyTrends, recentActivity } = summary;

  const monthNames = ["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthMap = {};
  monthlyTrends.forEach(({ _id, total }) => {
    const key = `${monthNames[_id.month]} ${_id.year}`;
    if (!monthMap[key]) monthMap[key] = { month: key, income: 0, expense: 0 };
    monthMap[key][_id.type] = total;
  });
  const monthlyData = Object.values(monthMap);

  const categoryData = categoryBreakdown.reduce((acc, item) => {
    const existing = acc.find((a) => a.name === item._id.category);
    if (existing) existing.value += item.total;
    else acc.push({ name: item._id.category, value: item.total });
    return acc;
  }, []);

  return (
    <div style={styles.page}>
      <h2 style={styles.heading}>Dashboard Overview</h2>

      <div style={styles.cards}>
        <StatCard label="Total Income" value={fmt(overview.totalIncome)} color="#38a169" />
        <StatCard label="Total Expenses" value={fmt(overview.totalExpenses)} color="#e53e3e" />
        <StatCard label="Net Balance" value={fmt(overview.netBalance)} color={overview.netBalance >= 0 ? "#3182ce" : "#e53e3e"} />
        <StatCard label="Transactions" value={overview.incomeCount + overview.expenseCount} color="#805ad5" />
      </div>

      <div style={styles.chartsRow}>
        <div style={styles.chartBox}>
          <h3 style={styles.chartTitle}>Monthly Trends</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={monthlyData}>
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => fmt(v)} />
              <Legend />
              <Bar dataKey="income" fill="#38a169" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expense" fill="#e53e3e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={styles.chartBox}>
          <h3 style={styles.chartTitle}>Spending by Category</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name }) => name}>
                {categoryData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => fmt(v)} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={styles.recentBox}>
        <h3 style={styles.chartTitle}>Recent Activity</h3>
        <table style={styles.table}>
          <thead>
            <tr style={styles.thead}>
              <th style={styles.th}>Date</th>
              <th style={styles.th}>Type</th>
              <th style={styles.th}>Category</th>
              <th style={styles.th}>Amount</th>
              <th style={styles.th}>Description</th>
            </tr>
          </thead>
          <tbody>
            {recentActivity.map((tx) => (
              <tr key={tx._id} style={styles.tr}>
                <td style={styles.td}>{new Date(tx.date).toLocaleDateString()}</td>
                <td style={styles.td}>
                  <span style={{ ...styles.typeBadge, background: tx.type === "income" ? "#c6f6d5" : "#fed7d7", color: tx.type === "income" ? "#276749" : "#9b2c2c" }}>
                    {tx.type}
                  </span>
                </td>
                <td style={styles.td}>{tx.category}</td>
                <td style={{ ...styles.td, fontWeight: 600, color: tx.type === "income" ? "#38a169" : "#e53e3e" }}>{fmt(tx.amount)}</td>
                <td style={styles.td}>{tx.description || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const styles = {
  page: { padding: "1.5rem 2rem", maxWidth: "1200px", margin: "0 auto" },
  heading: { fontSize: "1.5rem", fontWeight: 700, color: "#1a202c", marginBottom: "1.25rem" },
  center: { textAlign: "center", padding: "3rem", color: "#718096" },
  error: { margin: "2rem", padding: "1rem", background: "#fff5f5", color: "#c53030", borderRadius: "8px" },
  cards: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem", marginBottom: "1.5rem", marginTop: "1.5rem" },
  card: { background: "#fff", borderRadius: "10px", padding: "1.25rem 1.5rem", boxShadow: "0 1px 8px rgba(0,0,0,0.06)" },
  cardLabel: { margin: 0, fontSize: "0.82rem", color: "#718096", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" },
  cardValue: { margin: "0.4rem 0 0", fontSize: "1.6rem", fontWeight: 800 },
  chartsRow: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.5rem" },
  chartBox: { background: "#fff", borderRadius: "10px", padding: "1.25rem", boxShadow: "0 1px 8px rgba(0,0,0,0.06)" },
  chartTitle: { margin: "0 0 1rem", fontSize: "1rem", fontWeight: 700, color: "#2d3748" },
  recentBox: { background: "#fff", borderRadius: "10px", padding: "1.25rem", boxShadow: "0 1px 8px rgba(0,0,0,0.06)" },
  table: { width: "100%", borderCollapse: "collapse" },
  thead: { background: "#f7fafc" },
  th: { padding: "0.65rem 0.85rem", textAlign: "left", fontSize: "0.8rem", fontWeight: 700, color: "#4a5568", textTransform: "uppercase", letterSpacing: "0.04em" },
  tr: { borderBottom: "1px solid #edf2f7" },
  td: { padding: "0.65rem 0.85rem", fontSize: "0.9rem", color: "#2d3748" },
  typeBadge: { padding: "2px 10px", borderRadius: "99px", fontSize: "0.78rem", fontWeight: 700 },
  viewerNote: { background: "#ebf8ff", border: "1px solid #bee3f8", borderRadius: "10px", padding: "1.5rem", color: "#2b6cb0" },
};

export default Dashboard;
