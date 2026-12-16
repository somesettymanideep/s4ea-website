import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import type { ReactNode } from "react";

const mocks = vi.hoisted(() => ({
  slug: "mantralayam",
}));

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: { component: React.ComponentType }) => ({
    options,
    useParams: () => ({ slug: mocks.slug }),
  }),
  Link: ({ children, to, ...props }: { children: ReactNode; to: string }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
  notFound: () => new Error("Not found"),
  useRouter: () => ({ invalidate: vi.fn() }),
  useLocation: ({ select }: { select: (location: { pathname: string }) => unknown }) =>
    select({ pathname: `/projects/${mocks.slug}` }),
}));

vi.mock("gsap", () => ({
  gsap: {
    context: (cb: () => void) => {
      cb();
      return { revert: vi.fn() };
    },
    fromTo: vi.fn(),
  },
}));

import { Route } from "@/routes/projects_.$slug";

afterEach(cleanup);

describe("Project details metadata list", () => {
  it.each([
    ["mantralayam", "UVB Conventions"],
    ["kishore-jain-duplex", "Kishore Jain Duplex"],
    ["naksthravnam", "Naksthravnam"],
  ])("displays Project above Location on %s details page", (slug, expectedTitle) => {
    mocks.slug = slug;
    const Page = Route.options.component;
    if (!Page) throw new Error("Route component missing");

    const { container } = render(<Page />);
    const terms = Array.from(container.querySelectorAll(".project-information dl dt")).map(
      (el) => el.textContent,
    );
    const values = Array.from(container.querySelectorAll(".project-information dl dd")).map(
      (el) => el.textContent,
    );

    expect(terms[0]).toBe("Project");
    expect(values[0]).toBe(expectedTitle);
    expect(terms[1]).toBe("Location");
  });

  it("uses category-specific footer taglines on project detail pages", () => {
    const Page = Route.options.component;
    if (!Page) throw new Error("Route component missing");

    mocks.slug = "mantralayam";
    const archRender = render(<Page />);
    expect(archRender.container.querySelector(".sea-footer-top h2")?.textContent).toBe(
      "Architecture,approached differently",
    );
    archRender.unmount();

    mocks.slug = "kishore-jain-duplex";
    const interiorRender = render(<Page />);
    expect(interiorRender.container.querySelector(".sea-footer-top h2")?.textContent).toBe(
      "Next interesting spacecould start here",
    );
    interiorRender.unmount();

    mocks.slug = "naksthravnam";
    const landscapeRender = render(<Page />);
    expect(landscapeRender.container.querySelector(".sea-footer-top h2")?.textContent).toBe(
      "Have a site in mind?Let's shape your space.",
    );
  });

  it("renders the floor plan section below Project Details for interior projects with floor plans and omits it otherwise", () => {
    const Page = Route.options.component;
    if (!Page) throw new Error("Route component missing");

    mocks.slug = "pavani-residence";
    const withFloorPlan = render(<Page />);
    const floorPlanSection = withFloorPlan.container.querySelector(".project-floorplan");
    expect(floorPlanSection).toBeTruthy();
    expect(floorPlanSection?.querySelector("h2")?.textContent).toBe("Floor Plan");
    const floorPlanImg = floorPlanSection?.querySelector("img");
    expect(floorPlanImg).toBeTruthy();
    expect(floorPlanImg?.getAttribute("alt")).toContain("Pavani Residence");
    withFloorPlan.unmount();

    mocks.slug = "chandramouli";
    const withTwoFloorPlans = render(<Page />);
    const chandramouliPlans = withTwoFloorPlans.container.querySelectorAll(".project-floorplan img");
    expect(chandramouliPlans).toHaveLength(2);
    withTwoFloorPlans.unmount();

    mocks.slug = "sweet-stories";
    const withoutFloorPlan = render(<Page />);
    expect(withoutFloorPlan.container.querySelector(".project-floorplan")).toBeNull();
  });

  it("keeps the first Project Details paragraph untouched and renders the second paragraph in a separate landscape container section", () => {
    const Page = Route.options.component;
    if (!Page) throw new Error("Route component missing");

    for (const slug of ["rega-prime", "naksthravnam", "chandramouli"]) {
      mocks.slug = slug;
      const view = render(<Page />);
      const primaryParagraphs = view.container.querySelectorAll(".project-information p");
      const landscapeParagraphs = view.container.querySelectorAll(
        ".project-information-landscape .project-information-landscape-container p",
      );
      expect(primaryParagraphs, `${slug} primary paragraph count`).toHaveLength(1);
      expect(landscapeParagraphs, `${slug} landscape paragraph count`).toHaveLength(1);
      expect(primaryParagraphs[0]?.textContent?.trim().length).toBeGreaterThan(20);
      expect(landscapeParagraphs[0]?.textContent?.trim().length).toBeGreaterThan(20);
      view.unmount();
    }
  });
});
