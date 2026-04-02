import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const roleBadgeColor = { admin: "#e53e3e", analyst: "#805ad5", viewer: "#38a169" };

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (!user) return null;

  return (
    <nav style={styles.nav}>
      <div style={styles.left}>
        <Link to="/dashboard" style={styles.brand}>💰 FinanceDash</Link>
        <Link to="/dashboard" style={styles.link}>Dashboard</Link>
        <Link to="/transactions" style={styles.link}>Transactions</Link>
        {user.role === "admin" && (
          <Link to="/users" style={styles.link}>Users</Link>
        )}
      </div>
      <div style={styles.right}>
        <span style={{ ...styles.badge, background: roleBadgeColor[user.role] || "#718096" }}>
          {user.role}
        </span>
        <span style={styles.name}>{user.name}</span>
        <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
      </div>
    </nav>
  );
};

const styles = {
  nav: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 1.5rem", height: "60px", background: "#1a202c", color: "#fff", position: "sticky", top: 0, zIndex: 100 },
  left: { display: "flex", alignItems: "center", gap: "1.5rem" },
  brand: { color: "#fff", textDecoration: "none", fontWeight: 800, fontSize: "1.1rem" },
  link: { color: "#cbd5e0", textDecoration: "none", fontSize: "0.9rem", fontWeight: 500 },
  right: { display: "flex", alignItems: "center", gap: "0.85rem" },
  badge: { padding: "2px 10px", borderRadius: "99px", fontSize: "0.75rem", fontWeight: 700, color: "#fff", textTransform: "capitalize" },
  name: { fontSize: "0.9rem", color: "#e2e8f0" },
  logoutBtn: { background: "transparent", border: "1px solid #4a5568", color: "#a0aec0", padding: "4px 12px", borderRadius: "6px", cursor: "pointer", fontSize: "0.85rem" },
};

export default Navbar;
