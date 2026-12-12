import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import App from "./App";

describe("App Komponente", () => {
  test("Rendert die Vite und React Überschriften", () => {
    render(<App />);
    expect(screen.getByText("Get started")).toBeInTheDocument();
  });
});
