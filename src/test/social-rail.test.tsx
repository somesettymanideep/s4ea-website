import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import SeaSocialRail from "@/components/SeaSocialRail";

afterEach(cleanup);

describe("Sticky right-center social media rail", () => {
  it.each([
    ["Twitter", "https://x.com/studio_s4ea"],
    ["Instagram", "https://www.instagram.com/seaipl_india?igsh=MTM1N3R6czl5NHVrMg%3D"],
    ["LinkedIn", "https://www.linkedin.com/company/studio-for-eclectic-architecture-india-private-limited/"],
    ["YouTube", "https://www.youtube.com/@studioforeclecticarchitect5252"],
  ])("renders %s link with expandable label and external target", (label, url) => {
    render(<SeaSocialRail />);
    const link = screen.getByRole("link", { name: label });
    expect(link).toHaveAttribute("href", url);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", expect.stringContaining("noopener"));
    expect(link.querySelector(".sea-social-label")?.textContent).toBe(label);
    expect(link.querySelector(".sea-social-icon svg")).not.toBeNull();
  });
});
