import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { seatsAPI } from "../api";
import { useApp } from "../context";

export default function BookingPage() {
  const { showId } = useParams();
  const navigate = useNavigate();
  const { shows, createBooking } = useApp();

  const [seats, setSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [booking, setBooking] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);

  const show = shows.find((s) => s.id === parseInt(showId));

  useEffect(() => {
    async function fetchSeats() {
      try {
        setLoading(true);
        const { data } = await seatsAPI.getByShowId(showId);
        setSeats(data.data || []);
      } catch (err) {
        setError("Failed to load seats");
      } finally {
        setLoading(false);
      }
    }

    fetchSeats();
  }, [showId]);

  const handleSeatClick = (seatNumber, status) => {
    if (status !== "AVAILABLE") return;

    setSelectedSeats((prev) =>
      prev.includes(seatNumber)
        ? prev.filter((s) => s !== seatNumber)
        : [...prev, seatNumber]
    );
  };

  const handleBook = async () => {
    if (selectedSeats.length === 0) {
      setError("Please select at least one seat");
      return;
    }

    try {
      setBookingLoading(true);
      const result = await createBooking(parseInt(showId), selectedSeats);
      setBooking(result);
      setError(null);

      setTimeout(() => {
        navigate(`/status/${result.id}`);
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error || "Booking failed");
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <h1>Loading seats...</h1>
      </div>
    );
  }

  if (!show) {
    return (
      <div className="page">
        <h1>Show not found</h1>
        <Link to="/" className="btn btn-primary">
          ← Back to Shows
        </Link>
      </div>
    );
  }

  return (
    <div className="page">
      <Link to="/" className="back-link">
        ← Back
      </Link>

      <h1>{show.name}</h1>
      <p className="show-date">📅 {new Date(show.start_time).toLocaleString()}</p>

      {error && <p className="error">❌ {error}</p>}

      {booking && (
        <div className="booking-success">
          <h2>✅ Booking Created!</h2>
          <p>Booking ID: <strong>{booking.id}</strong></p>
          <p>Status: <strong>{booking.status}</strong></p>
          <p>Redirecting...</p>
        </div>
      )}

      {!booking && (
        <>
          <h2>Select Seats</h2>
          <div className="seat-grid">
            {seats.map((seat) => {
              const isSelected = selectedSeats.includes(seat.seat_number);
              const seatClass = `seat ${seat.status.toLowerCase()} ${isSelected ? "selected" : ""}`;

              return (
                <button
                  key={seat.id}
                  className={seatClass}
                  onClick={() => handleSeatClick(seat.seat_number, seat.status)}
                  disabled={seat.status !== "AVAILABLE"}
                  title={`Seat ${seat.seat_number} - ${seat.status}`}
                >
                  {seat.seat_number}
                </button>
              );
            })}
          </div>

          <div className="seat-legend">
            <span className="legend-item">
              <span className="seat available"></span> Available
            </span>
            <span className="legend-item">
              <span className="seat reserved"></span> Reserved
            </span>
            <span className="legend-item">
              <span className="seat booked"></span> Booked
            </span>
            <span className="legend-item">
              <span className="seat selected"></span> Selected
            </span>
          </div>

          <div className="booking-summary">
            <h3>Selected Seats: {selectedSeats.length > 0 ? selectedSeats.join(", ") : "None"}</h3>
            <button
              onClick={handleBook}
              disabled={selectedSeats.length === 0 || bookingLoading}
              className="btn btn-primary btn-large"
            >
              {bookingLoading ? "Processing..." : "Book Now"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
