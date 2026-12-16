import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Eye, EyeOff, Lock, Mail, ShieldCheck, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getHomeUrl } from "@/lib/utils";
import {
  SUPER_ADMIN_EMAIL,
  adminLoginSchema,
  getCurrentAdminSession,
  requestAdminPasswordReset,
  resendAdminVerificationEmail,
  signInAdmin,
} from "@/lib/admin";
import logoColor from "@/assets/sea-logo-color.png";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "reset">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resendingVerification, setResendingVerification] = useState(false);
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState<string | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    if (typeof window !== "undefined") {
      const searchParams = new URLSearchParams(window.location.search);
      const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const errorDesc = searchParams.get("error_description") ?? hashParams.get("error_description");
      const authType = searchParams.get("type") ?? hashParams.get("type");
      if (errorDesc) {
        setError(errorDesc);
      } else if (authType === "signup") {
        setNotice("Email verified successfully. Sign in below to open the dashboard.");
      }
    }

    getCurrentAdminSession()
      .then((session) => {
        if (!active) return;
        if (session) {
          void navigate({ to: "/admin", replace: true });
          return;
        }
        setCheckingSession(false);
      })
      .catch(() => {
        if (active) setCheckingSession(false);
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  async function handleLoginSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setPendingVerificationEmail(null);

    const parsed = adminLoginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Enter valid credentials.");
      return;
    }

    setSubmitting(true);
    try {
      await signInAdmin(parsed.data.email, parsed.data.password);
      await navigate({ to: "/admin", replace: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to sign in.";
      setError(message);
      if (/confirm|verify/i.test(message)) {
        setPendingVerificationEmail(parsed.data.email.trim().toLowerCase());
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResendVerification() {
    const targetEmail = (pendingVerificationEmail ?? email).trim();
    if (!targetEmail) return;
    setError(null);
    setResendingVerification(true);
    try {
      await resendAdminVerificationEmail(targetEmail);
      setNotice(`Verification link re-sent to ${targetEmail}. Check your inbox and spam folder.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to resend verification email.");
    } finally {
      setResendingVerification(false);
    }
  }

  async function handleResetSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError("Enter a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      await requestAdminPasswordReset(trimmed);
      setNotice("If an account exists for that email, a password reset link has been sent.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to send password reset email.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="sea-admin-auth">
      <div className="sea-admin-auth-card">
        <div className="sea-admin-auth-header">
          <a href={getHomeUrl()} className="sea-admin-brand" aria-label="SEA home">
            <img src={logoColor} alt="SEA – Studio for Eclectic Architecture" />
          </a>
          <span className="sea-admin-badge">
            <ShieldCheck size={14} aria-hidden="true" />
            SEA Admin Portal · Lovable Cloud
          </span>
          <h1>{mode === "login" ? "Admin Sign In" : "Reset Password"}</h1>
          <p>
            {mode === "login"
              ? "Sign in with your verified email to manage Contact enquiries and Career applications."
              : "Enter your account email to receive a password recovery link."}
          </p>
        </div>

        {!checkingSession && (
          <nav className="sea-admin-mode-tabs" aria-label="Admin authentication pages">
            <Link to="/admin/login" className="sea-admin-mode-tab is-active" aria-current="page">
              Sign In
            </Link>
            <Link to="/admin/signup" className="sea-admin-mode-tab">
              <UserPlus size={14} aria-hidden="true" />
              Sign Up
            </Link>
          </nav>
        )}

        {checkingSession ? (
          <div className="sea-admin-loading" role="status">
            Checking session…
          </div>
        ) : mode === "login" ? (
          <form className="sea-admin-form" onSubmit={handleLoginSubmit} noValidate>
            <div className="sea-admin-field">
              <label htmlFor="admin-email">Email Address</label>
              <div className="sea-admin-input-wrap">
                <Mail size={16} aria-hidden="true" />
                <Input
                  id="admin-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder={SUPER_ADMIN_EMAIL}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="sea-admin-field">
              <label htmlFor="admin-password">Password</label>
              <div className="sea-admin-input-wrap sea-admin-input-wrap--password">
                <Lock size={16} aria-hidden="true" />
                <Input
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="sea-admin-eye"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="sea-admin-alert sea-admin-alert--error" role="alert">
                {error}
              </p>
            )}
            {notice && (
              <p className="sea-admin-alert sea-admin-alert--info" role="status">
                {notice}
              </p>
            )}

            {pendingVerificationEmail && (
              <button
                type="button"
                className="sea-admin-text-btn"
                disabled={resendingVerification}
                onClick={() => void handleResendVerification()}
              >
                {resendingVerification ? "Sending verification email…" : "Resend verification email"}
              </button>
            )}

            <Button type="submit" className="sea-admin-submit" disabled={submitting}>
              {submitting ? "Signing In…" : "Sign In to Dashboard"}
            </Button>

            <div className="sea-admin-auth-actions">
              <button
                type="button"
                className="sea-admin-text-btn"
                onClick={() => {
                  setError(null);
                  setNotice(null);
                  setMode("reset");
                }}
              >
                Forgot password?
              </button>
              <a href={getHomeUrl()} className="sea-admin-back-link">
                <ArrowLeft size={14} aria-hidden="true" />
                Back to website
              </a>
            </div>
          </form>
        ) : (
          <form className="sea-admin-form" onSubmit={handleResetSubmit} noValidate>
            <div className="sea-admin-field">
              <label htmlFor="admin-reset-email">Email Address</label>
              <div className="sea-admin-input-wrap">
                <Mail size={16} aria-hidden="true" />
                <Input
                  id="admin-reset-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder={SUPER_ADMIN_EMAIL}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            {error && (
              <p className="sea-admin-alert sea-admin-alert--error" role="alert">
                {error}
              </p>
            )}
            {notice && (
              <p className="sea-admin-alert sea-admin-alert--info" role="status">
                {notice}
              </p>
            )}

            <Button type="submit" className="sea-admin-submit" disabled={submitting}>
              {submitting ? "Sending Reset Link…" : "Send Reset Link"}
            </Button>

            <div className="sea-admin-auth-actions">
              <button
                type="button"
                className="sea-admin-text-btn"
                onClick={() => {
                  setError(null);
                  setNotice(null);
                  setMode("login");
                }}
              >
                Back to sign in
              </button>
              <a href={getHomeUrl()} className="sea-admin-back-link">
                <ArrowLeft size={14} aria-hidden="true" />
                Back to website
              </a>
            </div>
          </form>
        )}

        <p className="sea-admin-auth-footnote">
          Super Admin: <strong>{SUPER_ADMIN_EMAIL}</strong>. All verified users are redirected straight to the dashboard.
        </p>
      </div>
    </div>
  );
}
