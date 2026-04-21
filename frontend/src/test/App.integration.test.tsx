import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { App } from "../App";

describe("App integration", () => {
  it("submits message and shows response text", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          assistantText: "Encontre 3 variaciones para C major.",
          queries: [{ root: "C", quality: "major", count: 3, filters: [] }],
          results: [],
          unsupportedRequests: []
        })
      })
    );

    render(<App />);
    fireEvent.change(screen.getByPlaceholderText("Example: Show me 5 voicings for Em and D7"), {
      target: { value: "show me C" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));

    await waitFor(() => {
      expect(screen.getByText("Encontre 3 variaciones para C major.")).toBeInTheDocument();
    });
  });
});

