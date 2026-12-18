import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import type { Enquiry } from "@/lib/contact";
import { getRoleById, type CareerApplication } from "@/lib/careers";

export const SUPER_ADMIN_EMAIL = "adsteamvja@gmail.com";

export const ADMIN_ROLES = ["super_admin", "admin", "manager", "viewer", "user"] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

export const CONTACT_STATUSES = ["new", "in_review", "contacted", "archived"] as const;
export type ContactStatus = (typeof CONTACT_STATUSES)[number];

export const CAREER_STATUSES = ["new", "shortlisted", "interviewing", "rejected", "archived"] as const;
export type CareerStatus = (typeof CAREER_STATUSES)[number];

export const CONTACT_STATUS_LABELS: Record<ContactStatus, string> = {
  new: "New",
  in_review: "In Review",
  contacted: "Contacted",
  archived: "Archived",
};

export const CAREER_STATUS_LABELS: Record<CareerStatus, string> = {
  new: "New",
  shortlisted: "Shortlisted",
  interviewing: "Interviewing",
  rejected: "Rejected",
  archived: "Archived",
};

export const ADMIN_ROLE_LABELS: Record<AdminRole, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  manager: "Manager",
  viewer: "Viewer",
  user: "Verified User",
};

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  project_type: string;
  budget: string;
  message: string;
  status: ContactStatus;
  notes: string | null;
  created_at: string;
  updated_at?: string | null;
}

export interface CareerSubmission {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  current_location: string;
  role_id: string;
  role_title: string;
  experience: string;
  portfolio_url: string;
  resume_file_name: string;
  resume_file_size: number;
  resume_path: string | null;
  role_thought: string | null;
  philosophy_note: string | null;
  status: CareerStatus;
  notes: string | null;
  created_at: string;
  updated_at?: string | null;
}

export interface AdminSessionInfo {
  userId: string;
  email: string;
  role: AdminRole;
  schemaReady: boolean;
}

export interface SignUpAdminResult {
  email: string;
  needsEmailVerification: boolean;
  session: AdminSessionInfo | null;
}

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const adminSignUpSchema = z
  .object({
    email: z.string().trim().email("Enter a valid email address."),
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string().min(8, "Confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string().min(8, "Confirm your new password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

// Untyped query bridge so auto-generated src/integrations/supabase/types.ts stays untouched
// while Lovable Cloud manages schema migrations.
interface QueryResult<T> {
  data: T | null;
  error: { code?: string; message?: string; status?: number } | null;
}

interface DynamicTableQuery {
  select: (cols: string) => DynamicTableQuery;
  insert: (rows: Record<string, unknown> | Record<string, unknown>[]) => Promise<QueryResult<unknown>>;
  update: (patch: Record<string, unknown>) => DynamicTableQuery;
  delete: () => DynamicTableQuery;
  eq: (col: string, val: string) => DynamicTableQuery;
  order: (col: string, opts: { ascending: boolean }) => Promise<QueryResult<unknown[]>>;
  maybeSingle: () => Promise<QueryResult<Record<string, unknown>>>;
}

interface DynamicSupabase {
  from: (table: string) => DynamicTableQuery;
}

function db(): DynamicSupabase {
  return supabase as unknown as DynamicSupabase;
}

function getAdminRedirectUrl(routePath: string): string | undefined {
  if (typeof window === "undefined") return undefined;
  const basePath = import.meta.env.BASE_URL ?? "/";
  const normalizedBase = basePath.endsWith("/") ? basePath : `${basePath}/`;
  const cleanRoute = routePath.replace(/^\/+/, "");
  return `${window.location.origin}${normalizedBase}${cleanRoute}`;
}

export function isSuperAdminEmail(email: string | null | undefined): boolean {
  return Boolean(email && email.trim().toLowerCase() === SUPER_ADMIN_EMAIL);
}

export function isMissingTableError(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  const code = error.code ?? "";
  const msg = (error.message ?? "").toLowerCase();
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    msg.includes("could not find the table") ||
    msg.includes("does not exist") ||
    msg.includes("schema cache")
  );
}

export function sanitizeExternalHttpUrl(rawUrl: string | null | undefined): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export async function getCurrentAdminSession(): Promise<AdminSessionInfo | null> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user?.email) {
    return null;
  }

  const user = data.user;
  const email = user.email ?? "";

  if ("email_confirmed_at" in user && !user.email_confirmed_at) {
    return null;
  }

  const defaultRole: AdminRole = isSuperAdminEmail(email) ? "super_admin" : "user";

  const roleResult = await db()
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();

  if (roleResult.error && isMissingTableError(roleResult.error)) {
    return {
      userId: user.id,
      email,
      role: defaultRole,
      schemaReady: false,
    };
  }

  const dbRole = roleResult.data?.["role"];
  if (typeof dbRole === "string" && (ADMIN_ROLES as readonly string[]).includes(dbRole)) {
    return {
      userId: user.id,
      email,
      role: dbRole as AdminRole,
      schemaReady: true,
    };
  }

  return {
    userId: user.id,
    email,
    role: defaultRole,
    schemaReady: !roleResult.error,
  };
}

export async function signInAdmin(email: string, password: string): Promise<AdminSessionInfo> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error || !data.user) {
    throw new Error(error?.message ?? "Invalid email or password.");
  }

  if ("email_confirmed_at" in data.user && !data.user.email_confirmed_at) {
    await supabase.auth.signOut();
    throw new Error("Please verify your email address before signing in.");
  }

  const sessionInfo = await getCurrentAdminSession();
  if (!sessionInfo) {
    await supabase.auth.signOut();
    throw new Error("Unable to verify authenticated session.");
  }

  return sessionInfo;
}

export async function signUpAdmin(email: string, password: string): Promise<SignUpAdminResult> {
  const normalizedEmail = email.trim().toLowerCase();
  const redirectTo = getAdminRedirectUrl("admin");

  const { data, error } = await supabase.auth.signUp({
    email: normalizedEmail,
    password,
    options: {
      ...(redirectTo ? { emailRedirectTo: redirectTo } : {}),
    },
  });

  if (error) {
    throw new Error(error.message);
  }

  if (!data.user) {
    throw new Error("Unable to create account. Please try again.");
  }

  if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    throw new Error("An account with this email already exists. Try signing in or resetting your password.");
  }

  const isConfirmed =
    Boolean(data.session) &&
    (!("email_confirmed_at" in data.user) || Boolean(data.user.email_confirmed_at));

  if (isConfirmed) {
    const session = await getCurrentAdminSession();
    if (session) {
      return {
        email: normalizedEmail,
        needsEmailVerification: false,
        session,
      };
    }
  }

  return {
    email: normalizedEmail,
    needsEmailVerification: true,
    session: null,
  };
}

export async function resendAdminVerificationEmail(email: string): Promise<void> {
  const redirectTo = getAdminRedirectUrl("admin");
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: email.trim().toLowerCase(),
    ...(redirectTo ? { options: { emailRedirectTo: redirectTo } } : {}),
  });

  if (error) {
    throw new Error(error.message);
  }
}

export async function requestAdminPasswordReset(email: string): Promise<void> {
  const redirectTo = getAdminRedirectUrl("reset-password");

  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    ...(redirectTo ? { redirectTo } : {}),
  });

  if (error) {
    throw new Error(error.message);
  }
}

export async function updateAdminPassword(newPassword: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) {
    throw new Error(error.message);
  }
}

export async function signOutAdmin(): Promise<void> {
  await supabase.auth.signOut();
}

export async function fetchContactSubmissions(): Promise<{
  items: ContactSubmission[];
  missingTable: boolean;
}> {
  const result = await db()
    .from("contact_enquiries")
    .select("*")
    .order("created_at", { ascending: false });

  if (result.error) {
    if (isMissingTableError(result.error)) {
      return { items: [], missingTable: true };
    }
    throw new Error(result.error.message ?? "Failed to load contact enquiries.");
  }

  return {
    items: (result.data ?? []) as ContactSubmission[],
    missingTable: false,
  };
}

export async function updateContactSubmission(
  id: string,
  patch: Partial<Pick<ContactSubmission, "status" | "notes">>,
): Promise<void> {
  const result = await db()
    .from("contact_enquiries")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (result.error) {
    throw new Error(result.error.message ?? "Failed to update contact enquiry.");
  }
}

export async function deleteContactSubmission(id: string): Promise<void> {
  const result = await db()
    .from("contact_enquiries")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (result.error) {
    throw new Error(result.error.message ?? "Failed to delete contact enquiry.");
  }
}

export async function fetchCareerSubmissions(): Promise<{
  items: CareerSubmission[];
  missingTable: boolean;
}> {
  const result = await db()
    .from("career_applications")
    .select("*")
    .order("created_at", { ascending: false });

  if (result.error) {
    if (isMissingTableError(result.error)) {
      return { items: [], missingTable: true };
    }
    throw new Error(result.error.message ?? "Failed to load career applications.");
  }

  return {
    items: (result.data ?? []) as CareerSubmission[],
    missingTable: false,
  };
}

export async function updateCareerSubmission(
  id: string,
  patch: Partial<Pick<CareerSubmission, "status" | "notes">>,
): Promise<void> {
  const result = await db()
    .from("career_applications")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (result.error) {
    throw new Error(result.error.message ?? "Failed to update career application.");
  }
}

export async function deleteCareerSubmission(id: string): Promise<void> {
  const result = await db()
    .from("career_applications")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (result.error) {
    throw new Error(result.error.message ?? "Failed to delete career application.");
  }
}

export async function getResumeSignedUrl(resumePath: string): Promise<string> {
  const { data, error } = await supabase.storage.from("resumes").createSignedUrl(resumePath, 120);
  if (error || !data?.signedUrl) {
    throw new Error(error?.message ?? "Unable to generate resume download link.");
  }
  return data.signedUrl;
}

export async function submitContactEnquiry(enquiry: Enquiry): Promise<{ saved: boolean; error?: string }> {
  try {
    const result = await db().from("contact_enquiries").insert({
      name: enquiry.name,
      email: enquiry.email,
      phone: enquiry.phone,
      location: enquiry.location,
      project_type: enquiry.type,
      budget: enquiry.budget,
      message: enquiry.message,
      status: "new",
    });

    if (result.error) {
      return { saved: false, error: result.error.message ?? "Could not save enquiry." };
    }
    return { saved: true };
  } catch (err) {
    return { saved: false, error: err instanceof Error ? err.message : "Could not save enquiry." };
  }
}

export async function submitCareerApplication(
  application: CareerApplication,
  resumeFile: File | null,
): Promise<{ saved: boolean; error?: string }> {
  try {
    let resumePath: string | null = null;
    if (resumeFile) {
      const safeName = resumeFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const uniquePrefix =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : String(Date.now());
      const objectPath = `${uniquePrefix}-${safeName}`;
      const upload = await supabase.storage.from("resumes").upload(objectPath, resumeFile, {
        contentType: resumeFile.type || "application/octet-stream",
        upsert: false,
      });
      if (!upload.error && upload.data?.path) {
        resumePath = upload.data.path;
      }
    }

    const role = getRoleById(application.roleId);
    const result = await db().from("career_applications").insert({
      full_name: application.fullName,
      email: application.email,
      phone: application.phone,
      current_location: application.currentLocation,
      role_id: application.roleId,
      role_title: role ? role.title : application.roleId,
      experience: application.experience,
      portfolio_url: application.portfolioUrl?.trim() || "",
      resume_file_name: application.resumeFileName,
      resume_file_size: application.resumeFileSize,
      resume_path: resumePath,
      role_thought: application.roleThought ?? null,
      philosophy_note: application.philosophyNote ?? null,
      status: "new",
    });

    if (result.error) {
      return { saved: false, error: result.error.message ?? "Could not save application." };
    }
    return { saved: true };
  } catch (err) {
    return { saved: false, error: err instanceof Error ? err.message : "Could not save application." };
  }
}

export const ADMIN_SCHEMA_SQL = `-- Run in Lovable Cloud SQL Editor to enable persistent submissions & admin roles
create extension if not exists pgcrypto;

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null check (role in ('super_admin', 'admin', 'manager', 'viewer', 'user')),
  created_at timestamptz not null default now()
);

create table if not exists public.contact_enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null,
  location text not null,
  project_type text not null,
  budget text not null,
  message text not null,
  status text not null default 'new' check (status in ('new', 'in_review', 'contacted', 'archived')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

create table if not exists public.career_applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text not null,
  current_location text not null,
  role_id text not null,
  role_title text not null,
  experience text not null,
  portfolio_url text not null default '',
  resume_file_name text not null,
  resume_file_size integer not null,
  resume_path text,
  role_thought text,
  philosophy_note text,
  status text not null default 'new' check (status in ('new', 'shortlisted', 'interviewing', 'rejected', 'archived')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

alter table public.user_roles enable row level security;
alter table public.contact_enquiries enable row level security;
alter table public.career_applications enable row level security;

grant select on public.user_roles to authenticated;
grant insert on public.contact_enquiries to anon, authenticated;
grant select, update, delete on public.contact_enquiries to authenticated;
grant insert on public.career_applications to anon, authenticated;
grant select, update, delete on public.career_applications to authenticated;

create policy "read own role" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));
create policy "public insert enquiries" on public.contact_enquiries for insert to anon, authenticated with check (true);
create policy "admin manage enquiries" on public.contact_enquiries for all to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);
create policy "public insert applications" on public.career_applications for insert to anon, authenticated with check (true);
create policy "admin manage applications" on public.career_applications for all to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);

insert into storage.buckets (id, name, public) values ('resumes', 'resumes', true) on conflict (id) do update set public = true;
create policy "public upload resumes" on storage.objects for insert to anon, authenticated with check (bucket_id = 'resumes');
create policy "admin read resumes" on storage.objects for select to authenticated
  using (bucket_id = 'resumes' and (select auth.uid()) is not null);

-- Assign Super Admin once ${SUPER_ADMIN_EMAIL} signs up in Lovable Cloud Authentication:
insert into public.user_roles (user_id, email, role)
select id, email, 'super_admin' from auth.users where lower(email) = lower('${SUPER_ADMIN_EMAIL}')
on conflict (user_id) do update set role = 'super_admin';`;
