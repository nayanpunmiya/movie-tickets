import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../context";

export default function ShowsPage() {
  const { shows, loading, error, fetchShows } = useApp();

  useEffect(() => {
    fetchShows();
  }, [fetchShows]);

  if (loading) {
    return (
      <div className="page">
        <h1>🎬 Shows</h1>
        <p className="loading">Loading shows...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <h1>🎬 Shows</h1>
        <p className="error">❌ {error}</p>
        <button onClick={fetchShows} className="btn btn-primary">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="page">
      <h1>🎬 Shows</h1>

      {shows.length === 0 ? (
        <p className="no-data">No shows available. <Link to="/admin">Create one</Link>.</p>
      ) : (
        <div className="shows-grid">
          {shows.map((show) => (
            <div key={show.id} className="show-card">
              <h2>{show.name}</h2>
              <p className="show-date">
                📅 {new Date(show.start_time).toLocaleString()}
              </p>
              <p className="show-seats">🪑 {show.total_seats} seats</p>
              <Link to={`/booking/${show.id}`} className="btn btn-primary">
                Select Seats
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
