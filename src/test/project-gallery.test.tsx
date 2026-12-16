import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { gsap } from "gsap";
import HistoryText from "@/components/HistoryText";
import ProjectMorphGallery from "@/components/ProjectMorphGallery";
import { getProject } from "@/lib/projects";

vi.mock("gsap", () => ({
  gsap: {
    context: (cb: () => void) => {
      cb();
      return { revert: vi.fn() };
    },
    fromTo: vi.fn(),
  },
}));

afterEach(cleanup);

describe("Project details gallery fade transition", () => {
  it("renders gallery slides with fade classes and shows the first image active initially", () => {
    const project = getProject("gangadhar-estate");
    if (!project) throw new Error("gangadhar-estate project missing");

    const { container } = render(<ProjectMorphGallery project={project} />);
    const slides = container.querySelectorAll(".project-gallery-fade-slide");
    expect(slides.length).toBeGreaterThanOrEqual(2);

    expect(slides[0]?.classList.contains("is-active")).toBe(true);
    expect(slides[1]?.classList.contains("is-active")).toBe(false);

    // First slide is visible: caption is displayed at heading size without project title or location
    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading).toHaveTextContent("An Unconventional Form. An Iconic Presence");
    expect(screen.queryByText("Gangadhar Estate")).not.toBeInTheDocument();
    expect(screen.queryByText("Vijayawada")).not.toBeInTheDocument();
  });

  it("renders centered left/right arrows without dots and clicks Next image to scroll", () => {
    const project = getProject("gangadhar-estate");
    if (!project) throw new Error("gangadhar-estate project missing");

    const { container } = render(<ProjectMorphGallery project={project} />);
    expect(screen.queryByRole("button", { name: /Show image \d/ })).not.toBeInTheDocument();
    expect(container.querySelector(".project-gallery-dots")).toBeNull();

    const prevButton = screen.getByRole("button", { name: "Previous image" });
    const nextButton = screen.getByRole("button", { name: "Next image" });
    expect(prevButton.classList.contains("project-gallery-arrow-prev")).toBe(true);
    expect(nextButton.classList.contains("project-gallery-arrow-next")).toBe(true);
    expect(prevButton).toBeDisabled();
    expect(nextButton).toBeEnabled();

    const scrollSpy = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    fireEvent.click(nextButton);
    expect(scrollSpy).toHaveBeenCalled();
    scrollSpy.mockRestore();
  });

  it("handles keyboard navigation between gallery slides", () => {
    const project = getProject("gangadhar-estate");
    if (!project) throw new Error("gangadhar-estate project missing");

    const { container } = render(<ProjectMorphGallery project={project} />);
    const gallerySection = container.querySelector(".project-morph");
    if (!gallerySection) throw new Error("gallery section missing");

    const scrollSpy = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    fireEvent.keyDown(gallerySection, { key: "ArrowRight" });
    expect(scrollSpy).toHaveBeenCalled();
    scrollSpy.mockRestore();
  });
});

describe("Project gallery photo-count rules", () => {
  it.each([3, 4])("keeps %i photos scroll-driven, including exactly four", (count) => {
    const source = getProject("kishore-jain-duplex");
    if (!source?.gallery) throw new Error("gallery missing");
    const { container } = render(<ProjectMorphGallery project={{ ...source, gallery: source.gallery.slice(0, count) }} />);
    const section = container.querySelector(".project-morph");
    if (!section) throw new Error("gallery section missing");
    expect(container.querySelector(".project-carousel")).toBeNull();
    expect(screen.getByText("Scroll to explore")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous image" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next image" })).toBeInTheDocument();

    Object.defineProperty(section, "offsetHeight", { configurable: true, value: count * 1000 });
    vi.spyOn(section, "getBoundingClientRect").mockReturnValue({ top: -count * 1000 } as DOMRect);
    fireEvent.scroll(window);
    expect(screen.getByText(`${count} / ${count}`)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next image" })).toBeDisabled();
  });

  it("uses a non-scroll-driven, looping carousel for five photos", () => {
    const source = getProject("kishore-jain-duplex");
    if (!source?.gallery) throw new Error("gallery missing");
    const { container } = render(<ProjectMorphGallery project={{ ...source, gallery: source.gallery.slice(0, 5) }} />);
    expect(container.querySelector(".project-gallery-dots")).toBeNull();
    const scrollSpy = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    fireEvent.click(screen.getByRole("button", { name: "Next image" }));
    expect(screen.getByText("2 / 5")).toBeInTheDocument();
    fireEvent.scroll(window);
    expect(screen.getByText("2 / 5")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Previous image" }));
    expect(screen.getByText("1 / 5")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Previous image" }));
    expect(screen.getByText("5 / 5")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next image" }));
    expect(screen.getByText("1 / 5")).toBeInTheDocument();
    const section = container.querySelector(".project-morph");
    if (!section) throw new Error("gallery section missing");
    fireEvent.keyDown(section, { key: "ArrowRight" });
    expect(screen.getByText("2 / 5")).toBeInTheDocument();
    fireEvent.touchStart(section, { touches: [{ clientX: 300, clientY: 200 }] });
    fireEvent.touchEnd(section, { changedTouches: [{ clientX: 100, clientY: 210 }] });
    expect(screen.getByText("3 / 5")).toBeInTheDocument();
    expect(scrollSpy).not.toHaveBeenCalled();
    scrollSpy.mockRestore();
  });

  it.each([
    ["architecture", "gangadhar-estate"],
    ["interior", "kishore-jain-duplex"],
    ["landscape", "naksthravnam"],
  ])("holds large first-slide title for 2s then zooms out to left bottom on %s project pages", (_category, slug) => {
    const project = getProject(slug);
    if (!project) throw new Error(`${slug} project missing`);

    const fromToSpy = gsap.fromTo as unknown as ReturnType<typeof vi.fn>;
    fromToSpy.mockClear();

    render(<ProjectMorphGallery project={project} />);

    expect(fromToSpy).toHaveBeenCalledWith(
      expect.any(HTMLElement),
      expect.objectContaining({ scale: 1, y: "-18vh", transformOrigin: "left bottom" }),
      expect.objectContaining({ scale: 0.68, y: 0, delay: 2, transformOrigin: "left bottom" }),
    );
  });
});

describe("About Where It All Began copy", () => {
  it("uses Studio for Eclectic Architecture Pvt Ltd in paragraph 1 and At SEAIPL in paragraph 2", () => {
    render(<HistoryText />);
    expect(
      screen.getByText(/^Studio for Eclectic Architecture Pvt Ltd is a dynamic firm/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/^At SEAIPL, we blend creativity with practicality/i),
    ).toBeInTheDocument();
  });
});
