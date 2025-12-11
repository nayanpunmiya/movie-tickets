import React, { createContext, useState, useContext, useCallback } from "react";
import { showsAPI, bookingsAPI } from "./api";

const AppContext = createContext();

export function AppProvider({ children }) {
  const [shows, setShows] = useState([]);
  const [bookings, setBookings] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Shows
  const fetchShows = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await showsAPI.getAll();
      setShows(data.data || []);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to fetch shows");
    } finally {
      setLoading(false);
    }
  }, []);

  const createShow = useCallback(async (name, start_time, total_seats) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await showsAPI.create(name, start_time, total_seats);
      await fetchShows();
      return data.data;
    } catch (err) {
      const errMsg = err.response?.data?.error || "Failed to create show";
      setError(errMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchShows]);

  // Bookings
  const createBooking = useCallback(async (show_id, seat_numbers) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await bookingsAPI.create(show_id, seat_numbers);
      const booking = data.data;
      setBookings((prev) => ({ ...prev, [booking.id]: booking }));
      return booking;
    } catch (err) {
      const errMsg = err.response?.data?.error || "Failed to create booking";
      setError(errMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getBooking = useCallback(async (bookingId) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await bookingsAPI.getById(bookingId);
      const booking = data.data;
      setBookings((prev) => ({ ...prev, [bookingId]: booking }));
      return booking;
    } catch (err) {
      setError(err.response?.data?.error || "Failed to fetch booking");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const confirmBooking = useCallback(async (bookingId) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await bookingsAPI.confirm(bookingId);
      setBookings((prev) => ({ ...prev, [bookingId]: data.data }));
      return data.data;
    } catch (err) {
      const errMsg = err.response?.data?.error || "Failed to confirm booking";
      setError(errMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const value = {
    shows,
    bookings,
    loading,
    error,
    fetchShows,
    createShow,
    createBooking,
    getBooking,
    confirmBooking,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within AppProvider");
  }
  return context;
}
