import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const result = await login(form.email, form.password);
    if (result.success) {
      navigate("/dashboard");
    } else {
      setError(result.message);
    }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <h1 style={styles.title}>Finance Dashboard</h1>
        <p style={styles.subtitle}>Sign in to your account</p>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label}>Email</label>
          <input
            style={styles.input}
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
          />

          <label style={styles.label}>Password</label>
          <input
            style={styles.input}
            type="password"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="••••••••"
          />

          <button style={styles.button} type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div style={styles.hint}>
          <strong>Demo accounts:</strong><br />
          admin@finance.com / admin123<br />
          analyst@finance.com / analyst123<br />
          viewer@finance.com / viewer123
        </div>
      </div>
    </div>
  );
};

const styles = {
  wrapper: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f0f4f8" },
  card: { background: "#fff", padding: "2.5rem", borderRadius: "12px", boxShadow: "0 4px 24px rgba(0,0,0,0.08)", width: "100%", maxWidth: "420px" },
  title: { margin: 0, fontSize: "1.6rem", fontWeight: 700, color: "#1a202c" },
  subtitle: { color: "#718096", marginTop: "0.3rem", marginBottom: "1.5rem" },
  error: { background: "#fff5f5", border: "1px solid #fed7d7", color: "#c53030", padding: "0.75rem 1rem", borderRadius: "8px", marginBottom: "1rem", fontSize: "0.9rem" },
  form: { display: "flex", flexDirection: "column", gap: "0.5rem" },
  label: { fontWeight: 600, fontSize: "0.875rem", color: "#4a5568" },
  input: { padding: "0.65rem 0.85rem", border: "1px solid #e2e8f0", borderRadius: "8px", fontSize: "1rem", marginBottom: "0.5rem", outline: "none" },
  button: { marginTop: "0.75rem", padding: "0.75rem", background: "#3182ce", color: "#fff", border: "none", borderRadius: "8px", fontWeight: 700, fontSize: "1rem", cursor: "pointer" },
  hint: { marginTop: "1.5rem", padding: "0.85rem", background: "#ebf8ff", borderRadius: "8px", fontSize: "0.8rem", color: "#2b6cb0", lineHeight: 1.7 },
};

export default Login;
