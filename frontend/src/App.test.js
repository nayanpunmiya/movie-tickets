import { render, screen } from "@testing-library/react";
import axios from "axios";
import App from "./App";

// Mock axios to prevent actual API calls during tests
jest.mock("axios");

test("renders Shows heading", () => {
  // Mock axios to return empty shows list
  axios.get.mockResolvedValue({ data: { shows: [] } });

  render(<App />);
  const heading = screen.getByText(/Shows/i);
  expect(heading).toBeInTheDocument();
});
