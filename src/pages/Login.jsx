import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = (await api.post("/auth/login", { email, password })).data;

      if (res.data.user.role !== "admin") {
        alert("Bạn không có quyền truy cập Admin!");
        return;
      }

      localStorage.setItem("admin_token", res.data.access_token);
      localStorage.setItem("admin_user", JSON.stringify(res.data.user));
      navigate("/dashboard");
    } catch (error) {
      alert(
        "Đăng nhập thất bại: " +
          (error.response?.data?.message || error.message)
      );
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <span style={{ fontSize: 40, display: "block", marginBottom: 10 }}>
            🛡️
          </span>
          <h2 style={styles.title}>Admin Portal</h2>
          <p style={styles.subtitle}>Đăng nhập để truy cập hệ thống quản trị</p>
        </div>
        <form
          onSubmit={handleLogin}
          style={{ display: "flex", flexDirection: "column", gap: 20 }}
        >
          <div>
            <input
              style={styles.input}
              type="email"
              placeholder="Email Admin"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <input
              style={styles.input}
              type="password"
              placeholder="Mật khẩu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button style={styles.button} type="submit">
            Đăng nhập
          </button>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(135deg, #2c3e50 0%, #3498db 100%)",
    fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  },
  card: {
    background: "white",
    padding: "50px 40px",
    borderRadius: "8px",
    boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
    width: "100%",
    maxWidth: "400px",
  },
  header: {
    textAlign: "center",
    marginBottom: "30px",
  },
  title: {
    color: "#2c3e50",
    fontSize: "26px",
    fontWeight: "700",
    margin: "0 0 10px 0",
  },
  subtitle: {
    color: "#7f8c8d",
    fontSize: "14px",
    margin: 0,
  },
  input: {
    width: "100%",
    padding: "14px 16px",
    borderRadius: "6px",
    border: "1px solid #dcdcdc",
    fontSize: "15px",
    color: "#333",
    boxSizing: "border-box",
    outline: "none",
    transition: "border 0.2s",
  },
  button: {
    width: "100%",
    padding: "14px",
    background: "linear-gradient(to right, #3498db, #2980b9)",
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "600",
    marginTop: "10px",
    boxShadow: "0 4px 10px rgba(52, 152, 219, 0.3)",
  },
};

export default Login;
