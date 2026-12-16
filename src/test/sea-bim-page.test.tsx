import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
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

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to, ...props }: { children: React.ReactNode; to: string }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
  useLocation: ({ select }: { select: (location: { pathname: string }) => unknown }) =>
    select({ pathname: "/projects/bim-copy" }),
}));

afterEach(cleanup);

describe("Projects BIM page", () => {
  it("renders the BIM overview, benefits, services, dimensions, software expertise, and CTA", () => {
    render(<SeaProjects category="bim" />);

    expect(screen.queryByText(/No bim projects published yet/i)).toBeNull();
    expect(screen.getByText(/Building Information Modeling \(BIM\) services/i)).toBeInTheDocument();

    expect(screen.getByRole("heading", { level: 2, name: /Why BIM/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: /Key Benefits/i })).toBeInTheDocument();
    expect(screen.getByText("3D intelligent building models")).toBeInTheDocument();
    expect(screen.getByText("Construction-ready documentation")).toBeInTheDocument();

    expect(screen.getByRole("heading", { level: 2, name: /Our BIM Services/i })).toBeInTheDocument();
    expect(screen.getByText("Architectural BIM Modeling")).toBeInTheDocument();
    expect(screen.getByText("Structural BIM Modeling")).toBeInTheDocument();
    expect(screen.getByText("MEP BIM Modeling")).toBeInTheDocument();
    expect(screen.getByText("BIM Coordination & Clash Detection")).toBeInTheDocument();
    expect(screen.getByText("Quantity Take-Off (5D BIM)")).toBeInTheDocument();
    expect(screen.getByText("Scan to BIM")).toBeInTheDocument();
    expect(screen.getByText("Construction Documentation")).toBeInTheDocument();

    expect(screen.getByRole("heading", { level: 2, name: /BIM Dimensions/i })).toBeInTheDocument();
    expect(screen.getByText("Intelligent Modeling")).toBeInTheDocument();
    expect(screen.getByText("Time & Construction Sequencing")).toBeInTheDocument();
    expect(screen.getByText("Cost Estimation and Quantity Management")).toBeInTheDocument();
    expect(screen.getByText("Sustainability & Facility Management")).toBeInTheDocument();

    expect(screen.getByRole("heading", { level: 2, name: /Software Expertise/i })).toBeInTheDocument();
    for (const software of ["Autodesk Revit", "Autodesk Navisworks", "AutoCAD", "Dynamo", "Twinmotion"]) {
      expect(screen.getByText(software)).toBeInTheDocument();
    }

    expect(
      screen.getByRole("heading", { level: 2, name: /Why Choose Studio for Eclectic Architecture\?/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: /Let's Build Digitally/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Start a BIM Enquiry/i })).toHaveAttribute("href", "/contact");
  });
});
