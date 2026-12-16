import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

vi.mock("gsap", () => {
  const timeline = () => ({
    fromTo: vi.fn().mockReturnThis(),
    to: vi.fn().mockReturnThis(),
    add: vi.fn().mockReturnThis(),
    pause: vi.fn(),
    play: vi.fn(),
    kill: vi.fn(),
  });
  return {
    default: {
      timeline,
      set: vi.fn(),
      to: vi.fn(() => ({ kill: vi.fn() })),
    },
  };
});

import SeaPreloader from "@/components/SeaPreloader";

afterEach(cleanup);

describe("SeaPreloader Saved By Zero font", () => {
  it("loads Saved By Zero font and renders the studio preloader tagline", () => {
    const loadSpy = vi.fn().mockResolvedValue([]);
    Object.defineProperty(document, "fonts", {
      configurable: true,
      value: { load: loadSpy },
    });

    render(<SeaPreloader />);

    expect(screen.getByText("STUDIO FOR ECLECTIC ARCHITECTURE")).toHaveClass("sea-pre-tag");
    expect(loadSpy).toHaveBeenCalledWith('400 20px "Saved By Zero"');
  });

  it("declares Saved By Zero @font-face and pre-tag font-family in studio.html and styles.css", () => {
    const studioHtml = fs.readFileSync(path.resolve("public/studio.html"), "utf-8");
    const stylesCss = fs.readFileSync(path.resolve("src/styles.css"), "utf-8");

    expect(studioHtml).toContain('font-family:"Saved By Zero"');
    expect(studioHtml).toContain('#pre .pre-tag{margin-top:clamp(20px,3vw,42px);font-family:"Saved By Zero"');
    expect(stylesCss).toContain('font-family: "Saved By Zero";');
    expect(stylesCss).toContain('font-family: "Saved By Zero", "Good Times"');
    expect(stylesCss).toMatch(/\.sea-about \.history-logo-caption\s*\{[^}]*font-family:\s*"Saved By Zero"/);
  });
});
