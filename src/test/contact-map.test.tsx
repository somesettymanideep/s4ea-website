import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ContactLocations from "@/components/ContactLocations";

vi.mock("gsap", () => ({ gsap: { registerPlugin: vi.fn(), context: () => ({ revert: vi.fn() }) } }));
vi.mock("gsap/ScrollTrigger", () => ({ ScrollTrigger: {} }));
vi.mock("@tanstack/react-router", () => ({ Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a> }));
afterEach(cleanup);

const selectedStates = () => screen.getAllByRole("button").filter(element => element.hasAttribute("data-region-index") && element.getAttribute("aria-pressed") === "true").map(element => element.getAttribute("aria-label")).sort();

describe("Contact presence map", () => {
  it("defaults to highlighting all three office states without opening a pin tooltip", () => {
    render(<ContactLocations />);
    expect(selectedStates()).toEqual(["Andhra Pradesh", "Karnataka", "Telangana"]);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("shows Our Locations without Branches or Projects tabs or map legend and displays all three office addresses", () => {
    const { container } = render(<ContactLocations />);
    expect(screen.getByRole("tab", { name: "Our Locations" })).toBeTruthy();
    expect(screen.queryByRole("tab", { name: "Head Office" })).toBeNull();
    expect(screen.queryByRole("tab", { name: "Branches" })).toBeNull();
    expect(screen.queryByRole("tab", { name: "Projects" })).toBeNull();
    expect(container.querySelector(".contact-map-legend")).toBeNull();
    expect(screen.queryByText("Head Office")).toBeNull();
    expect(screen.queryByText("Branch Offices")).toBeNull();

    expect(screen.getByRole("heading", { name: "Hyderabad" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Vijayawada" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Bangalore" })).toBeTruthy();
    expect(screen.getByText(/Begumpet Main Road, Hyderabad/)).toBeTruthy();
    expect(screen.getByText(/BENZ Circle, Vijayawada/)).toBeTruthy();
    expect(screen.getByText(/HAL 2nd stage, Indiranagar, 80 feet road, Bangalore, Karnataka- 560038/)).toBeTruthy();

    const directionLinks = screen.getAllByRole("link", { name: /Get Directions/ });
    expect(directionLinks.map(link => link.getAttribute("href"))).toEqual([
      "https://maps.app.goo.gl/niDbnn9jyvPwicgG7",
      "https://maps.app.goo.gl/TCANGCHYDfFgM8m66",
      "https://maps.app.goo.gl/8AcuqasrF9h6tGeX8",
    ]);
  });

  it("highlights a pin when clicking its office card and restores all office states on Our Locations click without opening a tooltip", () => {
    render(<ContactLocations />);
    const vijayawadaCardButton = screen.getByRole("button", { name: /Vijayawada.*BENZ Circle/ });
    const vijayawadaPin = screen.getByRole("button", { name: "Vijayawada, Vijayawada, Andhra Pradesh" });
    fireEvent.click(vijayawadaCardButton);
    expect(vijayawadaCardButton.getAttribute("aria-pressed")).toBe("true");
    expect(vijayawadaPin.getAttribute("aria-pressed")).toBe("true");
    expect(screen.queryByRole("status")).toBeNull();

    fireEvent.mouseEnter(screen.getByRole("button", { name: "Hyderabad, Hyderabad, Telangana" }));
    expect(screen.getByRole("status").textContent).toContain("Hyderabad");

    fireEvent.click(screen.getByRole("tab", { name: "Our Locations" }));
    expect(selectedStates()).toEqual(["Andhra Pradesh", "Karnataka", "Telangana"]);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it.each([
    ["Hyderabad, Hyderabad, Telangana", "Hyderabad"],
    ["Vijayawada, Vijayawada, Andhra Pradesh", "Vijayawada"],
    ["Bangalore, Bangalore, Karnataka", "Bangalore"],
  ])("shows %s pin details only during hover or keyboard focus", (pinLabel, expectedCity) => {
    render(<ContactLocations />);
    const pin = screen.getByRole("button", { name: pinLabel });
    expect(screen.queryByRole("status")).toBeNull();

    fireEvent.mouseEnter(pin);
    expect(screen.getByRole("status").textContent).toContain(expectedCity);
    fireEvent.mouseLeave(pin);
    expect(screen.queryByRole("status")).toBeNull();

    fireEvent.click(pin);
    expect(screen.queryByRole("status")).toBeNull();

    fireEvent.focus(pin);
    expect(screen.getByRole("status").textContent).toContain(expectedCity);
    fireEvent.blur(pin);
    expect(screen.queryByRole("status")).toBeNull();
  });
});