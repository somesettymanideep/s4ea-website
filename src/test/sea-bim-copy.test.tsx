import fs from "node:fs";
import path from "node:path";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import SeaBimCopy from "@/components/SeaBimCopy";

vi.mock("gsap", () => ({
  gsap: {
    registerPlugin: vi.fn(),
    matchMedia: () => ({
      add: (_query: string, cb: () => void) => cb(),
      revert: vi.fn(),
    }),
    from: vi.fn(),
  },
}));

vi.mock("gsap/ScrollTrigger", () => ({
  ScrollTrigger: {
    refresh: vi.fn(),
  },
}));

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to, ...props }: { children: React.ReactNode; to: string }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
  useLocation: ({ select }: { select: (location: { pathname: string }) => unknown }) =>
    select({ pathname: "/projects/bim" }),
}));

afterEach(cleanup);

describe("Projects BIM Copy page", () => {
  it("renders all layout sections from the design while preserving SeaProjectShell header and footer", () => {
    const { container } = render(<SeaBimCopy />);

    expect(container.querySelector(".sea-header")).toBeInTheDocument();
    expect(container.querySelector(".sea-footer")).toBeInTheDocument();

    expect(container.querySelector(".sea-projects-hero-banner")).toBeInTheDocument();
    expect(screen.getByAltText(/BIM Portfolio/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: /The Models\s*Behind the Build\s*\./i })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /BIM SERVICES\./i })).not.toBeInTheDocument();
    expect(container.querySelector(".sea-bim2-three")).not.toBeInTheDocument();
    expect(
      screen.getByText(/At Studio for Eclectic Architecture India Pvt\. Ltd\., we provide Building Information Modeling \(BIM\) services that integrate architecture, structural and MEP disciplines into intelligent digital models/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/BUILDING\s*THE FUTURE/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Watch Overview/i })).not.toBeInTheDocument();
    const whyBimHeading = screen.getByRole("heading", { level: 2, name: /Why BIM\s*\?/i });
    expect(whyBimHeading).toHaveClass("sea-bim2-section-title");
    const benefitsHeading = screen.getByRole("heading", { level: 3, name: /Key Benefits/i });
    expect(benefitsHeading).toHaveClass("sea-bim2-section-title");
    expect(screen.queryByText(/BEYOND DRAWINGS/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/ABOUT BIM/i)).not.toBeInTheDocument();
    expect(
      screen.getByText(/BIM is an intelligent digital process that creates and manages accurate building information throughout the project lifecycle/i),
    ).toBeInTheDocument();
    for (const benefit of [
      "3D intelligent building models",
      "Clash detection and coordination",
      "Accurate quantity take-offs and BOQs",
      "Reduced construction errors and rework",
      "Improved collaboration among project teams",
      "Enhanced project planning and scheduling",
      "Cost and time optimization",
      "Construction-ready documentation",
    ]) {
      expect(screen.getByText(benefit)).toBeInTheDocument();
    }
    const servicesHeading = screen.getByRole("heading", { level: 2, name: /BIM Services/i });
    expect(servicesHeading).toHaveClass("sea-bim2-section-title");
    expect(screen.queryByText(/EVERY DISCIPLINE/i)).not.toBeInTheDocument();
    const dimensionsHeading = screen.getByRole("heading", { level: 2, name: /BIM\s*DIMENSIONS/i });
    expect(dimensionsHeading).toHaveClass("sea-bim2-section-title");
    expect(screen.queryByText(/FROM 3D MODELS/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Unlock greater value with advanced BIM dimensions\./i)).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Learn More/i })).not.toBeInTheDocument();
    const softwareHeading = screen.getByRole("heading", { level: 2, name: /SOFTWARE\s*EXPERTISE/i });
    expect(softwareHeading).toHaveClass("sea-bim2-section-title");
    expect(screen.queryByText(/POWERED BY/i)).not.toBeInTheDocument();
    const whyHeading = screen.getByRole("heading", { level: 2, name: /Why Choose Studio for\s*Eclectic Architecture\?/i });
    expect(whyHeading).toHaveClass("sea-bim2-section-title");
    expect(screen.queryByText(/WHY CHOOSE SEA/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/PRECISION IN EVERY MODEL/i)).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: /LET'S BUILD DIGITALLY\./i })).toBeInTheDocument();

    expect(screen.getByText("Architectural BIM Modeling")).toBeInTheDocument();
    expect(screen.getByText("Structural BIM Modeling")).toBeInTheDocument();
    expect(screen.getByText("MEP BIM Modeling")).toBeInTheDocument();
    expect(screen.getByText("BIM Coordination & Clash Detection")).toBeInTheDocument();
    expect(screen.getByText("Quantity Take-Off (5D BIM)")).toBeInTheDocument();
    expect(screen.getByText("Scan to BIM")).toBeInTheDocument();
    expect(screen.getByText("Construction Documentation")).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Previous BIM service" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next BIM service" })).toBeInTheDocument();
    expect(container.querySelectorAll(".sea-bim2-service-thumb img")).toHaveLength(7);

    for (const dim of ["3D", "4D", "5D", "6D"]) {
      expect(screen.getByText(dim)).toBeInTheDocument();
    }

    for (const tool of ["Autodesk Revit", "AutoCAD", "Autodesk Navisworks", "Dynamo", "Twinmotion"]) {
      expect(screen.getByText(tool)).toBeInTheDocument();
      expect(screen.getByAltText(`${tool} logo`)).toBeInTheDocument();
    }

    expect(screen.queryByRole("link", { name: /Discuss Your BIM Services/i })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Contact Our Team/i })).toHaveAttribute("href", "/contact");

    const whyFrame = container.querySelector(".sea-bim2-why-frame") as HTMLElement;
    expect(within(whyFrame).getByAltText("Integrated Architecture, Structural, and MEP BIM building cutaway")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Quality-focused BIM deliverables" }));
    expect(within(whyFrame).getByAltText("Quality-focused BIM construction documentation and deliverables")).toBeInTheDocument();
    fireEvent.mouseEnter(screen.getByRole("button", { name: "Experienced coordination team" }));
    expect(within(whyFrame).getByAltText("Multidisciplinary BIM coordination and clash detection model")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cost-effective and timely project execution" }));
    expect(within(whyFrame).getByAltText("4D construction scheduling for cost-effective and timely project execution")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Client-centric approach with scalable BIM solutions" }));
    expect(within(whyFrame).getByAltText("Client-centric scalable 3D architectural BIM model")).toBeInTheDocument();
  });

  it("sets BIM Services to a two-column grid and subpage banners to 150px on mobile viewports", () => {
    const stylesCss = fs.readFileSync(path.resolve("src/styles.css"), "utf-8");

    expect(stylesCss).toMatch(/\.sea-projects-hero-banner\s*\{\s*min-height:\s*150px;\s*height:\s*150px;/);
    expect(stylesCss).toMatch(/\.careers-hero\s*\{\s*min-height:\s*150px;\s*height:\s*150px;/);
    expect(stylesCss).toMatch(/\.sea-projects \.sea-bim2-services-rail\s*\{\s*display:\s*grid;\s*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\);/);
  });
});
