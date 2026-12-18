import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SeaContact from "@/components/SeaContact";
import SeaCareers from "@/components/SeaCareers";
import {
  DEFAULT_EMAILJS_CONFIG,
  EMAILJS_ENDPOINT,
  EMAILJS_SEND_FORM_ENDPOINT,
  NOTIFICATION_EMAIL,
  deliverCareerApplication,
  deliverContactEnquiry,
  getFormDeliveryConfig,
  hasConfiguredFormBackend,
} from "@/lib/form-delivery";

const storageMock = {
  upload: vi.fn(),
  createSignedUrl: vi.fn(),
  getPublicUrl: vi.fn(),
};

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    storage: {
      from: () => storageMock,
    },
  },
}));

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to, ...props }: { children: ReactNode; to?: string }) => (
    <a href={to ?? "#"} {...props}>{children}</a>
  ),
  useLocation: (opts?: { select?: (loc: { pathname: string }) => unknown }) => {
    const loc = { pathname: "/contact" };
    return opts?.select ? opts.select(loc) : loc.pathname;
  },
}));

vi.mock("gsap", () => ({
  gsap: {
    registerPlugin: vi.fn(),
    matchMedia: () => ({ add: vi.fn(), revert: vi.fn() }),
    from: vi.fn(),
    fromTo: vi.fn(),
  },
}));
vi.mock("gsap/ScrollTrigger", () => ({ ScrollTrigger: { refresh: vi.fn() } }));

const sampleEnquiry = {
  name: "Kiran Rao",
  email: "kiran@example.com",
  phone: "+91 98765 43210",
  location: "Hyderabad",
  type: "Residence" as const,
  budget: "₹1–5 crore" as const,
  message: "Looking to design a passive-cooled residence on a corner plot.",
};

const sampleCareerApplication = {
  fullName: "Ananya Sharma",
  email: "ananya@example.com",
  phone: "+91 98765 43210",
  currentLocation: "Hyderabad",
  roleId: "senior-architect-lead",
  experience: "Senior (5–8 Years)",
  portfolioUrl: "",
  resumeFileName: "Ananya_CV.pdf",
  resumeFileSize: 1024,
  roleThought: "Timber louvers and deep verandas.",
  philosophyNote: "Context over ornament.",
};

beforeEach(() => {
  vi.restoreAllMocks();
  storageMock.upload.mockResolvedValue({
    data: { path: "mock-uuid-Ananya_CV.pdf" },
    error: null,
  });
  storageMock.createSignedUrl.mockResolvedValue({
    data: { signedUrl: "https://example.supabase.co/storage/v1/object/sign/resumes/mock-uuid-Ananya_CV.pdf" },
    error: null,
  });
  storageMock.getPublicUrl.mockReturnValue({
    data: { publicUrl: "https://example.supabase.co/storage/v1/object/public/resumes/mock-uuid-Ananya_CV.pdf" },
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Form delivery via EmailJS & optional Formspree", () => {
  it("configures EmailJS defaults for Contact and Careers forms", () => {
    expect(NOTIFICATION_EMAIL).toBe("manideep723@gmail.com");
    expect(DEFAULT_EMAILJS_CONFIG.publicKey).toBe("RXvUMepIGk2SG_sfO");
    expect(DEFAULT_EMAILJS_CONFIG.contact).toEqual({
      serviceId: "service_oj4x04g",
      templateId: "template_qa3g339",
    });
    expect(DEFAULT_EMAILJS_CONFIG.careers).toEqual({
      serviceId: "service_rku4un1",
      templateId: "template_avn8em9",
    });

    const contactCfg = getFormDeliveryConfig("contact");
    const careersCfg = getFormDeliveryConfig("careers");
    expect(contactCfg.emailjs).toEqual({
      publicKey: "RXvUMepIGk2SG_sfO",
      serviceId: "service_oj4x04g",
      templateId: "template_qa3g339",
    });
    expect(careersCfg.emailjs).toEqual({
      publicKey: "RXvUMepIGk2SG_sfO",
      serviceId: "service_rku4un1",
      templateId: "template_avn8em9",
    });
  });

  it("rejects non-Formspree endpoints and returns false when override clears providers", () => {
    const cfg = getFormDeliveryConfig("contact", {
      formspreeEndpoint: "https://evil.example.com/hook",
    });
    expect(cfg.formspreeEndpoint).toBeUndefined();
    expect(hasConfiguredFormBackend("contact", {})).toBe(false);
    expect(
      hasConfiguredFormBackend("contact", { formspreeEndpoint: "http://formspree.io/f/abc" }),
    ).toBe(false);
    expect(
      hasConfiguredFormBackend("contact", { formspreeEndpoint: "https://formspree.io/f/mxyz1234" }),
    ).toBe(true);
  });

  it("returns delivered: false when override provides neither EmailJS nor Formspree", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const result = await deliverContactEnquiry(sampleEnquiry, {});
    expect(result).toEqual({ delivered: false, provider: null });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("delivers contact enquiries via EmailJS using Contact service & template", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => "OK",
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await deliverContactEnquiry(sampleEnquiry);

    expect(result).toEqual({ delivered: true, provider: "emailjs" });
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe(EMAILJS_ENDPOINT);
    expect(init.method).toBe("POST");
    const parsedBody = JSON.parse(init.body as string);
    expect(parsedBody).toMatchObject({
      service_id: "service_oj4x04g",
      template_id: "template_qa3g339",
      user_id: "RXvUMepIGk2SG_sfO",
      template_params: {
        to_email: "manideep723@gmail.com",
        from_name: "Kiran Rao",
        from_email: "kiran@example.com",
        project_type: "Residence",
      },
    });
  });

  it("sends career resume attachment via EmailJS send-form and includes signed download URL", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => "OK",
    });
    vi.stubGlobal("fetch", fetchMock);
    const resumeFile = new File(["pdf-bytes"], "Ananya_CV.pdf", { type: "application/pdf" });

    const result = await deliverCareerApplication(sampleCareerApplication, resumeFile);

    expect(result).toEqual({ delivered: true, provider: "emailjs" });
    expect(storageMock.upload).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe(EMAILJS_SEND_FORM_ENDPOINT);
    expect(init.body).toBeInstanceOf(FormData);
    const sentForm = init.body as FormData;
    expect(sentForm.get("service_id")).toBe("service_rku4un1");
    expect(sentForm.get("template_id")).toBe("template_avn8em9");
    expect(sentForm.get("user_id")).toBe("RXvUMepIGk2SG_sfO");
    expect(sentForm.get("my_file")).toBeInstanceOf(File);
    expect(sentForm.get("resume_download_url")).toBe(
      "https://example.supabase.co/storage/v1/object/sign/resumes/mock-uuid-Ananya_CV.pdf",
    );
  });

  it("falls back to EmailJS JSON with resume_download_url if send-form attachment is rejected by plan", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 403,
        text: async () => "Attachments require paid plan",
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () => "OK",
      });
    vi.stubGlobal("fetch", fetchMock);
    const resumeFile = new File(["pdf-bytes"], "Ananya_CV.pdf", { type: "application/pdf" });

    const result = await deliverCareerApplication(sampleCareerApplication, resumeFile);

    expect(result).toEqual({ delivered: true, provider: "emailjs" });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0]![0]).toBe(EMAILJS_SEND_FORM_ENDPOINT);
    expect(fetchMock.mock.calls[1]![0]).toBe(EMAILJS_ENDPOINT);
    const jsonBody = JSON.parse(fetchMock.mock.calls[1]![1].body as string);
    expect(jsonBody.template_params.resume_download_url).toBe(
      "https://example.supabase.co/storage/v1/object/sign/resumes/mock-uuid-Ananya_CV.pdf",
    );
  });

  it("requests forced file download filename on Supabase signed and public URLs", async () => {
    storageMock.createSignedUrl.mockResolvedValueOnce({
      data: null,
      error: { message: "RLS denied" },
    });
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => "OK",
    });
    vi.stubGlobal("fetch", fetchMock);
    const resumeFile = new File(["%PDF-1.4"], "Ananya_CV.pdf", { type: "application/pdf" });

    const result = await deliverCareerApplication(sampleCareerApplication, resumeFile);

    expect(result).toEqual({ delivered: true, provider: "emailjs" });
    expect(storageMock.createSignedUrl).toHaveBeenCalledWith(
      "mock-uuid-Ananya_CV.pdf",
      604800,
      { download: "Ananya_CV.pdf" },
    );
    expect(storageMock.getPublicUrl).toHaveBeenCalledWith(
      "mock-uuid-Ananya_CV.pdf",
      { download: "Ananya_CV.pdf" },
    );
  });

  it("delivers contact enquiries via Formspree when configured", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    vi.stubGlobal("fetch", fetchMock);

    const result = await deliverContactEnquiry(sampleEnquiry, {
      formspreeEndpoint: "https://formspree.io/f/contact123",
    });

    expect(result).toEqual({ delivered: true, provider: "formspree" });
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe("https://formspree.io/f/contact123");
    expect(init.method).toBe("POST");
  });

  it("displays 'Message received by admin' after valid Contact form EmailJS submission", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => "OK",
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<SeaContact />);

    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: "Kiran Rao" } });
    fireEvent.change(screen.getByLabelText(/Email Address/i), { target: { value: "kiran@example.com" } });
    fireEvent.change(screen.getByLabelText(/Phone Number/i), { target: { value: "+91 98765 43210" } });
    fireEvent.change(screen.getByLabelText(/Project Location/i), { target: { value: "Hyderabad" } });
    fireEvent.change(screen.getByLabelText(/Project Type/i), { target: { value: "Residence" } });
    fireEvent.change(screen.getByLabelText(/Message \/ Project Details/i), {
      target: { value: "Planning a contemporary passive-cooled villa in Hyderabad." },
    });

    fireEvent.click(screen.getByRole("button", { name: /Submit Enquiry/i }));

    expect(await screen.findByText(/Message received by admin/i)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      EMAILJS_ENDPOINT,
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("shows error & fallback email draft instead of false confirmation when EmailJS fails", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 422,
      text: async () => "Template error",
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<SeaContact />);

    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: "Kiran Rao" } });
    fireEvent.change(screen.getByLabelText(/Email Address/i), { target: { value: "kiran@example.com" } });
    fireEvent.change(screen.getByLabelText(/Phone Number/i), { target: { value: "+91 98765 43210" } });
    fireEvent.change(screen.getByLabelText(/Project Location/i), { target: { value: "Hyderabad" } });
    fireEvent.change(screen.getByLabelText(/Project Type/i), { target: { value: "Residence" } });
    fireEvent.change(screen.getByLabelText(/Message \/ Project Details/i), {
      target: { value: "Planning a contemporary passive-cooled villa in Hyderabad." },
    });

    fireEvent.click(screen.getByRole("button", { name: /Submit Enquiry/i }));

    expect(await screen.findByText(/Template error/i)).toBeInTheDocument();
    expect(screen.queryByText(/Message received by admin/i)).toBeNull();
    expect(screen.getByRole("link", { name: /Open email draft/i })).toBeInTheDocument();
  });

  it("submits Careers form without Portfolio URL via EmailJS send-form and displays 'Message sent successfully'", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => "OK",
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<SeaCareers />);

    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: "Ananya Sharma" } });
    fireEvent.change(screen.getByLabelText(/Email Address/i), { target: { value: "ananya@example.com" } });
    fireEvent.change(screen.getByLabelText(/Phone Number/i), { target: { value: "+91 98765 43210" } });
    fireEvent.change(screen.getByLabelText(/Current Location \/ City/i), { target: { value: "Hyderabad" } });

    fireEvent.click(screen.getByRole("button", { name: /Next: Position & Experience/i }));

    const resumeInput = screen.getByLabelText(/Resume \(PDF or Word, Max 5 MB\)/i);
    const validPdf = new File(["%PDF-1.4"], "Ananya_Sharma_CV.pdf", { type: "application/pdf" });
    fireEvent.change(resumeInput, { target: { files: [validPdf] } });

    fireEvent.click(screen.getByRole("button", { name: /Submit Application/i }));

    expect(await screen.findByText(/Message sent successfully/i)).toBeInTheDocument();
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        EMAILJS_SEND_FORM_ENDPOINT,
        expect.objectContaining({ method: "POST" }),
      );
    });
  });
});
