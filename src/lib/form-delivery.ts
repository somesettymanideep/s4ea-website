import { supabase } from "@/integrations/supabase/client";
import type { Enquiry } from "@/lib/contact";
import { formatResumeFileSize, getRoleById, type CareerApplication } from "@/lib/careers";

export const NOTIFICATION_EMAIL = "manideep723@gmail.com";
export const EMAILJS_ENDPOINT = "https://api.emailjs.com/api/v1.0/email/send";
export const EMAILJS_SEND_FORM_ENDPOINT = "https://api.emailjs.com/api/v1.0/email/send-form";
const SEVEN_DAYS_SECONDS = 60 * 60 * 24 * 7;

export const DEFAULT_EMAILJS_CONFIG = {
  publicKey: "RXvUMepIGk2SG_sfO",
  contact: {
    serviceId: "service_oj4x04g",
    templateId: "template_qa3g339",
  },
  careers: {
    serviceId: "service_rku4un1",
    templateId: "template_avn8em9",
  },
} as const;

export type FormDeliveryProvider = "emailjs" | "formspree";

export interface ResolvedEmailJsConfig {
  publicKey: string;
  serviceId: string;
  templateId: string;
}

export interface EmailJsConfig {
  publicKey?: string | undefined;
  serviceId?: string | undefined;
  templateId?: string | undefined;
}

export interface FormDeliveryConfig {
  emailjs?: EmailJsConfig | undefined;
  formspreeEndpoint?: string | undefined;
}

export interface FormDeliveryResult {
  delivered: boolean;
  provider: FormDeliveryProvider | null;
  error?: string;
}

function sanitizeFormspreeEndpoint(rawUrl: string | undefined): string | undefined {
  if (!rawUrl) return undefined;
  const trimmed = rawUrl.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === "https:" &&
      (parsed.hostname === "formspree.io" || parsed.hostname.endsWith(".formspree.io"))
    ) {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function cleanEnvValue(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
}

export function getFormDeliveryConfig(
  formType: "contact" | "careers",
  override?: FormDeliveryConfig,
): FormDeliveryConfig {
  const env = import.meta.env as Record<string, unknown>;
  const defaults = DEFAULT_EMAILJS_CONFIG[formType];

  const publicKey =
    override !== undefined
      ? override.emailjs?.publicKey
      : cleanEnvValue(env["VITE_EMAILJS_PUBLIC_KEY"]) ?? DEFAULT_EMAILJS_CONFIG.publicKey;

  const serviceId =
    override !== undefined
      ? override.emailjs?.serviceId
      : cleanEnvValue(
          formType === "contact"
            ? env["VITE_EMAILJS_CONTACT_SERVICE_ID"]
            : env["VITE_EMAILJS_CAREERS_SERVICE_ID"],
        ) ??
        cleanEnvValue(env["VITE_EMAILJS_SERVICE_ID"]) ??
        defaults.serviceId;

  const templateId =
    override !== undefined
      ? override.emailjs?.templateId
      : cleanEnvValue(
          formType === "contact"
            ? env["VITE_EMAILJS_CONTACT_TEMPLATE_ID"]
            : env["VITE_EMAILJS_CAREERS_TEMPLATE_ID"],
        ) ?? defaults.templateId;

  const rawFormspree =
    override?.formspreeEndpoint ??
    cleanEnvValue(
      formType === "contact"
        ? env["VITE_FORMSPREE_CONTACT_ENDPOINT"]
        : env["VITE_FORMSPREE_CAREERS_ENDPOINT"],
    ) ??
    cleanEnvValue(env["VITE_FORMSPREE_ENDPOINT"]);

  return {
    emailjs:
      publicKey && serviceId && templateId
        ? { publicKey, serviceId, templateId }
        : undefined,
    formspreeEndpoint: sanitizeFormspreeEndpoint(rawFormspree),
  };
}

export function hasConfiguredFormBackend(
  formType: "contact" | "careers",
  override?: FormDeliveryConfig,
): boolean {
  const cfg = getFormDeliveryConfig(formType, override);
  return Boolean(cfg.emailjs || cfg.formspreeEndpoint);
}

async function uploadResumeForDownload(resumeFile: File | null): Promise<string | null> {
  if (!resumeFile) return null;
  try {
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

    if (upload.error || !upload.data?.path) {
      return null;
    }

    const signed = await supabase.storage
      .from("resumes")
      .createSignedUrl(upload.data.path, SEVEN_DAYS_SECONDS, { download: resumeFile.name });

    if (!signed.error && signed.data?.signedUrl) {
      return signed.data.signedUrl;
    }

    const pub = supabase.storage
      .from("resumes")
      .getPublicUrl(upload.data.path, { download: resumeFile.name });
    return pub.data?.publicUrl ?? null;
  } catch {
    return null;
  }
}

async function sendViaEmailJs(
  emailjs: ResolvedEmailJsConfig,
  templateParams: Record<string, string>,
): Promise<FormDeliveryResult> {
  try {
    const response = await fetch(EMAILJS_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        service_id: emailjs.serviceId,
        template_id: emailjs.templateId,
        user_id: emailjs.publicKey,
        template_params: templateParams,
      }),
    });

    if (!response.ok) {
      const errorText = (await response.text().catch(() => "")).trim();
      return {
        delivered: false,
        provider: "emailjs",
        error: errorText || `EmailJS submission failed (${response.status}).`,
      };
    }

    return { delivered: true, provider: "emailjs" };
  } catch (err) {
    return {
      delivered: false,
      provider: "emailjs",
      error: err instanceof Error ? err.message : "Network error submitting via EmailJS.",
    };
  }
}

async function sendViaEmailJsWithFile(
  emailjs: ResolvedEmailJsConfig,
  templateParams: Record<string, string>,
  file: File,
): Promise<FormDeliveryResult> {
  try {
    const formData = new FormData();
    formData.append("service_id", emailjs.serviceId);
    formData.append("template_id", emailjs.templateId);
    formData.append("user_id", emailjs.publicKey);
    for (const [key, value] of Object.entries(templateParams)) {
      formData.append(key, value);
    }
    formData.append("my_file", file, file.name);

    const response = await fetch(EMAILJS_SEND_FORM_ENDPOINT, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const errorText = (await response.text().catch(() => "")).trim();
      return {
        delivered: false,
        provider: "emailjs",
        error: errorText || `EmailJS file submission failed (${response.status}).`,
      };
    }

    return { delivered: true, provider: "emailjs" };
  } catch (err) {
    return {
      delivered: false,
      provider: "emailjs",
      error: err instanceof Error ? err.message : "Network error submitting file via EmailJS.",
    };
  }
}

export async function deliverContactEnquiry(
  enquiry: Enquiry,
  override?: FormDeliveryConfig,
): Promise<FormDeliveryResult> {
  const cfg = getFormDeliveryConfig("contact", override);

  if (cfg.emailjs?.publicKey && cfg.emailjs.serviceId && cfg.emailjs.templateId) {
    return sendViaEmailJs(
      {
        publicKey: cfg.emailjs.publicKey,
        serviceId: cfg.emailjs.serviceId,
        templateId: cfg.emailjs.templateId,
      },
      {
        to_email: NOTIFICATION_EMAIL,
        from_name: enquiry.name,
        from_email: enquiry.email,
        reply_to: enquiry.email,
        phone: enquiry.phone,
        location: enquiry.location,
        project_type: enquiry.type,
        budget: enquiry.budget,
        message: enquiry.message,
        subject: `SEA Contact Enquiry · ${enquiry.type} (${enquiry.name})`,
      },
    );
  }

  if (!cfg.formspreeEndpoint) {
    return { delivered: false, provider: null };
  }

  try {
    const response = await fetch(cfg.formspreeEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        name: enquiry.name,
        email: enquiry.email,
        phone: enquiry.phone,
        location: enquiry.location,
        projectType: enquiry.type,
        budget: enquiry.budget,
        message: enquiry.message,
        recipientEmail: NOTIFICATION_EMAIL,
        _replyto: enquiry.email,
        _subject: `SEA Contact Enquiry · ${enquiry.type} (${enquiry.name})`,
      }),
    });

    if (!response.ok) {
      return {
        delivered: false,
        provider: "formspree",
        error: `Formspree submission failed (${response.status}).`,
      };
    }

    return { delivered: true, provider: "formspree" };
  } catch (err) {
    return {
      delivered: false,
      provider: "formspree",
      error: err instanceof Error ? err.message : "Network error submitting enquiry.",
    };
  }
}

export async function deliverCareerApplication(
  application: CareerApplication,
  resumeFile: File | null,
  override?: FormDeliveryConfig,
): Promise<FormDeliveryResult> {
  const cfg = getFormDeliveryConfig("careers", override);
  const role = getRoleById(application.roleId);
  const roleTitle = role ? role.title : application.roleId;
  const portfolioLink = application.portfolioUrl?.trim() || "Not provided";

  if (cfg.emailjs?.publicKey && cfg.emailjs.serviceId && cfg.emailjs.templateId) {
    const emailjsCfg: ResolvedEmailJsConfig = {
      publicKey: cfg.emailjs.publicKey,
      serviceId: cfg.emailjs.serviceId,
      templateId: cfg.emailjs.templateId,
    };

    const resumeDownloadUrl = await uploadResumeForDownload(resumeFile);
    const resolvedResumeUrl =
      resumeDownloadUrl ??
      "Storage link unavailable — attach via EmailJS dynamic file (my_file) or create public/signed 'resumes' bucket in Supabase";

    const templateParams: Record<string, string> = {
      to_email: NOTIFICATION_EMAIL,
      from_name: application.fullName,
      full_name: application.fullName,
      from_email: application.email,
      reply_to: application.email,
      phone: application.phone,
      current_location: application.currentLocation,
      role_title: roleTitle,
      experience: application.experience,
      portfolio_url: portfolioLink,
      resume_file_name: application.resumeFileName,
      resume_file_size: formatResumeFileSize(application.resumeFileSize),
      resume_download_url: resolvedResumeUrl,
      resume_url: resolvedResumeUrl,
      role_thought: application.roleThought?.trim() || "Not provided",
      philosophy_note: application.philosophyNote?.trim() || "Not provided",
      subject: `SEA Career Application · ${roleTitle} — ${application.fullName}`,
    };

    if (resumeFile) {
      const formResult = await sendViaEmailJsWithFile(emailjsCfg, templateParams, resumeFile);
      if (formResult.delivered) {
        return formResult;
      }
    }

    return sendViaEmailJs(emailjsCfg, templateParams);
  }

  if (!cfg.formspreeEndpoint) {
    return { delivered: false, provider: null };
  }

  try {
    const formData = new FormData();
    formData.append("fullName", application.fullName);
    formData.append("email", application.email);
    formData.append("phone", application.phone);
    formData.append("currentLocation", application.currentLocation);
    formData.append("roleTitle", roleTitle);
    formData.append("experience", application.experience);
    formData.append("portfolioUrl", portfolioLink);
    formData.append("resumeFileName", application.resumeFileName);
    formData.append("resumeFileSize", String(application.resumeFileSize));
    if (application.roleThought) formData.append("roleThought", application.roleThought);
    if (application.philosophyNote) formData.append("philosophyNote", application.philosophyNote);
    formData.append("recipientEmail", NOTIFICATION_EMAIL);
    formData.append("_replyto", application.email);
    formData.append("_subject", `SEA Career Application · ${roleTitle} — ${application.fullName}`);
    if (resumeFile) {
      formData.append("resume", resumeFile, resumeFile.name);
    }

    const response = await fetch(cfg.formspreeEndpoint, {
      method: "POST",
      headers: {
        Accept: "application/json",
      },
      body: formData,
    });

    if (!response.ok) {
      return {
        delivered: false,
        provider: "formspree",
        error: `Formspree submission failed (${response.status}).`,
      };
    }

    return { delivered: true, provider: "formspree" };
  } catch (err) {
    return {
      delivered: false,
      provider: "formspree",
      error: err instanceof Error ? err.message : "Network error submitting application.",
    };
  }
}
