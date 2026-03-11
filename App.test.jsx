import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import App from "./App";

// Mock the fetch API
const mockDocs = {
  total: 2,
  page: 1,
  size: 10,
  results: [
    {
      id: 1,
      title: "Observation of the Higgs Boson",
      abstract: "A discovery at the LHC.",
      authors: ["ATLAS Collaboration"],
      doc_type: "article",
      year: 2012,
      doi: "10.1016/j.physletb.2012.08.021",
    },
    {
      id: 2,
      title: "Dark Matter Search Results",
      abstract: "No significant excess observed.",
      authors: ["CMS Collaboration"],
      doc_type: "report",
      year: 2023,
      doi: null,
    },
  ],
};

beforeEach(() => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => mockDocs,
  });
});

afterEach(() => jest.resetAllMocks());

test("renders header and search bar", () => {
  render(<App />);
  expect(screen.getByText(/Document Archive/i)).toBeInTheDocument();
  expect(screen.getByPlaceholderText(/Search research documents/i)).toBeInTheDocument();
});

test("displays results after search", async () => {
  render(<App />);
  fireEvent.change(screen.getByPlaceholderText(/Search research documents/i), {
    target: { value: "higgs" },
  });
  fireEvent.click(screen.getByText("Search"));

  await waitFor(() => {
    expect(screen.getByText(/Observation of the Higgs Boson/i)).toBeInTheDocument();
    expect(screen.getByText(/Dark Matter Search Results/i)).toBeInTheDocument();
  });
});

test("shows result count", async () => {
  render(<App />);
  fireEvent.click(screen.getByText("Search"));
  await waitFor(() => {
    expect(screen.getByText(/Found 2 documents/i)).toBeInTheDocument();
  });
});

test("shows error when API fails", async () => {
  global.fetch = jest.fn().mockRejectedValue(new Error("Network error"));
  render(<App />);
  fireEvent.click(screen.getByText("Search"));
  await waitFor(() => {
    expect(screen.getByText(/Error:/i)).toBeInTheDocument();
  });
});
