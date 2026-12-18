import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import OurTeamShowcase, { OUR_TEAM_MEMBERS } from "@/components/OurTeamShowcase";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("OurTeamShowcase", () => {
  it("renders the heading 'OUR TEAM' with separate OUR and TEAM tokens", () => {
    const { container } = render(<OurTeamShowcase />);

    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading).toBeInTheDocument();
    expect(heading).toHaveTextContent(/OUR\s+TEAM/i);

    const ourSpan = container.querySelector(".sea-ourteam-title-our");
    const teamSpan = container.querySelector(".sea-ourteam-title-team");
    expect(ourSpan).toBeInTheDocument();
    expect(teamSpan).toBeInTheDocument();
    expect(ourSpan).toHaveTextContent("OUR");
    expect(teamSpan).toHaveTextContent("TEAM");
  });

  it("renders custom heading 'THE MINDS THAT MAKE SEAIPL' when title prop is provided", () => {
    render(<OurTeamShowcase title="THE MINDS THAT MAKE SEAIPL" />);

    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading).toBeInTheDocument();
    expect(heading).toHaveTextContent("THE MINDS THAT MAKE SEAIPL");
  });

  it("renders all 10 team member cards in the carousel track without blazer placeholder cards", () => {
    const { container } = render(<OurTeamShowcase />);

    const grid = container.querySelector(".sea-ourteam-grid");
    expect(grid).toBeInTheDocument();

    const cards = container.querySelectorAll(".sea-ourteam-card");
    expect(cards.length).toBe(10);

    expect(OUR_TEAM_MEMBERS).toHaveLength(10);
    expect(screen.getByText("Harika")).toBeInTheDocument();
    expect(screen.getByText("CUSTOMER RELATIONSHIP MANAGER")).toBeInTheDocument();
    expect(screen.getByText("Venkatramana")).toBeInTheDocument();
    expect(screen.getByText("SR. ACCOUNTANT")).toBeInTheDocument();
    expect(screen.getByText("Gunda Padma")).toBeInTheDocument();
    expect(screen.getByText("MANAGER - OPERATIONS")).toBeInTheDocument();
    expect(screen.getByText("Deepu Divakaran")).toBeInTheDocument();
    expect(screen.getByText("Bopanna")).toBeInTheDocument();
    expect(screen.getByText("3D VISUALISER")).toBeInTheDocument();
    expect(screen.getByText("Veda Kuchipudi")).toBeInTheDocument();
    expect(screen.getByText("JR. ARCHITECT")).toBeInTheDocument();
    expect(screen.getByText("Sudha Paramesh")).toBeInTheDocument();
    expect(screen.getAllByText("SR. ARCHITECT")).toHaveLength(2);
    expect(screen.getByText("Ravi")).toBeInTheDocument();
    expect(screen.getByText("SITE SUPERVISOR")).toBeInTheDocument();
    expect(screen.getByText("Yamini")).toBeInTheDocument();
    expect(screen.getByText("ADMIN MANAGER")).toBeInTheDocument();
    expect(screen.getByText("Faiz")).toBeInTheDocument();
    expect(screen.getByText("OFFICE ASSISTANT")).toBeInTheDocument();
    expect(screen.queryByText("Team Member Name")).toBeNull();
  });

  it("renders the vertical SEA watermark inside each card", () => {
    const { container } = render(<OurTeamShowcase />);

    const watermarks = container.querySelectorAll(".sea-ourteam-watermark");
    expect(watermarks.length).toBe(10);
    watermarks.forEach((wm) => {
      expect(wm).toHaveTextContent("SEA");
    });
  });

  it("renders portrait images with descriptive alt text", () => {
    render(<OurTeamShowcase />);

    for (const member of OUR_TEAM_MEMBERS) {
      expect(screen.getByAltText(member.alt)).toBeInTheDocument();
    }
  });

  it("autoplays slowly in loop mode and pauses on hover", () => {
    vi.useFakeTimers();
    const { container } = render(<OurTeamShowcase />);

    expect(screen.getByRole("button", { name: "Show team slide 1" })).toHaveAttribute("aria-pressed", "true");

    act(() => {
      vi.advanceTimersByTime(4999);
    });
    expect(screen.getByRole("button", { name: "Show team slide 1" })).toHaveAttribute("aria-pressed", "true");

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByRole("button", { name: "Show team slide 2" })).toHaveAttribute("aria-pressed", "true");

    // Advance through the remaining desktop positions (7 total positions: 0..6) and loop back to 1
    for (let step = 0; step < 6; step++) {
      act(() => {
        vi.advanceTimersByTime(5000);
      });
    }
    expect(screen.getByRole("button", { name: "Show team slide 1" })).toHaveAttribute("aria-pressed", "true");

    // Pause on hover
    const section = container.querySelector(".sea-ourteam-section")!;
    fireEvent.mouseEnter(section);
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByRole("button", { name: "Show team slide 1" })).toHaveAttribute("aria-pressed", "true");

    // Resume on mouse leave
    fireEvent.mouseLeave(section);
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByRole("button", { name: "Show team slide 2" })).toHaveAttribute("aria-pressed", "true");
  });

  it("opens profile dialog on click and closes on close button or Escape key", () => {
    render(<OurTeamShowcase />);

    const firstCard = screen.getByRole("button", { name: /View profile of Gunda Padma/i });
    fireEvent.click(firstCard);

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText("Gunda Padma")).toBeInTheDocument();
    expect(within(dialog).getByText(/STUDIO ARCHITECTURE LEADERSHIP/i)).toBeInTheDocument();

    const closeBtn = within(dialog).getByRole("button", { name: /Close profile details/i });
    fireEvent.click(closeBtn);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("opens modal on Enter key for keyboard accessibility", () => {
    render(<OurTeamShowcase />);

    const seniorArchitectCard = screen.getByRole("button", { name: /View profile of Sudha Paramesh, SR\. ARCHITECT/i });
    fireEvent.keyDown(seniorArchitectCard, { key: "Enter" });

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText("SR. ARCHITECT")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
