import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";
import SeaProjects from "@/components/SeaProjects";

class MockIntersectionObserver implements IntersectionObserver {
  readonly root: Element | null = null;
  readonly rootMargin: string = "";
  readonly scrollMargin: string = "";
  readonly thresholds: ReadonlyArray<number> = [];
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
  takeRecords = vi.fn().mockReturnValue([]);
}

beforeAll(() => {
  globalThis.IntersectionObserver = MockIntersectionObserver as unknown as typeof IntersectionObserver;
});

const createdTimelines: Array<{ defaults?: Record<string, unknown>; scrollTrigger?: Record<string, unknown> }> = [];

vi.mock("gsap", () => ({
  default: {
    registerPlugin: vi.fn(),
    matchMedia: () => ({
      add: (_query: string, cb: () => void) => cb(),
      revert: vi.fn(),
    }),
    timeline: (config?: { defaults?: Record<string, unknown>; scrollTrigger?: Record<string, unknown> }) => {
      createdTimelines.push(config || {});
      return {
        fromTo: vi.fn().mockReturnThis(),
      };
    },
  },
  gsap: {
    registerPlugin: vi.fn(),
    matchMedia: () => ({
      add: (_query: string, cb: () => void) => cb(),
      revert: vi.fn(),
    }),
    timeline: (config?: { defaults?: Record<string, unknown>; scrollTrigger?: Record<string, unknown> }) => {
      createdTimelines.push(config || {});
      return {
        fromTo: vi.fn().mockReturnThis(),
      };
    },
  },
}));

vi.mock("gsap/ScrollTrigger", () => ({
  ScrollTrigger: { refresh: vi.fn() },
}));

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to, ...props }: { children: React.ReactNode; to: string }) => <a href={to} {...props}>{children}</a>,
  useLocation: ({ select }: { select: (location: { pathname: string }) => unknown }) => select({ pathname: "/projects/architecture" }),
}));

afterEach(() => {
  cleanup();
  createdTimelines.length = 0;
});

describe("SeaProjects image reveal", () => {
  it("configures all project image figures with right-to-left scrollTrigger reveals and waits for preloader", async () => {
    // If locked by preloader, should not create timelines yet
    document.documentElement.classList.add("sea-pre-lock");
    const { unmount } = render(<SeaProjects category="architecture" />);
    expect(createdTimelines.length).toBe(0);

    // When preloader unlocks, reveals are initialized
    await act(async () => {
      document.documentElement.classList.remove("sea-pre-lock");
      await new Promise((resolve) => setTimeout(resolve, 10));
    });

    expect(createdTimelines.length).toBeGreaterThan(0);
    createdTimelines.forEach((tl) => {
      expect(tl.scrollTrigger).toMatchObject({
        start: "top 90%",
        once: true,
      });
    });

    unmount();
  });

  it("renders unique footer headings for architecture, interior, landscape, and bim project pages", () => {
    const cases = [
      { category: "architecture" as const, expected: "Architecture,approached differently" },
      { category: "interior" as const, expected: "Next interesting spacecould start here" },
      { category: "landscape" as const, expected: "Next interesting spacecould start here" },
      { category: "bim" as const, expected: "Precision modelsbehind every build." },
    ];
    for (const { category, expected } of cases) {
      const { container, unmount } = render(<SeaProjects category={category} />);
      expect(container.querySelector(".sea-footer-top h2")?.textContent).toBe(expected);
      unmount();
    }
  });

  it("renders the hero banner section on architecture, interior, and landscape project pages", () => {
    for (const category of ["architecture", "interior", "landscape"] as const) {
      const { container, unmount } = render(<SeaProjects category={category} />);
      expect(container.querySelector(".sea-projects-hero-banner")).not.toBeNull();
      expect(container.querySelector(".sea-projects-hero-banner-img")).not.toBeNull();
      unmount();
    }
  });

  it("renders projects one per row in sequential order on mobile viewports for architecture, interior, and landscape", async () => {
    const originalMatchMedia = window.matchMedia;
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: (query: string) => ({
        matches: query.includes("max-width: 767px"),
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => {},
      }),
    });

    try {
      for (const category of ["architecture", "interior", "landscape"] as const) {
        createdTimelines.length = 0;
        const { container, unmount } = render(<SeaProjects category={category} />);
        const gallery = container.querySelector(".sea-projects-gallery");
        expect(gallery?.children).toHaveLength(1);
        expect(createdTimelines.length).toBeGreaterThan(0);
        expect(createdTimelines.every((tl) => tl.scrollTrigger?.["start"] === "top 90%")).toBe(true);
        unmount();
      }
    } finally {
      Object.defineProperty(window, "matchMedia", {
        writable: true,
        value: originalMatchMedia,
      });
    }
  });
});
