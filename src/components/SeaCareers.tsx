import { useState, useRef, useEffect, useId } from "react";
import {
  Briefcase,
  MapPin,
  Clock,
  ArrowUpRight,
  Sparkles,
  Send,
  X,
  CheckCircle2,
  Building2,
  Layers,
  Compass,
  Lightbulb,
  ExternalLink,
  ChevronRight,
  Filter,
  Check,
  ArrowLeft,
  ArrowRight,
  Upload,
  FileText
} from "lucide-react";
import SeaProjectShell from "@/components/SeaProjectShell";
import studioCourtyardBanner from "@/assets/studio-courtyard.jpg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CAREER_ROLES,
  CAREER_DEPARTMENTS,
  EXPERIENCE_LEVELS,
  RESUME_FILE_ACCEPT,
  type CareerRole,
  type CareerDepartment,
  careerApplicationSchema,
  createCareerEmailDraft,
  formatResumeFileSize,
  validateResumeFile,
} from "@/lib/careers";
import { deliverCareerApplication, hasConfiguredFormBackend } from "@/lib/form-delivery";

export default function SeaCareers() {
  const [selectedDept, setSelectedDept] = useState<CareerDepartment>("All");
  const [activeModalRole, setActiveModalRole] = useState<CareerRole | null>(null);
  const [selectedRoleForForm, setSelectedRoleForForm] = useState<string>(CAREER_ROLES[0]?.id ?? "");
  const [currentStep, setCurrentStep] = useState<1 | 2>(1);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [draftUrl, setDraftUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deliverySuccess, setDeliverySuccess] = useState(false);
  const [deliveryError, setDeliveryError] = useState<string | null>(null);

  const formSectionRef = useRef<HTMLDivElement>(null);
  const resumeInputRef = useRef<HTMLInputElement>(null);
  const modalCloseBtnRef = useRef<HTMLButtonElement>(null);
  const modalTitleId = useId();
  const modalDescId = useId();

  // Escape key closes modal
  useEffect(() => {
    if (!activeModalRole) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveModalRole(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeModalRole]);

  // Focus management when modal opens
  useEffect(() => {
    if (activeModalRole) {
      modalCloseBtnRef.current?.focus();
    }
  }, [activeModalRole]);

  const filteredRoles = selectedDept === "All"
    ? CAREER_ROLES
    : CAREER_ROLES.filter((r) => r.department === selectedDept);

  const handleApplyFromModal = (role: CareerRole) => {
    setSelectedRoleForForm(role.id);
    setActiveModalRole(null);
    setCurrentStep(2);
    setTimeout(() => {
      formSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      const roleSelect = document.getElementById("careers-role-select");
      roleSelect?.focus();
    }, 150);
  };

  const handleGoToStep2 = () => {
    const fullNameInput = document.getElementById("career-field-fullName") as HTMLInputElement | null;
    const emailInput = document.getElementById("career-field-email") as HTMLInputElement | null;
    const phoneInput = document.getElementById("career-field-phone") as HTMLInputElement | null;
    const locationInput = document.getElementById("career-field-currentLocation") as HTMLInputElement | null;

    const errors: Record<string, string> = {};
    if (!fullNameInput?.value.trim() || fullNameInput.value.trim().length < 2) {
      errors["fullName"] = "Enter your full name.";
    }
    if (!emailInput?.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim())) {
      errors["email"] = "Enter a valid email address.";
    }
    if (!phoneInput?.value.trim() || phoneInput.value.trim().length < 8) {
      errors["phone"] = "Enter a valid contact number.";
    }
    if (!locationInput?.value.trim() || locationInput.value.trim().length < 2) {
      errors["currentLocation"] = "Enter your current location.";
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors((prev) => ({ ...prev, ...errors }));
      const firstField = Object.keys(errors)[0];
      if (firstField) document.getElementById(`career-field-${firstField}`)?.focus();
      return;
    }

    setFormErrors((prev) => {
      const next = { ...prev };
      delete next["fullName"];
      delete next["email"];
      delete next["phone"];
      delete next["currentLocation"];
      return next;
    });
    setCurrentStep(2);
  };

  const handleResumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setResumeFile(null);
      return;
    }
    const validationError = validateResumeFile(file);
    if (validationError) {
      setResumeFile(null);
      e.target.value = "";
      setFormErrors((prev) => ({ ...prev, resume: validationError }));
      return;
    }
    setResumeFile(file);
    setFormErrors((prev) => {
      const next = { ...prev };
      delete next["resume"];
      return next;
    });
  };

  const handleClearResume = () => {
    setResumeFile(null);
    if (resumeInputRef.current) {
      resumeInputRef.current.value = "";
    }
  };

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formElement = e.currentTarget;
    const formData = new FormData(formElement);
    const resumeValidationError = validateResumeFile(resumeFile);
    const data = {
      fullName: String(formData.get("fullName") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      phone: String(formData.get("phone") ?? "").trim(),
      currentLocation: String(formData.get("currentLocation") ?? "").trim(),
      roleId: String(formData.get("roleId") ?? "").trim(),
      experience: String(formData.get("experience") ?? "").trim(),
      portfolioUrl: String(formData.get("portfolioUrl") ?? "").trim(),
      resumeFileName: resumeFile?.name ?? "",
      resumeFileSize: resumeFile?.size ?? 0,
    };

    const parsed = careerApplicationSchema.safeParse(data);
    if (!parsed.success || resumeValidationError) {
      const errors: Record<string, string> = {};
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          const field = issue.path[0];
          if (field && typeof field === "string") {
            if (field === "resumeFileName" || field === "resumeFileSize") {
              errors["resume"] = errors["resume"] ?? issue.message;
            } else {
              errors[field] = issue.message;
            }
          }
        }
      }
      if (resumeValidationError) {
        errors["resume"] = resumeValidationError;
      }
      setFormErrors(errors);

      // Navigate to the step containing the first error
      if (errors["fullName"] || errors["email"] || errors["phone"] || errors["currentLocation"]) {
        setCurrentStep(1);
      } else if (errors["roleId"] || errors["experience"] || errors["portfolioUrl"] || errors["resume"]) {
        setCurrentStep(2);
      }

      const firstErrorField = Object.keys(errors)[0];
      if (firstErrorField) {
        setTimeout(() => {
          const targetId =
            firstErrorField === "roleId" ? "careers-role-select" : `career-field-${firstErrorField}`;
          document.getElementById(targetId)?.focus();
        }, 50);
      }
      return;
    }

    setFormErrors({});
    setDeliverySuccess(false);
    setDeliveryError(null);

    if (hasConfiguredFormBackend("careers")) {
      setSubmitting(true);
      const emailResult = await deliverCareerApplication(parsed.data, resumeFile);
      setSubmitting(false);

      if (emailResult.delivered) {
        setDeliverySuccess(true);
        setDraftUrl(null);
        formElement.reset();
        handleClearResume();
        return;
      }

      setDeliveryError(
        emailResult.error ?? "Unable to submit directly right now. Your email draft is ready below.",
      );
    }

    const mailUrl = createCareerEmailDraft(parsed.data);
    setDraftUrl(mailUrl);
    window.location.href = mailUrl;
  };

  return (
    <SeaProjectShell
      heroHeader
      footerHeading={<>Curious about what we<br />could create together?</>}
    >
      <main className="sea-careers">
        {/* =========================================================================
            SECTION 1: HERO STARTING BANNER
            ========================================================================= */}
        <section className="careers-hero" aria-labelledby="careers-hero-heading">
          <div className="careers-hero-media">
            <img
              src={studioCourtyardBanner}
              alt="Architects collaborating in the sunlit concrete courtyard of Studio for Eclectic Architecture"
              className="careers-hero-img"
            />
          </div>

          <div className="careers-hero-content">
            <h1 id="careers-hero-heading" className="careers-hero-title">
              Design your Next chapter
            </h1>
          </div>
        </section>

        {/* =========================================================================
            SECTION 2: OPENING ROLES SECTION
            ========================================================================= */}
        <section id="openings" className="careers-roles-section" aria-labelledby="roles-heading">
          <div className="careers-section-container">
            <div className="careers-openings-layout">
              {/* Left Column: Title & Discipline Filter Pills */}
              <div className="careers-openings-sidebar">
                <h2 id="roles-heading" className="careers-section-title">
                  <span className="careers-title-line">Find Your place</span>
                  <span className="careers-title-line">at SEAIPL</span>
                </h2>

                {/* Department Filter Pills */}
                <div className="careers-filter-bar" role="toolbar" aria-label="Filter positions by discipline">
                  <div className="careers-filter-list">
                    {CAREER_DEPARTMENTS.map((dept) => (
                      <button
                        key={dept}
                        type="button"
                        className={`careers-filter-btn ${selectedDept === dept ? "is-active" : ""}`}
                        onClick={() => setSelectedDept(dept)}
                        aria-pressed={selectedDept === dept}
                      >
                        {dept}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Positions Table / List */}
              <div className="careers-openings-main">
                <div className="careers-roles-table" role="list" aria-label="Current studio openings">
                  {filteredRoles.map((role) => {
                    const formattedLocation = role.locations
                      .map((loc) => loc.replace(/\s*\(Corporate Office\)/gi, ""))
                      .join(" / ");
                    const formattedType = role.type.toLowerCase() === "full-time" ? "Full-time" : role.type;

                    return (
                      <article key={role.id} className="careers-role-row" role="listitem">
                        <div className="careers-row-main">
                          <span className="careers-row-dept">{role.department.toUpperCase()}</span>
                          <h3 className="careers-row-title">{role.title}</h3>
                        </div>

                        <div className="careers-row-meta">
                          <span className="careers-row-location">{formattedLocation}</span>
                          <span className="careers-row-type">{formattedType}</span>
                        </div>

                        <div className="careers-row-action">
                          <button
                            type="button"
                            className="careers-view-more-btn"
                            onClick={() => setActiveModalRole(role)}
                            aria-label={`View detailed info about ${role.title}`}
                          >
                            <span className="careers-btn-text">VIEW DETAILS</span>
                            <span className="careers-btn-circle" aria-hidden="true">
                              <ArrowUpRight size={16} />
                            </span>
                          </button>
                        </div>
                      </article>
                    );
                  })}

                  {filteredRoles.length === 0 && (
                    <div className="careers-empty-state">
                      <p>No active openings found in {selectedDept}.</p>
                      <button
                        type="button"
                        className="careers-empty-reset-btn"
                        onClick={() => setSelectedDept("All")}
                      >
                        View all openings
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            ROLE DETAILS MODAL (POPUP)
            ========================================================================= */}
        {activeModalRole && (
          <div
            className="careers-modal-backdrop"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveModalRole(null);
            }}
            role="presentation"
          >
            <div
              className="careers-modal-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby={modalTitleId}
              aria-describedby={modalDescId}
            >
              <div className="careers-modal-header">
                <div className="careers-modal-header-text">
                  <span className="careers-modal-badge">{activeModalRole.departmentLabel}</span>
                  <h3 id={modalTitleId} className="careers-modal-title">
                    {activeModalRole.title}
                  </h3>
                  <div className="careers-modal-tags">
                    <span><MapPin size={14} aria-hidden="true" /> {activeModalRole.locations.join(", ")}</span>
                    <span><Clock size={14} aria-hidden="true" /> {activeModalRole.experience}</span>
                    <span><Building2 size={14} aria-hidden="true" /> {activeModalRole.type}</span>
                  </div>
                </div>

                <button
                  ref={modalCloseBtnRef}
                  type="button"
                  className="careers-modal-close"
                  onClick={() => setActiveModalRole(null)}
                  aria-label="Close detailed position popup"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="careers-modal-body">
                {/* Overview */}
                <div className="careers-modal-section">
                  <h4 className="careers-modal-h4">Role Overview</h4>
                  <p id={modalDescId} className="careers-modal-p">
                    {activeModalRole.overview}
                  </p>
                </div>

                {/* Responsibilities */}
                <div className="careers-modal-section">
                  <h4 className="careers-modal-h4">Key Responsibilities</h4>
                  <ul className="careers-modal-list">
                    {activeModalRole.responsibilities.map((resp, i) => (
                      <li key={i}>
                        <CheckCircle2 size={16} className="careers-list-icon" aria-hidden="true" />
                        <span>{resp}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Requirements */}
                <div className="careers-modal-section">
                  <h4 className="careers-modal-h4">Required Qualifications &amp; Skills</h4>
                  <ul className="careers-modal-list">
                    {activeModalRole.requirements.map((req, i) => (
                      <li key={i}>
                        <CheckCircle2 size={16} className="careers-list-icon" aria-hidden="true" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* What We Offer */}
                <div className="careers-modal-section">
                  <h4 className="careers-modal-h4">What SEA Offers</h4>
                  <ul className="careers-modal-list">
                    {activeModalRole.benefits.map((ben, i) => (
                      <li key={i}>
                        <Sparkles size={16} className="careers-list-icon" aria-hidden="true" />
                        <span>{ben}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Callout */}
                <div className="careers-modal-callout">
                  <Lightbulb size={20} className="careers-callout-icon" aria-hidden="true" />
                  <div>
                    <strong>How We Evaluate Candidates:</strong>
                    <p>
                      We review design portfolios for spatial clarity, construction understanding, and original thought. Click "Apply for this Position" below to start your application.
                    </p>
                  </div>
                </div>
              </div>

              <div className="careers-modal-footer">
                <Button
                  type="button"
                  className="careers-modal-apply-btn"
                  onClick={() => handleApplyFromModal(activeModalRole)}
                >
                  Apply for this Position <ArrowUpRight size={18} />
                </Button>
                <button
                  type="button"
                  className="careers-modal-cancel-btn"
                  onClick={() => setActiveModalRole(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            SECTION 3: "SHOW US HOW YOU THINK" FORM SECTION
            ========================================================================= */}
        <section
          id="how-you-think"
          ref={formSectionRef}
          className="careers-thinking-section"
          aria-labelledby="thinking-heading"
        >
          <div className="careers-section-container">
            <header className="careers-section-header">
              <h2 id="thinking-heading" className="careers-section-title">
                Show us How You think
              </h2>
            </header>

            <div className="careers-form-layout">
              {/* Form Card */}
              <div className="careers-form-card">
                <form className="careers-form" onSubmit={handleFormSubmit} noValidate>
                  {/* 2-Step Stepper Progress Bar */}
                  <div className="careers-stepper" role="tablist" aria-label="Application form steps">
                    <button
                      type="button"
                      role="tab"
                      id="careers-step-tab-1"
                      aria-selected={currentStep === 1}
                      aria-controls="careers-step-1"
                      className={`careers-stepper-item ${currentStep === 1 ? "is-active" : ""} ${currentStep > 1 ? "is-complete" : ""}`}
                      onClick={() => setCurrentStep(1)}
                    >
                      <div className="careers-stepper-badge">
                        {currentStep > 1 ? <Check size={14} aria-hidden="true" /> : "01"}
                      </div>
                      <div className="careers-stepper-info">
                        <span className="careers-stepper-step">Step 1</span>
                        <span className="careers-stepper-title">Personal Details</span>
                      </div>
                    </button>

                    <div className={`careers-stepper-divider ${currentStep > 1 ? "is-complete" : ""}`} aria-hidden="true" />

                    <button
                      type="button"
                      role="tab"
                      id="careers-step-tab-2"
                      aria-selected={currentStep === 2}
                      aria-controls="careers-step-2"
                      className={`careers-stepper-item ${currentStep === 2 ? "is-active" : ""}`}
                      onClick={() => setCurrentStep(2)}
                    >
                      <div className="careers-stepper-badge">02</div>
                      <div className="careers-stepper-info">
                        <span className="careers-stepper-step">Step 2</span>
                        <span className="careers-stepper-title">Position &amp; Experience</span>
                      </div>
                    </button>
                  </div>

                  {/* ================= STEP 1: Personal Details ================= */}
                  <div
                    id="careers-step-1"
                    role="tabpanel"
                    aria-labelledby="careers-step-tab-1"
                    className={`careers-form-step ${currentStep === 1 ? "is-active" : ""}`}
                  >
                    <fieldset className="careers-fieldset">
                      <legend className="careers-legend">1. Personal &amp; Contact Details</legend>
                      <div className="careers-field-grid">
                        {/* Full Name */}
                        <div className="careers-field">
                          <label htmlFor="career-field-fullName">
                            Full Name <span className="careers-required">*</span>
                          </label>
                          <Input
                            id="career-field-fullName"
                            name="fullName"
                            type="text"
                            placeholder="e.g. Ar. Ananya Sharma"
                            autoComplete="name"
                            required
                            aria-invalid={Boolean(formErrors["fullName"])}
                            aria-describedby={formErrors["fullName"] ? "error-fullName" : undefined}
                          />
                          {formErrors["fullName"] && (
                            <p id="error-fullName" className="careers-field-error">
                              {formErrors["fullName"]}
                            </p>
                          )}
                        </div>

                        {/* Email */}
                        <div className="careers-field">
                          <label htmlFor="career-field-email">
                            Email Address <span className="careers-required">*</span>
                          </label>
                          <Input
                            id="career-field-email"
                            name="email"
                            type="email"
                            placeholder="ananya@example.com"
                            autoComplete="email"
                            required
                            aria-invalid={Boolean(formErrors["email"])}
                            aria-describedby={formErrors["email"] ? "error-email" : undefined}
                          />
                          {formErrors["email"] && (
                            <p id="error-email" className="careers-field-error">
                              {formErrors["email"]}
                            </p>
                          )}
                        </div>

                        {/* Phone */}
                        <div className="careers-field">
                          <label htmlFor="career-field-phone">
                            Phone Number <span className="careers-required">*</span>
                          </label>
                          <Input
                            id="career-field-phone"
                            name="phone"
                            type="tel"
                            placeholder="+91 98765 43210"
                            autoComplete="tel"
                            required
                            aria-invalid={Boolean(formErrors["phone"])}
                            aria-describedby={formErrors["phone"] ? "error-phone" : undefined}
                          />
                          {formErrors["phone"] && (
                            <p id="error-phone" className="careers-field-error">
                              {formErrors["phone"]}
                            </p>
                          )}
                        </div>

                        {/* Current Location */}
                        <div className="careers-field">
                          <label htmlFor="career-field-currentLocation">
                            Current Location / City <span className="careers-required">*</span>
                          </label>
                          <Input
                            id="career-field-currentLocation"
                            name="currentLocation"
                            type="text"
                            placeholder="e.g. Hyderabad / Bangalore / Vijayawada"
                            required
                            aria-invalid={Boolean(formErrors["currentLocation"])}
                            aria-describedby={formErrors["currentLocation"] ? "error-currentLocation" : undefined}
                          />
                          {formErrors["currentLocation"] && (
                            <p id="error-currentLocation" className="careers-field-error">
                              {formErrors["currentLocation"]}
                            </p>
                          )}
                        </div>
                      </div>
                    </fieldset>

                    <div className="careers-step-actions careers-step-actions--end">
                      <Button
                        type="button"
                        className="careers-step-next-btn"
                        onClick={handleGoToStep2}
                      >
                        <span>Next: Position &amp; Experience</span>
                        <ArrowRight size={18} />
                      </Button>
                    </div>
                  </div>

                  {/* ================= STEP 2: Position & Experience ================= */}
                  <div
                    id="careers-step-2"
                    role="tabpanel"
                    aria-labelledby="careers-step-tab-2"
                    className={`careers-form-step ${currentStep === 2 ? "is-active" : ""}`}
                  >
                    <fieldset className="careers-fieldset">
                      <legend className="careers-legend">2. Position &amp; Experience Level</legend>
                      <div className="careers-field-grid">
                        {/* Role Selector */}
                        <div className="careers-field">
                          <label htmlFor="careers-role-select">
                            Applying for Role <span className="careers-required">*</span>
                          </label>
                          <select
                            id="careers-role-select"
                            name="roleId"
                            value={selectedRoleForForm}
                            onChange={(e) => setSelectedRoleForForm(e.target.value)}
                            className="careers-select"
                            required
                            aria-invalid={Boolean(formErrors["roleId"])}
                            aria-describedby={formErrors["roleId"] ? "error-roleId" : undefined}
                          >
                            {CAREER_ROLES.map((role) => (
                              <option key={role.id} value={role.id}>
                                {role.title}
                              </option>
                            ))}
                          </select>
                          {formErrors["roleId"] && (
                            <p id="error-roleId" className="careers-field-error">
                              {formErrors["roleId"]}
                            </p>
                          )}
                        </div>

                        {/* Experience Level */}
                        <div className="careers-field">
                          <label htmlFor="career-field-experience">
                            Experience Level <span className="careers-required">*</span>
                          </label>
                          <select
                            id="career-field-experience"
                            name="experience"
                            defaultValue={EXPERIENCE_LEVELS[2]}
                            className="careers-select"
                            required
                            aria-invalid={Boolean(formErrors["experience"])}
                            aria-describedby={formErrors["experience"] ? "error-experience" : undefined}
                          >
                            {EXPERIENCE_LEVELS.map((exp) => (
                              <option key={exp} value={exp}>
                                {exp}
                              </option>
                            ))}
                          </select>
                          {formErrors["experience"] && (
                            <p id="error-experience" className="careers-field-error">
                              {formErrors["experience"]}
                            </p>
                          )}
                        </div>

                        {/* Portfolio URL (Optional) */}
                        <div className="careers-field">
                          <label htmlFor="career-field-portfolioUrl">
                            Portfolio URL (Drive, Behance, Website) <span>(Optional)</span>
                          </label>
                          <Input
                            id="career-field-portfolioUrl"
                            name="portfolioUrl"
                            type="url"
                            placeholder="https://drive.google.com/... or https://behance.net/... (optional)"
                            aria-invalid={Boolean(formErrors["portfolioUrl"])}
                            aria-describedby={formErrors["portfolioUrl"] ? "error-portfolioUrl" : undefined}
                          />
                          {formErrors["portfolioUrl"] && (
                            <p id="error-portfolioUrl" className="careers-field-error">
                              {formErrors["portfolioUrl"]}
                            </p>
                          )}
                        </div>

                        {/* Resume File Upload */}
                        <div className="careers-field">
                          <label htmlFor="career-field-resume">
                            Resume (PDF or Word, Max 5 MB) <span className="careers-required">*</span>
                          </label>
                          <div
                            className={`careers-file-upload ${resumeFile ? "has-file" : ""} ${formErrors["resume"] ? "has-error" : ""}`}
                          >
                            <input
                              ref={resumeInputRef}
                              id="career-field-resume"
                              name="resume"
                              type="file"
                              accept={RESUME_FILE_ACCEPT}
                              onChange={handleResumeChange}
                              className="careers-file-input"
                              required
                              aria-invalid={Boolean(formErrors["resume"])}
                              aria-describedby={formErrors["resume"] ? "error-resume" : "hint-resume"}
                            />
                            {resumeFile ? (
                              <div className="careers-file-selected">
                                <div className="careers-file-meta">
                                  <FileText size={16} className="careers-file-icon" aria-hidden="true" />
                                  <span className="careers-file-name">{resumeFile.name}</span>
                                  <span className="careers-file-size">
                                    ({formatResumeFileSize(resumeFile.size)})
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  className="careers-file-clear"
                                  onClick={handleClearResume}
                                  aria-label="Remove selected resume file"
                                >
                                  <X size={14} aria-hidden="true" />
                                </button>
                              </div>
                            ) : (
                              <label htmlFor="career-field-resume" className="careers-file-trigger">
                                <Upload size={16} className="careers-file-icon" aria-hidden="true" />
                                <span>Choose PDF or Word file</span>
                              </label>
                            )}
                          </div>
                          <p id="hint-resume" className="careers-file-hint">
                            Accepted formats: .pdf, .doc, .docx (max 5 MB).
                          </p>
                          {formErrors["resume"] && (
                            <p id="error-resume" className="careers-field-error">
                              {formErrors["resume"]}
                            </p>
                          )}
                        </div>
                      </div>
                    </fieldset>

                    <div className="careers-step-actions">
                      <Button
                        type="button"
                        variant="outline"
                        className="careers-step-prev-btn"
                        onClick={() => setCurrentStep(1)}
                      >
                        <ArrowLeft size={18} />
                        <span>Back: Personal Details</span>
                      </Button>
                      <Button type="submit" className="careers-submit-btn" disabled={submitting}>
                        <Send size={18} />
                        <span>
                          {submitting ? "Submitting Application…" : "Submit Application"}
                        </span>
                        <ArrowUpRight size={18} />
                      </Button>
                    </div>
                    <p className="careers-submit-note">
                      Once you submit your application, our team will get back to you within 24–36 hours.
                    </p>

                    {deliveryError && (
                      <p className="careers-field-error" role="alert">
                        {deliveryError}
                      </p>
                    )}

                    {deliverySuccess && (
                      <div className="careers-feedback" role="status">
                        <CheckCircle2 size={18} className="careers-feedback-icon" />
                        <div>
                          <strong>Message sent successfully</strong>
                          <p>
                            Thank you for applying to Studio for Eclectic Architecture. We have received your application and will review it shortly.
                          </p>
                        </div>
                      </div>
                    )}

                    {draftUrl && (
                      <div className="careers-feedback" role="status">
                        <CheckCircle2 size={18} className="careers-feedback-icon" />
                        <div>
                          <strong>Your application draft is ready!</strong>
                          <p>
                            If your email client didn't open automatically, please click below:
                          </p>
                          <a href={draftUrl} className="careers-feedback-link">
                            Open Email Application Draft <ExternalLink size={14} />
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                </form>
              </div>

              {/* Sidebar Guide */}
              <aside className="careers-aside" aria-label="Application Guidelines">
                <div className="careers-aside-card">
                  <h3 className="careers-aside-title">What We Value in Candidates</h3>
                  <ul className="careers-aside-list">
                    <li>
                      <Compass size={18} className="careers-aside-icon" aria-hidden="true" />
                      <div>
                        <strong>Spatial &amp; Tectonic Clarity</strong>
                        <p>We look for drawings that clearly articulate how materials meet, load is transferred, and light is drawn in.</p>
                      </div>
                    </li>
                    <li>
                      <Layers size={18} className="careers-aside-icon" aria-hidden="true" />
                      <div>
                        <strong>Disciplined Documentation</strong>
                        <p>Our drawings build real buildings. We admire clean line weights, coordinated layers, and meticulous detailing.</p>
                      </div>
                    </li>
                    <li>
                      <Building2 size={18} className="careers-aside-icon" aria-hidden="true" />
                      <div>
                        <strong>Site Curiosity</strong>
                        <p>Architecture doesn't live on screens. We celebrate candidates who love being on active construction sites.</p>
                      </div>
                    </li>
                  </ul>
                </div>

                <div className="careers-aside-card careers-aside-card--contact">
                  <h4>Direct Studio Enquiries</h4>
                  <p>
                    For academic internships, research collaborations, or speculative portfolios:
                  </p>
                  <a href="mailto:operations@s4eaindia.com" className="careers-aside-email">
                    operations@s4eaindia.com
                  </a>
                  <span className="careers-aside-loc">Corporate Office: Hyderabad, Telangana</span>
                </div>
              </aside>
            </div>
          </div>
        </section>
      </main>
    </SeaProjectShell>
  );
}
