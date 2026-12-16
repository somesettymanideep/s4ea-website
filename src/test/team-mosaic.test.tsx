import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import TeamMosaic, { MOSAIC_COLUMNS } from "@/components/about-copy/TeamMosaic";

afterEach(cleanup);

describe("TeamMosaic in about-copy", () => {
  it("renders the heading 'THE MINDS THAT MAKE SEA.' and eyebrow label", () => {
    const { container } = render(<TeamMosaic />);

    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading).toBeInTheDocument();
    expect(heading).toHaveTextContent(/THE MINDS THAT MAKE SEA/i);

    const eyebrow = container.querySelector(".sea2-team-eyebrow");
    expect(eyebrow).toBeInTheDocument();
    expect(eyebrow).toHaveTextContent(/The Studio Collective/i);
  });

  it("renders 6 columns with 12 total cards in staggered layout", () => {
    const { container } = render(<TeamMosaic />);

    const grid = container.querySelector(".sea2-team-grid");
    expect(grid).toBeInTheDocument();

    const columns = container.querySelectorAll(".sea2-team-column");
    expect(columns).toHaveLength(6);

    const cards = container.querySelectorAll(".sea2-team-card");
    expect(cards).toHaveLength(12);

    // Verify 6 tall cards and 6 short cards
    const tallCards = container.querySelectorAll(".sea2-team-card.is-tall");
    const shortCards = container.querySelectorAll(".sea2-team-card.is-short");
    expect(tallCards).toHaveLength(6);
    expect(shortCards).toHaveLength(6);
  });

  it("renders all 12 team members with roles, names, and images", () => {
    render(<TeamMosaic />);

    const allMembers = MOSAIC_COLUMNS.flat();
    expect(allMembers).toHaveLength(12);

    for (const member of allMembers) {
      expect(screen.getByText(member.name)).toBeInTheDocument();
      expect(screen.getByText(member.role)).toBeInTheDocument();
      expect(screen.getByAltText(`Portrait of ${member.name}`)).toBeInTheDocument();
    }
  });

  it("renders hover overlay structure on every card with template colors and accents", () => {
    const { container } = render(<TeamMosaic />);

    const overlays = container.querySelectorAll(".sea2-team-card-overlay");
    expect(overlays).toHaveLength(12);

    const badges = container.querySelectorAll(".sea2-team-card-badge");
    expect(badges).toHaveLength(12);

    const names = container.querySelectorAll(".sea2-team-card-name");
    expect(names).toHaveLength(12);

    const accentBars = container.querySelectorAll(".sea2-team-card-accent-bar");
    expect(accentBars).toHaveLength(12);
  });
});
