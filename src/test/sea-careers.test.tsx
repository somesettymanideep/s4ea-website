import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import SeaCareers from "@/components/SeaCareers";
import {
  CAREER_ROLES,
  MAX_RESUME_FILE_SIZE_BYTES,
  careerApplicationSchema,
  createCareerEmailDraft,
  getRoleById,
  validateResumeFile,
} from "@/lib/careers";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to, ...props }: { children: React.ReactNode; to?: string }) => (
    <a href={to ?? "#"} {...props}>{children}</a>
  ),
  useLocation: (opts?: { select?: (loc: { pathname: string }) => unknown }) => {
    const loc = { pathname: "/careers" };
    return opts?.select ? opts.select(loc) : loc.pathname;
  },
}));

afterEach(cleanup);

describe("SeaCareers Page", () => {
  it("renders the hero starting banner with large text 'Design your Next chapter' without overlay or clutter", () => {
    const { container } = render(<SeaCareers />);

    const heroTitle = screen.getByRole("heading", { level: 1, name: /Design your Next chapter/i });
    expect(heroTitle).toBeInTheDocument();
    expect(screen.getByAltText(/Architects collaborating in the sunlit concrete courtyard/i)).toBeInTheDocument();

    // Verify overlay scrim, lead paragraph, counter stats, and hero action buttons are removed
    expect(container.querySelector(".careers-hero-scrim")).toBeNull();
    expect(container.querySelector(".careers-hero-lead")).toBeNull();
    expect(container.querySelector(".careers-hero-stats")).toBeNull();
    expect(container.querySelector(".careers-hero-actions")).toBeNull();
  });

  it("renders all 7 open positions with View Details buttons and matching role dropdown options", () => {
    render(<SeaCareers />);

    expect(screen.getByRole("heading", { level: 2, name: /Find Your place at SEAIPL/i })).toBeInTheDocument();

    expect(CAREER_ROLES.map((role) => role.title)).toEqual([
      "Senior Architect / Project Lead",
      "Junior Architect",
      "3D Visualizer",
      "Interior Designer",
      "BIM Manager",
      "BIM Architect",
      "BIM Modeller",
    ]);

    for (const role of CAREER_ROLES) {
      expect(screen.getByRole("heading", { level: 3, name: role.title })).toBeInTheDocument();
    }

    const viewDetailsButtons = screen.getAllByRole("button", { name: /View detailed info about/i });
    expect(viewDetailsButtons).toHaveLength(7);

    const roleSelect = screen.getByLabelText(/Applying for Role/i) as HTMLSelectElement;
    expect(roleSelect.options).toHaveLength(7);
    expect(Array.from(roleSelect.options).map((o) => o.text)).toEqual(
      CAREER_ROLES.map((role) => role.title),
    );
  });

  it("filters roles when department buttons are clicked", () => {
    render(<SeaCareers />);

    // Click on 'BIM' filter button
    const bimFilter = screen.getByRole("button", { name: "BIM" });
    fireEvent.click(bimFilter);

    // Only BIM roles should be visible in the list
    expect(screen.getByRole("heading", { level: 3, name: "BIM Manager" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "BIM Architect" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "BIM Modeller" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 3, name: "Senior Architect / Project Lead" })).toBeNull();

    // Click 'All' to restore
    const allFilter = screen.getByRole("button", { name: "All" });
    fireEvent.click(allFilter);
    expect(screen.getByRole("heading", { level: 3, name: "Senior Architect / Project Lead" })).toBeInTheDocument();
  });

  it("opens modal with detailed position info when 'View Details' is clicked, and closes on Escape", () => {
    render(<SeaCareers />);

    const seniorArchitectBtn = screen.getByRole("button", {
      name: /View detailed info about Senior Architect \/ Project Lead/i,
    });
    fireEvent.click(seniorArchitectBtn);

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByRole("heading", { level: 3, name: /Senior Architect \/ Project Lead/i })).toBeInTheDocument();
    expect(within(dialog).getByText(/Role Overview/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/Key Responsibilities/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/Required Qualifications & Skills/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/What SEA Offers/i)).toBeInTheDocument();

    // Close via Escape key
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("selects the role in the form when 'Apply for this Position' is clicked in the modal", () => {
    render(<SeaCareers />);

    // Open Interior Designer modal
    const interiorBtn = screen.getByRole("button", {
      name: /View detailed info about Interior Designer/i,
    });
    fireEvent.click(interiorBtn);

    const dialog = screen.getByRole("dialog");
    const applyBtn = within(dialog).getByRole("button", { name: /Apply for this Position/i });
    fireEvent.click(applyBtn);

    // Modal closes
    expect(screen.queryByRole("dialog")).toBeNull();

    // Role select input in the form is updated
    const select = screen.getByLabelText(/Applying for Role/i) as HTMLSelectElement;
    expect(select.value).toBe("interior-designer");
  });

  it("renders 'Show us How You think' section as a two-step application form without 'Design Inquiry'", () => {
    const { container } = render(<SeaCareers />);

    const formHeading = screen.getByRole("heading", { level: 2, name: /Show us How You think/i });
    expect(formHeading).toBeInTheDocument();

    expect(screen.queryByRole("tab", { name: /Design Inquiry/i })).toBeNull();
    expect(container.querySelector("#careers-step-3")).toBeNull();
    expect(screen.queryByLabelText(/Your Thought Process/i)).toBeNull();
    expect(screen.queryByLabelText(/What philosophy or spatial ambition/i)).toBeNull();
    expect(
      screen.getByText("Once you submit your application, our team will get back to you within 24–36 hours."),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Opens your mail client/i)).toBeNull();
  });

  it("validates form fields and generates email draft upon valid submission", () => {
    render(<SeaCareers />);

    // Click submit empty to trigger errors
    const submitBtn = screen.getByRole("button", { name: /Submit Application/i });
    fireEvent.click(submitBtn);

    expect(screen.getByText("Enter your full name.")).toBeInTheDocument();
    expect(screen.getByText("Enter a valid email address.")).toBeInTheDocument();

    // Test helper functions for valid application without optional portfolioUrl
    const validWithoutPortfolio = {
      fullName: "Ar. Priya Nair",
      email: "priya@example.com",
      phone: "+91 98765 43210",
      currentLocation: "Hyderabad",
      roleId: "senior-architect-lead",
      experience: "Senior (5–8 Years)",
      portfolioUrl: "",
      resumeFileName: "priya-nair-resume.pdf",
      resumeFileSize: 1024 * 512,
    };
    expect(careerApplicationSchema.safeParse(validWithoutPortfolio).success).toBe(true);
    expect(createCareerEmailDraft(validWithoutPortfolio)).toContain("Portfolio%20Link%3A%20Not%20provided");

    // Test helper functions for valid application
    const validData = {
      fullName: "Ar. Priya Nair",
      email: "priya@example.com",
      phone: "+91 98765 43210",
      currentLocation: "Hyderabad",
      roleId: "senior-architect-lead",
      experience: "Senior (5–8 Years)",
      portfolioUrl: "https://drive.google.com/priya-portfolio",
      resumeFileName: "priya-nair-resume.pdf",
      resumeFileSize: 1024 * 512,
    };

    const parseResult = careerApplicationSchema.safeParse(validData);
    expect(parseResult.success).toBe(true);

    if (parseResult.success) {
      const draft = createCareerEmailDraft(parseResult.data);
      expect(draft).toContain("mailto:operations@s4eaindia.com");
      expect(draft).toContain(encodeURIComponent("Ar. Priya Nair"));
      expect(draft).toContain(encodeURIComponent("Senior Architect / Project Lead"));
      expect(draft).toContain(encodeURIComponent("priya-nair-resume.pdf"));
    }
  });

  it("enforces PDF/Word format and 5 MB max file size on the resume upload field", () => {
    render(<SeaCareers />);

    const resumeInput = screen.getByLabelText(/Resume \(PDF or Word, Max 5 MB\)/i) as HTMLInputElement;
    expect(resumeInput).toHaveAttribute("type", "file");
    expect(resumeInput.accept).toContain(".pdf");
    expect(resumeInput.accept).toContain(".doc");
    expect(resumeInput.accept).toContain(".docx");

    // Reject unsupported file format
    const imageFile = new File(["dummy"], "resume.png", { type: "image/png" });
    fireEvent.change(resumeInput, { target: { files: [imageFile] } });
    expect(screen.getByText("Only PDF or Word (.pdf, .doc, .docx) files are allowed.")).toBeInTheDocument();

    // Reject oversized file (> 5 MB)
    const oversizedPdf = new File([new Uint8Array(16)], "large-cv.pdf", { type: "application/pdf" });
    Object.defineProperty(oversizedPdf, "size", { value: MAX_RESUME_FILE_SIZE_BYTES + 1 });
    fireEvent.change(resumeInput, { target: { files: [oversizedPdf] } });
    expect(screen.getByText("Resume file must be 5 MB or smaller.")).toBeInTheDocument();

    // Accept valid Word (.docx) file within 5 MB
    const validDocx = new File(["cv content"], "ananya-sharma-cv.docx", {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });
    fireEvent.change(resumeInput, { target: { files: [validDocx] } });
    expect(screen.getByText("ananya-sharma-cv.docx")).toBeInTheDocument();
    expect(screen.queryByText("Resume file must be 5 MB or smaller.")).toBeNull();

    // Direct helper check for exact 5 MB boundary
    expect(
      validateResumeFile({ name: "boundary.doc", size: MAX_RESUME_FILE_SIZE_BYTES, type: "application/msword" }),
    ).toBeNull();
  });

  it("removes the content subtitle paragraph under 'Show us How You think'", () => {
    const { container } = render(<SeaCareers />);

    const formHeading = screen.getByRole("heading", { level: 2, name: /Show us How You think/i });
    expect(formHeading).toBeInTheDocument();

    const thinkingHeader = container.querySelector(".careers-thinking-section .careers-section-header");
    expect(thinkingHeader).toBeInTheDocument();

    // Verify the subtitle paragraph is not rendered under Show us How You think
    const subtitle = thinkingHeader?.querySelector(".careers-section-subtitle");
    expect(subtitle).toBeNull();
    expect(screen.queryByText(/At SEA, we care deeply about your thought process/i)).toBeNull();
  });

  it("displays the application form as a two-step form with step navigation and stepper controls", () => {
    const { container } = render(<SeaCareers />);

    // Stepper with 2 steps
    const stepper = container.querySelector(".careers-stepper");
    expect(stepper).toBeInTheDocument();

    const stepTabs = screen.getAllByRole("tab");
    expect(stepTabs).toHaveLength(2);

    expect(screen.getByText("Personal Details")).toBeInTheDocument();
    expect(screen.getByText("Position & Experience")).toBeInTheDocument();
    expect(screen.queryByText("Design Inquiry")).toBeNull();

    // Step 1 active initially
    const step1 = container.querySelector("#careers-step-1");
    const step2 = container.querySelector("#careers-step-2");

    expect(step1?.classList.contains("is-active")).toBe(true);

    // Advance to Step 2 using Stepper tab
    const step2Tab = container.querySelector("#careers-step-tab-2");
    expect(step2Tab).toBeInTheDocument();
    fireEvent.click(step2Tab!);

    expect(step2?.classList.contains("is-active")).toBe(true);

    // Navigate back to Step 1 using previous button
    const backBtn = screen.getByRole("button", { name: /Back: Personal Details/i });
    fireEvent.click(backBtn);
    expect(step1?.classList.contains("is-active")).toBe(true);
  });

  it("correctly looks up roles by id", () => {
    const role = getRoleById("senior-architect-lead");
    expect(role).toBeDefined();
    expect(role?.title).toBe("Senior Architect / Project Lead");

    const nonExistent = getRoleById("astronomer");
    expect(nonExistent).toBeUndefined();
  });

  it("renders the unique Careers footer heading", () => {
    const { container } = render(<SeaCareers />);
    expect(container.querySelector(".sea-footer-top h2")?.textContent).toBe(
      "Curious about what wecould create together?",
    );
  });
});
