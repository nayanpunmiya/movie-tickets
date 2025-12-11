import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../context";

export default function AdminPage() {
  const navigate = useNavigate();
  const { loading, error, createShow } = useApp();

  const [form, setForm] = useState({
    name: "",
    start_time: "",
    total_seats: "",
  });
  const [formError, setFormError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);
    setSuccess(false);

    if (!form.name || !form.start_time || !form.total_seats) {
      setFormError("All fields are required");
      return;
    }

    const seats = parseInt(form.total_seats);
    if (seats <= 0 || seats > 500) {
      setFormError("Total seats must be between 1 and 500");
      return;
    }

    try {
      await createShow(form.name, form.start_time, seats);
      setSuccess(true);
      setForm({ name: "", start_time: "", total_seats: "" });

      setTimeout(() => {
        navigate("/");
      }, 1500);
    } catch (err) {
      setFormError(err.response?.data?.error || "Failed to create show");
    }
  };

  return (
    <div className="page">
      <Link to="/" className="back-link">
        ← Back
      </Link>

      <div className="admin-container">
        <h1>🎬 Create New Show</h1>

        {success && (
          <div className="success-box">
            <p>✅ Show created successfully! Redirecting...</p>
          </div>
        )}

        {error && <p className="error">❌ {error}</p>}
        {formError && <p className="error">❌ {formError}</p>}

        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label htmlFor="name">Show Name *</label>
            <input
              id="name"
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g., The Matrix"
              maxLength={255}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="start_time">Start Date & Time *</label>
            <input
              id="start_time"
              type="datetime-local"
              name="start_time"
              value={form.start_time}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="total_seats">Total Seats *</label>
            <input
              id="total_seats"
              type="number"
              name="total_seats"
              value={form.total_seats}
              onChange={handleChange}
              placeholder="e.g., 50"
              min="1"
              max="500"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary btn-large"
          >
            {loading ? "Creating..." : "Create Show"}
          </button>
        </form>

        <p className="form-hint">Once created, the system will automatically generate all seat assignments.</p>
      </div>
    </div>
  );
}
