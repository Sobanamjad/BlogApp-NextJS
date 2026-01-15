"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import "./auth.css";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const router = useRouter();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();

    if (res.ok) {
      localStorage.setItem('user', JSON.stringify(data.user));
      router.push("/dashboard"); 
    } else {
      setError(data.error);
    }
  };

  return (
    <form className="auth-card" onSubmit={handleSubmit}>
      <h2>Login</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <input name="email" placeholder="Email" onChange={handleChange} />
      <input
        name="password"
        type="password"
        placeholder="Password"
        onChange={handleChange}
      />
      <button>Login</button>

      <p
        onClick={() => router.push("/forget-password")}
        style={{ cursor: "pointer", color: "blue", marginTop: "10px" }}
      >
        Forgot Password?
      </p>
    </form>
  );
}
