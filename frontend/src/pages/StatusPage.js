import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { bookingsAPI } from "../api";

export default function StatusPage() {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchBooking() {
      try {
        setLoading(true);
        const { data } = await bookingsAPI.getById(bookingId);
        setBooking(data.data);
      } catch (err) {
        setError("Failed to fetch booking status");
      } finally {
        setLoading(false);
      }
    }

    fetchBooking();

    // Refresh status every 5 seconds
    const interval = setInterval(fetchBooking, 5000);
    return () => clearInterval(interval);
  }, [bookingId]);

  if (loading) {
    return (
      <div className="page">
        <h1>Loading booking status...</h1>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="page">
        <h1>❌ Error</h1>
        <p>{error || "Booking not found"}</p>
        <Link to="/" className="btn btn-primary">
          ← Back to Shows
        </Link>
      </div>
    );
  }

  const statusColors = {
    PENDING: "#FFA500",
    CONFIRMED: "#28A745",
    FAILED: "#DC3545",
    CANCELLED: "#6C757D",
  };

  const statusEmojis = {
    PENDING: "⏳",
    CONFIRMED: "✅",
    FAILED: "❌",
    CANCELLED: "🚫",
  };

  return (
    <div className="page">
      <Link to="/" className="back-link">
        ← Back
      </Link>

      <div className="status-card">
        <h1>
          {statusEmojis[booking.status]} {booking.status}
        </h1>

        <div className="booking-details">
          <div className="detail-row">
            <label>Booking ID:</label>
            <value className="mono">{booking.id}</value>
          </div>

          <div className="detail-row">
            <label>Show ID:</label>
            <value>{booking.show_id}</value>
          </div>

          <div className="detail-row">
            <label>Seats:</label>
            <value>{booking.seat_numbers.join(", ")}</value>
          </div>

          <div className="detail-row">
            <label>Status:</label>
            <value style={{ color: statusColors[booking.status], fontWeight: "bold" }}>
              {booking.status}
            </value>
          </div>

          {booking.status === "PENDING" && booking.expires_at && (
            <div className="detail-row">
              <label>Expires:</label>
              <value className="warning">
                {new Date(booking.expires_at).toLocaleString()}
              </value>
            </div>
          )}

          <div className="detail-row">
            <label>Created:</label>
            <value>{new Date(booking.created_at).toLocaleString()}</value>
          </div>

          {booking.confirmed_at && (
            <div className="detail-row">
              <label>Confirmed:</label>
              <value>{new Date(booking.confirmed_at).toLocaleString()}</value>
            </div>
          )}
        </div>

        {booking.status === "PENDING" && (
          <div className="info-box">
            <p>⏳ Your booking is pending confirmation. It will expire in 2 minutes.</p>
          </div>
        )}

        {booking.status === "CONFIRMED" && (
          <div className="success-box">
            <p>✅ Your booking is confirmed! Enjoy your show!</p>
          </div>
        )}

        {booking.status === "FAILED" && (
          <div className="error-box">
            <p>❌ Your booking expired and was automatically cancelled.</p>
            <Link to="/" className="btn btn-primary">
              Try Another Show
            </Link>
          </div>
        )}

        <Link to="/" className="btn btn-secondary btn-block">
          Back to Shows
        </Link>
      </div>
    </div>
  );
}
