import axios from "axios";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:4000/api";

const apiClient = axios.create({
  baseURL: API_BASE,
  headers: {
    "Content-Type": "application/json",
  },
});

// Shows API
export const showsAPI = {
  getAll: () => apiClient.get("/shows"),
  getById: (id) => apiClient.get(`/shows/${id}`),
  create: (name, start_time, total_seats) =>
    apiClient.post("/admin/shows", { name, start_time, total_seats }),
};

// Seats API
export const seatsAPI = {
  getByShowId: (showId) => apiClient.get(`/shows/${showId}/seats`),
};

// Bookings API
export const bookingsAPI = {
  create: (show_id, seat_numbers) =>
    apiClient.post("/bookings", { show_id, seat_numbers }),
  getById: (id) => apiClient.get(`/bookings/${id}`),
  confirm: (id) => apiClient.post(`/bookings/${id}/confirm`),
};

// Health check
export const healthCheck = () => apiClient.get("/health");

export default apiClient;
