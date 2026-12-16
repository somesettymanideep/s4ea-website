import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import SeaProjectShell from "@/components/SeaProjectShell";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to, onClick, ...props }: { children: React.ReactNode; to: string; onClick?: (e: React.MouseEvent) => void }) => (
    <a
      href={to}
      onClick={(e) => {
        e.preventDefault();
        onClick?.(e);
      }}
      {...props}
    >
      {children}
    </a>
  ),
  useLocation: ({ select }: { select: (location: { pathname: string }) => unknown }) => select({ pathname: "/projects/gangadhar-estate" }),
}));
afterEach(cleanup);
describe("Project detail header boundary", () => {
  it("stays transparent while any project images remain and changes only after the gallery ends", () => {
    const { container } = render(<SeaProjectShell heroHeader><section className="project-morph" /></SeaProjectShell>);
    const gallery = container.querySelector(".project-morph");
    const header = container.querySelector("header");
    if (!gallery || !header) throw new Error("Gallery or header missing");
    let bottom = 1800;
    vi.spyOn(gallery, "getBoundingClientRect").mockImplementation(() => ({ bottom } as DOMRect));
    act(() => window.dispatchEvent(new Event("scroll")));
    expect(header.classList.contains("is-scrolled")).toBe(false);
    bottom = 1;
    act(() => window.dispatchEvent(new Event("scroll")));
    expect(header.classList.contains("is-scrolled")).toBe(false);
    bottom = 0;
    act(() => window.dispatchEvent(new Event("scroll")));
    expect(header.classList.contains("is-scrolled")).toBe(true);
    bottom = 120;
    act(() => window.dispatchEvent(new Event("scroll")));
    expect(header.classList.contains("is-scrolled")).toBe(false);
  });

  it("renders dropdown arrow next to Projects and closes dropdown on category click", () => {
    const { container } = render(<SeaProjectShell><div /></SeaProjectShell>);
    const navItem = container.querySelector(".sea-nav-item");
    if (!navItem) throw new Error("sea-nav-item missing");

    // Dropdown arrow exists
    const arrow = navItem.querySelector(".sea-nav-arrow");
    expect(arrow).not.toBeNull();

    // Submenu links exist
    const sub = navItem.querySelector(".sea-nav-sub");
    expect(sub).not.toBeNull();
    const architectureLink = Array.from(sub!.querySelectorAll("a")).find(
      (a) => a.textContent === "Architecture"
    );
    expect(architectureLink).toBeDefined();

    // Initially not is-closed
    expect(navItem.classList.contains("is-closed")).toBe(false);

    // Clicking sublink closes dropdown
    fireEvent.click(architectureLink!);
    expect(navItem.classList.contains("is-closed")).toBe(true);

    // Hovering again clears is-closed
    fireEvent.mouseEnter(navItem);
    expect(navItem.classList.contains("is-closed")).toBe(false);
  });

  it("renders custom footerHeading when provided and falls back to default", () => {
    const { container, rerender } = render(
      <SeaProjectShell footerHeading="Unique footer heading">
        <div />
      </SeaProjectShell>
    );
    expect(container.querySelector(".sea-footer-top h2")?.textContent).toBe("Unique footer heading");

    rerender(
      <SeaProjectShell>
        <div />
      </SeaProjectShell>
    );
    expect(container.querySelector(".sea-footer-top h2")?.textContent).toBe("Let’s CreateSomething Meaningful");
  });
});