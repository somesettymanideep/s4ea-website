import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AdminLoginPage from "@/components/admin/AdminLoginPage";
import AdminSignUpPage from "@/components/admin/AdminSignUpPage";
import AdminDashboardPage from "@/components/admin/AdminDashboardPage";
import {
  SUPER_ADMIN_EMAIL,
  isSuperAdminEmail,
  sanitizeExternalHttpUrl,
  submitCareerApplication,
  submitContactEnquiry,
} from "@/lib/admin";

const navigateMock = vi.fn();

const authMock = {
  getUser: vi.fn(),
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  resend: vi.fn(),
  signOut: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  updateUser: vi.fn(),
  onAuthStateChange: vi.fn((_cb?: unknown) => ({
    data: { subscription: { unsubscribe: vi.fn() } },
  })),
};

const storageBucketMock = {
  upload: vi.fn(),
  createSignedUrl: vi.fn(),
};

const fromMock = vi.fn();

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => navigateMock,
  Link: ({ children, to, ...props }: { children: ReactNode; to?: string }) => (
    <a href={to ?? "#"} {...props}>{children}</a>
  ),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: {
      getUser: () => authMock.getUser(),
      signInWithPassword: (creds: unknown) => authMock.signInWithPassword(creds),
      signUp: (creds: unknown) => authMock.signUp(creds),
      resend: (opts: unknown) => authMock.resend(opts),
      signOut: () => authMock.signOut(),
      resetPasswordForEmail: (email: string, opts?: unknown) =>
        authMock.resetPasswordForEmail(email, opts),
      updateUser: (attrs: unknown) => authMock.updateUser(attrs),
      onAuthStateChange: (cb: unknown) => authMock.onAuthStateChange(cb),
    },
    storage: {
      from: () => storageBucketMock,
    },
    from: (table: string) => fromMock(table),
  },
}));

const SAMPLE_CONTACTS = [
  {
    id: "contact-1",
    name: "Aarav Mehta",
    email: "aarav@example.com",
    phone: "+91 98765 43210",
    location: "Hyderabad",
    project_type: "Residence",
    budget: "₹1–5 crore",
    message: "Planning a contemporary courtyard residence in Jubilee Hills.",
    status: "new",
    notes: null,
    created_at: "2026-12-09T10:30:00.000Z",
  },
  {
    id: "contact-2",
    name: "Divya Nair",
    email: "divya@example.com",
    phone: "+91 91234 56789",
    location: "Vijayawada",
    project_type: "Commercial",
    budget: "₹50 lakh–₹1 crore",
    message: "Retail flagship interior design enquiry.",
    status: "contacted",
    notes: "Sent studio credentials deck.",
    created_at: "2026-12-08T14:00:00.000Z",
  },
];

const SAMPLE_CAREERS = [
  {
    id: "career-1",
    full_name: "Rohan Sharma",
    email: "rohan@example.com",
    phone: "+91 90000 11111",
    current_location: "Bengaluru",
    role_id: "senior-architect-lead",
    role_title: "Senior Architect / Project Lead",
    experience: "Senior (5–8 Years)",
    portfolio_url: "https://rohan.design/work",
    resume_file_name: "Rohan_Sharma_CV.pdf",
    resume_file_size: 245760,
    resume_path: "uuid-Rohan_Sharma_CV.pdf",
    role_thought: "Adaptive passive cooling across Deccan residences.",
    philosophy_note: "Architecture rooted in climate and craft.",
    status: "new",
    notes: null,
    created_at: "2026-12-09T09:15:00.000Z",
  },
];

function setupSupabaseTables(options?: {
  contacts?: typeof SAMPLE_CONTACTS;
  careers?: typeof SAMPLE_CAREERS;
  userRole?: string | null;
}) {
  const contacts = options?.contacts ?? SAMPLE_CONTACTS;
  const careers = options?.careers ?? SAMPLE_CAREERS;
  const userRole = options?.userRole === undefined ? "super_admin" : options.userRole;

  const insertSpy = vi.fn().mockResolvedValue({ error: null });
  const updateEqSelectMaybeSingle = vi.fn().mockResolvedValue({ data: { id: "updated" }, error: null });
  const updateMock = vi.fn(() => ({
    eq: () => ({
      select: () => ({
        maybeSingle: updateEqSelectMaybeSingle,
      }),
    }),
  }));
  const deleteEqSelectMaybeSingle = vi.fn().mockResolvedValue({ data: { id: "deleted" }, error: null });
  const deleteMock = vi.fn(() => ({
    eq: () => ({
      select: () => ({
        maybeSingle: deleteEqSelectMaybeSingle,
      }),
    }),
  }));

  fromMock.mockImplementation((table: string) => {
    if (table === "user_roles") {
      return {
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({
              data: userRole ? { role: userRole } : null,
              error: null,
            }),
          }),
        }),
      };
    }

    if (table === "contact_enquiries") {
      return {
        select: () => ({
          order: async () => ({ data: contacts, error: null }),
        }),
        insert: insertSpy,
        update: updateMock,
        delete: deleteMock,
      };
    }

    if (table === "career_applications") {
      return {
        select: () => ({
          order: async () => ({ data: careers, error: null }),
        }),
        insert: insertSpy,
        update: updateMock,
        delete: deleteMock,
      };
    }

    return {
      select: () => ({ order: async () => ({ data: [], error: null }) }),
      insert: insertSpy,
      update: updateMock,
      delete: deleteMock,
    };
  });

  return { insertSpy, updateMock, deleteMock };
}

beforeEach(() => {
  vi.clearAllMocks();
  navigateMock.mockResolvedValue(undefined);
  authMock.signOut.mockResolvedValue({ error: null });
  authMock.resetPasswordForEmail.mockResolvedValue({ error: null });
  authMock.resend.mockResolvedValue({ error: null });
  storageBucketMock.upload.mockResolvedValue({ data: { path: "mock-resume.pdf" }, error: null });
  storageBucketMock.createSignedUrl.mockResolvedValue({
    data: { signedUrl: "https://example.supabase.co/storage/v1/object/sign/resumes/mock.pdf" },
    error: null,
  });
});

afterEach(() => {
  cleanup();
});

describe("Admin utilities", () => {
  it("identifies adsteamvja@gmail.com case-insensitively as Super Admin", () => {
    expect(isSuperAdminEmail(SUPER_ADMIN_EMAIL)).toBe(true);
    expect(isSuperAdminEmail("  ADSTEAMVJA@GMAIL.COM ")).toBe(true);
    expect(isSuperAdminEmail("visitor@example.com")).toBe(false);
    expect(isSuperAdminEmail(null)).toBe(false);
  });

  it("sanitizes external URLs and rejects unsafe schemes", () => {
    expect(sanitizeExternalHttpUrl("https://studio.example.com/work")).toBe(
      "https://studio.example.com/work",
    );
    expect(sanitizeExternalHttpUrl("behance.net/sea-portfolio")).toBe(
      "https://behance.net/sea-portfolio",
    );
    expect(sanitizeExternalHttpUrl("javascript:alert(1)")).toBeNull();
    expect(sanitizeExternalHttpUrl("")).toBeNull();
  });
});

describe("AdminLoginPage (/admin/login)", () => {
  it("signs in Super Admin adsteamvja@gmail.com and navigates to /admin", async () => {
    authMock.getUser
      .mockResolvedValueOnce({ data: { user: null }, error: null })
      .mockResolvedValueOnce({
        data: { user: { id: "super-1", email: SUPER_ADMIN_EMAIL } },
        error: null,
      });
    authMock.signInWithPassword.mockResolvedValue({
      data: { user: { id: "super-1", email: SUPER_ADMIN_EMAIL } },
      error: null,
    });
    setupSupabaseTables({ userRole: "super_admin" });

    render(<AdminLoginPage />);

    fireEvent.change(await screen.findByLabelText(/Email Address/i), {
      target: { value: SUPER_ADMIN_EMAIL },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: "StrongStudioPass123!" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Sign In to Dashboard/i }));

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith({ to: "/admin", replace: true });
    });
  });

  it("redirects email-verified normal users directly to /admin", async () => {
    authMock.getUser
      .mockResolvedValueOnce({ data: { user: null }, error: null })
      .mockResolvedValueOnce({
        data: {
          user: {
            id: "user-9",
            email: "member@example.com",
            email_confirmed_at: "2026-12-10T10:30:00.000Z",
          },
        },
        error: null,
      });
    authMock.signInWithPassword.mockResolvedValue({
      data: {
        user: {
          id: "user-9",
          email: "member@example.com",
          email_confirmed_at: "2026-12-10T10:30:00.000Z",
        },
      },
      error: null,
    });
    setupSupabaseTables({ userRole: null });

    render(<AdminLoginPage />);

    fireEvent.change(await screen.findByLabelText(/Email Address/i), {
      target: { value: "member@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: "SomePassword123!" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Sign In to Dashboard/i }));

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith({ to: "/admin", replace: true });
    });
  });

  it("blocks login when account email is unverified", async () => {
    authMock.getUser.mockResolvedValueOnce({ data: { user: null }, error: null });
    authMock.signInWithPassword.mockResolvedValue({
      data: {
        user: {
          id: "super-1",
          email: SUPER_ADMIN_EMAIL,
          email_confirmed_at: null,
        },
      },
      error: null,
    });
    setupSupabaseTables({ userRole: "super_admin" });

    render(<AdminLoginPage />);

    fireEvent.change(await screen.findByLabelText(/Email Address/i), {
      target: { value: SUPER_ADMIN_EMAIL },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: "Ads@2026" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Sign In to Dashboard/i }));

    expect(
      await screen.findByText(/Please verify your email address before signing in\./i),
    ).toBeInTheDocument();
    expect(authMock.signOut).toHaveBeenCalled();
    expect(screen.getByRole("button", { name: /Resend verification email/i })).toBeInTheDocument();
  });

  it("links to /admin/signup from login page", async () => {
    authMock.getUser.mockResolvedValue({ data: { user: null }, error: null });
    render(<AdminLoginPage />);
    const signUpLink = await screen.findByRole("link", { name: /Sign Up/i });
    expect(signUpLink).toHaveAttribute("href", "/admin/signup");
  });
});

describe("AdminSignUpPage (/admin/signup)", () => {
  it("registers user, sends verification email, and resends verification email", async () => {
    authMock.getUser.mockResolvedValue({ data: { user: null }, error: null });
    authMock.signUp.mockResolvedValue({
      data: {
        user: {
          id: "super-new",
          email: SUPER_ADMIN_EMAIL,
          identities: [{ id: "id-1" }],
          email_confirmed_at: null,
        },
        session: null,
      },
      error: null,
    });

    render(<AdminSignUpPage />);

    fireEvent.change(await screen.findByLabelText(/Email Address/i), {
      target: { value: SUPER_ADMIN_EMAIL },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: "Ads@2026" },
    });
    fireEvent.change(screen.getByLabelText(/Confirm Password/i), {
      target: { value: "Ads@2026" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Sign Up & Verify Email/i }));

    expect(
      await screen.findByText(
        new RegExp(`Verification link sent to ${SUPER_ADMIN_EMAIL}`, "i"),
      ),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Resend verification email/i }));
    await waitFor(() => {
      expect(authMock.resend).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "signup",
          email: SUPER_ADMIN_EMAIL,
        }),
      );
    });
  });

  it("redirects confirmed sign-up users straight to /admin", async () => {
    authMock.getUser
      .mockResolvedValueOnce({ data: { user: null }, error: null })
      .mockResolvedValueOnce({
        data: {
          user: {
            id: "user-12",
            email: "newuser@example.com",
            email_confirmed_at: "2026-12-10T10:45:00.000Z",
          },
        },
        error: null,
      });
    authMock.signUp.mockResolvedValue({
      data: {
        user: {
          id: "user-12",
          email: "newuser@example.com",
          identities: [{ id: "id-12" }],
          email_confirmed_at: "2026-12-10T10:45:00.000Z",
        },
        session: { access_token: "verified-token" },
      },
      error: null,
    });
    setupSupabaseTables({ userRole: null });

    render(<AdminSignUpPage />);

    fireEvent.change(await screen.findByLabelText(/Email Address/i), {
      target: { value: "newuser@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: "NormalUser123!" },
    });
    fireEvent.change(screen.getByLabelText(/Confirm Password/i), {
      target: { value: "NormalUser123!" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Sign Up & Verify Email/i }));

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith({ to: "/admin", replace: true });
    });
  });
});

describe("AdminDashboardPage (/admin)", () => {
  it("redirects unauthenticated visitors to /admin/login", async () => {
    authMock.getUser.mockResolvedValue({ data: { user: null }, error: null });
    setupSupabaseTables();

    render(<AdminDashboardPage />);

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith({ to: "/admin/login", replace: true });
    });
  });

  it("renders Contact & Career submissions, updates status/notes, downloads resume, and deletes", async () => {
    authMock.getUser.mockResolvedValue({
      data: { user: { id: "super-1", email: SUPER_ADMIN_EMAIL } },
      error: null,
    });
    const { updateMock, deleteMock } = setupSupabaseTables();
    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);

    render(<AdminDashboardPage />);

    expect(await screen.findByText("Aarav Mehta")).toBeInTheDocument();
    expect(screen.getByText(/Super Admin/i)).toBeInTheDocument();
    expect(screen.getByText("Divya Nair")).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText(/Search enquiries by name, email, location, or type/i);
    fireEvent.change(searchInput, { target: { value: "Aarav" } });
    expect(screen.getByText("Aarav Mehta")).toBeInTheDocument();
    expect(screen.queryByText("Divya Nair")).not.toBeInTheDocument();
    fireEvent.change(searchInput, { target: { value: "" } });

    const viewButtons = screen.getAllByRole("button", { name: /^View$/i });
    fireEvent.click(viewButtons[0]!);
    expect(await screen.findByText(/Planning a contemporary courtyard residence/i)).toBeInTheDocument();

    const notesBox = screen.getByLabelText(/Internal Notes/i);
    fireEvent.change(notesBox, { target: { value: "Scheduled discovery call." } });
    fireEvent.click(screen.getByRole("button", { name: /Save Notes/i }));

    await waitFor(() => {
      expect(updateMock).toHaveBeenCalled();
    });

    fireEvent.click(screen.getByRole("button", { name: /Close enquiry details/i }));

    fireEvent.click(screen.getByRole("tab", { name: /Career Form Results/i }));
    expect(await screen.findByText("Rohan Sharma")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^View$/i }));
    expect(await screen.findByText(/Adaptive passive cooling across Deccan residences/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^Download$/i }));
    await waitFor(() => {
      expect(storageBucketMock.createSignedUrl).toHaveBeenCalledWith("uuid-Rohan_Sharma_CV.pdf", 120);
      expect(openSpy).toHaveBeenCalledWith(
        "https://example.supabase.co/storage/v1/object/sign/resumes/mock.pdf",
        "_blank",
        "noopener,noreferrer",
      );
    });

    fireEvent.click(screen.getByRole("button", { name: /^Delete$/i }));
    await waitFor(() => {
      expect(confirmSpy).toHaveBeenCalled();
      expect(deleteMock).toHaveBeenCalled();
    });

    openSpy.mockRestore();
    confirmSpy.mockRestore();
  });
});

describe("Lovable Cloud form persistence helpers", () => {
  it("submits contact enquiries to contact_enquiries", async () => {
    const { insertSpy } = setupSupabaseTables();

    const result = await submitContactEnquiry({
      name: "Kiran Rao",
      email: "kiran@example.com",
      phone: "+91 98888 77777",
      location: "Hyderabad",
      type: "Residence",
      budget: "₹1–5 crore",
      message: "Looking to commission a villa design in Shamshabad.",
    });

    expect(result).toEqual({ saved: true });
    expect(insertSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Kiran Rao",
        email: "kiran@example.com",
        location: "Hyderabad",
        status: "new",
      }),
    );
  });

  it("uploads resume and inserts career application into career_applications", async () => {
    const { insertSpy } = setupSupabaseTables();
    const resumeFile = new File(["%PDF-1.4"], "Kiran_CV.pdf", { type: "application/pdf" });

    const result = await submitCareerApplication(
      {
        fullName: "Kiran Rao",
        email: "kiran@example.com",
        phone: "+91 98888 77777",
        currentLocation: "Hyderabad",
        roleId: "senior-architect-lead",
        experience: "Senior (5–8 Years)",
        portfolioUrl: "",
        resumeFileName: "Kiran_CV.pdf",
        resumeFileSize: 8,
        roleThought: "Bioclimatic concrete detailing.",
        philosophyNote: "Design with honesty.",
      },
      resumeFile,
    );

    expect(result).toEqual({ saved: true });
    expect(storageBucketMock.upload).toHaveBeenCalledTimes(1);
    expect(insertSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        full_name: "Kiran Rao",
        email: "kiran@example.com",
        resume_file_name: "Kiran_CV.pdf",
        resume_path: "mock-resume.pdf",
        status: "new",
      }),
    );
  });
});
