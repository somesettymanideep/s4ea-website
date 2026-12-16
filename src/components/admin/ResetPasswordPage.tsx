import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { resetPasswordSchema, updateAdminPassword } from "@/lib/admin";
import logoColor from "@/assets/sea-logo-color.png";
import { getHomeUrl } from "@/lib/utils";

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    const parsed = resetPasswordSchema.safeParse({ password, confirmPassword });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Enter and confirm your new password.");
      return;
    }

    setSubmitting(true);
    try {
      await updateAdminPassword(parsed.data.password);
      setNotice("Password updated successfully. Redirecting to sign in…");
      setTimeout(() => {
        void navigate({ to: "/admin/login", replace: true });
      }, 1200);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update password. Make sure you opened the link from your reset email.",
      );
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
            Password Recovery
          </span>
          <h1>Set New Password</h1>
          <p>Choose a strong password (at least 8 characters) for your admin account.</p>
        </div>

        <form className="sea-admin-form" onSubmit={handleSubmit} noValidate>
          <div className="sea-admin-field">
            <label htmlFor="reset-new-password">New Password</label>
            <div className="sea-admin-input-wrap sea-admin-input-wrap--password">
              <Lock size={16} aria-hidden="true" />
              <Input
                id="reset-new-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="At least 8 characters"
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

          <div className="sea-admin-field">
            <label htmlFor="reset-confirm-password">Confirm New Password</label>
            <div className="sea-admin-input-wrap sea-admin-input-wrap--password">
              <Lock size={16} aria-hidden="true" />
              <Input
                id="reset-confirm-password"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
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
            {submitting ? "Updating Password…" : "Update Password"}
          </Button>

          <div className="sea-admin-auth-actions">
            <Link to="/admin/login" className="sea-admin-back-link">
              <ArrowLeft size={14} aria-hidden="true" />
              Back to Admin Sign In
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
