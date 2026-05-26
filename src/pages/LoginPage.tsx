import React, { useEffect, useState } from "react";
import { login } from "../service/auth_service/login_service";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const LoginPage: React.FC = () => {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const auth = useAuth();

  const nav = useNavigate()

  // ^ LOGIN FUNCTION
  const handleLogin = async () => {
    setLoading(true);

    if (!email || !password) {
      setError("Please fill in all fields!");
      return;
    }

    try {

      const signIn = async () => {

        const data = await login(
          {
            email, password
          }
        )

        if (data?.code || data?.error) {

          setError(data?.error);

        } else if (data) {
          auth.login({
            ...data // explosion syntax
          });

          nav(data.role === "employee" ? "/employee" : "/manager")
        }

      }

      await signIn();

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      setError("Something went wrong, please try again later!");
    }

    // set loading false
    setLoading(false);
  };

  // * USE EFFECT
  useEffect(
    () => {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setError("");
    },
    [email, password]
  )

  return (
    <div className="d-flex justify-content-center align-items-center vh-100 bg-body-secondary">
      <div className="card shadow p-4" style={{ width: "350px", backgroundColor: "azure" }}>
        <h3 className="text-center mb-3">Leave Management System</h3>

        {/* Email */}
        <div className="mb-3">
          <label className="form-label">Email</label>
          <input
            type="email"
            className="form-control"
            placeholder="Enter work email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        {/* Password */}
        <div className="mb-3">
          <label className="form-label">Password</label>
          <input
            type="password"
            className="form-control"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {/* Error Message */}
        {error && (
          <div className="alert alert-danger py-2">{error}</div>
        )}

        {/* Login Button */}
        <button
          disabled={loading}
          className={`btn w-100 btn-primary`}
          onClick={handleLogin}
        >
          {loading ? "Loading..." : "Login"}
        </button>
      </div>
    </div>
  );
};

export default LoginPage;
