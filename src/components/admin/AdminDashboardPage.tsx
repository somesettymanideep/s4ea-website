import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  Briefcase,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileText,
  LogOut,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatResumeFileSize } from "@/lib/careers";
import { getHomeUrl } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import {
  ADMIN_ROLE_LABELS,
  ADMIN_SCHEMA_SQL,
  CAREER_STATUSES,
  CAREER_STATUS_LABELS,
  CONTACT_STATUSES,
  CONTACT_STATUS_LABELS,
  type AdminSessionInfo,
  type CareerStatus,
  type CareerSubmission,
  type ContactStatus,
  type ContactSubmission,
  deleteCareerSubmission,
  deleteContactSubmission,
  fetchCareerSubmissions,
  fetchContactSubmissions,
  getCurrentAdminSession,
  getResumeSignedUrl,
  sanitizeExternalHttpUrl,
  signOutAdmin,
  updateCareerSubmission,
  updateContactSubmission,
} from "@/lib/admin";
import logoColor from "@/assets/sea-logo-color.png";

type ActiveTab = "contact" | "careers";

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [session, setSession] = useState<AdminSessionInfo | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState<ActiveTab>("contact");

  const [contacts, setContacts] = useState<ContactSubmission[]>([]);
  const [careers, setCareers] = useState<CareerSubmission[]>([]);
  const [missingContactTable, setMissingContactTable] = useState(false);
  const [missingCareerTable, setMissingCareerTable] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSqlHelp, setShowSqlHelp] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const [contactSearch, setContactSearch] = useState("");
  const [contactStatusFilter, setContactStatusFilter] = useState<"all" | ContactStatus>("all");
  const [selectedContact, setSelectedContact] = useState<ContactSubmission | null>(null);
  const [contactNotesDraft, setContactNotesDraft] = useState("");

  const [careerSearch, setCareerSearch] = useState("");
  const [careerStatusFilter, setCareerStatusFilter] = useState<"all" | CareerStatus>("all");
  const [careerRoleFilter, setCareerRoleFilter] = useState<string>("all");
  const [selectedCareer, setSelectedCareer] = useState<CareerSubmission | null>(null);
  const [careerNotesDraft, setCareerNotesDraft] = useState("");

  const [savingId, setSavingId] = useState<string | null>(null);
  const [downloadingResumeId, setDownloadingResumeId] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoadingData(true);
    setError(null);
    try {
      const [contactRes, careerRes] = await Promise.all([
        fetchContactSubmissions(),
        fetchCareerSubmissions(),
      ]);
      setContacts(contactRes.items);
      setMissingContactTable(contactRes.missingTable);
      setCareers(careerRes.items);
      setMissingCareerTable(careerRes.missingTable);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard data.");
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    getCurrentAdminSession()
      .then((info) => {
        if (!active) return;
        if (!info) {
          void navigate({ to: "/admin/login", replace: true });
          return;
        }
        setSession(info);
        setCheckingAuth(false);
        void loadAll();
      })
      .catch(() => {
        if (active) {
          void navigate({ to: "/admin/login", replace: true });
        }
      });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!nextSession && active) {
        void navigate({ to: "/admin/login", replace: true });
      }
    });

    return () => {
      active = false;
      authListener?.subscription?.unsubscribe();
    };
  }, [loadAll, navigate]);

  const filteredContacts = useMemo(() => {
    const query = contactSearch.trim().toLowerCase();
    return contacts.filter((item) => {
      if (contactStatusFilter !== "all" && item.status !== contactStatusFilter) return false;
      if (!query) return true;
      return [item.name, item.email, item.phone, item.location, item.project_type, item.message]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [contacts, contactSearch, contactStatusFilter]);

  const careerRoles = useMemo(() => {
    const seen = new Set<string>();
    for (const item of careers) {
      if (item.role_title) seen.add(item.role_title);
    }
    return Array.from(seen).sort();
  }, [careers]);

  const filteredCareers = useMemo(() => {
    const query = careerSearch.trim().toLowerCase();
    return careers.filter((item) => {
      if (careerStatusFilter !== "all" && item.status !== careerStatusFilter) return false;
      if (careerRoleFilter !== "all" && item.role_title !== careerRoleFilter) return false;
      if (!query) return true;
      return [
        item.full_name,
        item.email,
        item.phone,
        item.current_location,
        item.role_title,
        item.experience,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [careers, careerRoleFilter, careerSearch, careerStatusFilter]);

  async function handleContactStatusChange(id: string, nextStatus: ContactStatus) {
    setSavingId(id);
    setError(null);
    try {
      await updateContactSubmission(id, { status: nextStatus });
      setContacts((prev) => prev.map((c) => (c.id === id ? { ...c, status: nextStatus } : c)));
      setSelectedContact((prev) => (prev?.id === id ? { ...prev, status: nextStatus } : prev));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update enquiry status.");
    } finally {
      setSavingId(null);
    }
  }

  async function handleSaveContactNotes() {
    if (!selectedContact) return;
    setSavingId(selectedContact.id);
    setError(null);
    try {
      await updateContactSubmission(selectedContact.id, { notes: contactNotesDraft });
      setContacts((prev) =>
        prev.map((c) => (c.id === selectedContact.id ? { ...c, notes: contactNotesDraft } : c)),
      );
      setSelectedContact((prev) => (prev ? { ...prev, notes: contactNotesDraft } : null));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save enquiry notes.");
    } finally {
      setSavingId(null);
    }
  }

  async function handleDeleteContact(id: string) {
    if (typeof window !== "undefined" && !window.confirm("Delete this contact enquiry permanently?")) {
      return;
    }
    setSavingId(id);
    setError(null);
    try {
      await deleteContactSubmission(id);
      setContacts((prev) => prev.filter((c) => c.id !== id));
      if (selectedContact?.id === id) setSelectedContact(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete contact enquiry.");
    } finally {
      setSavingId(null);
    }
  }

  async function handleCareerStatusChange(id: string, nextStatus: CareerStatus) {
    setSavingId(id);
    setError(null);
    try {
      await updateCareerSubmission(id, { status: nextStatus });
      setCareers((prev) => prev.map((c) => (c.id === id ? { ...c, status: nextStatus } : c)));
      setSelectedCareer((prev) => (prev?.id === id ? { ...prev, status: nextStatus } : prev));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update career status.");
    } finally {
      setSavingId(null);
    }
  }

  async function handleSaveCareerNotes() {
    if (!selectedCareer) return;
    setSavingId(selectedCareer.id);
    setError(null);
    try {
      await updateCareerSubmission(selectedCareer.id, { notes: careerNotesDraft });
      setCareers((prev) =>
        prev.map((c) => (c.id === selectedCareer.id ? { ...c, notes: careerNotesDraft } : c)),
      );
      setSelectedCareer((prev) => (prev ? { ...prev, notes: careerNotesDraft } : null));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save application notes.");
    } finally {
      setSavingId(null);
    }
  }

  async function handleDeleteCareer(id: string) {
    if (typeof window !== "undefined" && !window.confirm("Delete this career application permanently?")) {
      return;
    }
    setSavingId(id);
    setError(null);
    try {
      await deleteCareerSubmission(id);
      setCareers((prev) => prev.filter((c) => c.id !== id));
      if (selectedCareer?.id === id) setSelectedCareer(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete career application.");
    } finally {
      setSavingId(null);
    }
  }

  async function handleDownloadResume(item: CareerSubmission) {
    if (!item.resume_path) {
      setError("No uploaded resume file is stored for this submission.");
      return;
    }
    setDownloadingResumeId(item.id);
    setError(null);
    try {
      const signedUrl = await getResumeSignedUrl(item.resume_path);
      window.open(signedUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate resume download link.");
    } finally {
      setDownloadingResumeId(null);
    }
  }

  async function handleCopySql() {
    try {
      await navigator.clipboard.writeText(ADMIN_SCHEMA_SQL);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2000);
    } catch {
      setShowSqlHelp(true);
    }
  }

  async function handleSignOut() {
    await signOutAdmin();
    await navigate({ to: "/admin/login", replace: true });
  }

  if (checkingAuth) {
    return (
      <div className="sea-admin-shell">
        <div className="sea-admin-loading" role="status">
          Verifying admin session…
        </div>
      </div>
    );
  }

  if (!session) return null;

  const newContactsCount = contacts.filter((c) => c.status === "new").length;
  const newCareersCount = careers.filter((c) => c.status === "new").length;
  const needsDatabaseSetup = !session.schemaReady || missingContactTable || missingCareerTable;

  return (
    <div className="sea-admin-shell">
      <header className="sea-admin-topbar">
        <div className="sea-admin-topbar-left">
          <a href={getHomeUrl()} className="sea-admin-brand" aria-label="SEA home">
            <img src={logoColor} alt="SEA – Studio for Eclectic Architecture" />
          </a>
          <div>
            <h1>Admin Dashboard</h1>
            <p className="sea-admin-user-meta">
              <span className="sea-admin-role-pill">
                <ShieldCheck size={13} aria-hidden="true" />
                {ADMIN_ROLE_LABELS[session.role]}
              </span>
              <span>{session.email}</span>
            </p>
          </div>
        </div>

        <div className="sea-admin-topbar-actions">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void loadAll()}
            disabled={loadingData}
          >
            <RefreshCw size={15} aria-hidden="true" />
            Refresh
          </Button>
          <Button type="button" variant="outline" size="sm" asChild>
            <a href={getHomeUrl()}>
              <ExternalLink size={15} aria-hidden="true" />
              Public Site
            </a>
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => void handleSignOut()}>
            <LogOut size={15} aria-hidden="true" />
            Sign Out
          </Button>
        </div>
      </header>

      <main className="sea-admin-main">
        {needsDatabaseSetup && (
          <section className="sea-admin-setup-banner" aria-label="Lovable Cloud setup notice">
            <div>
              <h2>Lovable Cloud Database Setup Needed</h2>
              <p>
                Signed in as <strong>{session.email}</strong> ({ADMIN_ROLE_LABELS[session.role]}). Run
                the schema setup SQL in your Lovable Cloud SQL editor to create{" "}
                <code>contact_enquiries</code>, <code>career_applications</code>, <code>user_roles</code>,
                and the private <code>resumes</code> storage bucket.
              </p>
            </div>
            <div className="sea-admin-setup-actions">
              <Button type="button" variant="outline" size="sm" onClick={() => setShowSqlHelp((s) => !s)}>
                {showSqlHelp ? "Hide Setup SQL" : "View Setup SQL"}
              </Button>
              <Button type="button" size="sm" onClick={() => void handleCopySql()}>
                {copiedSql ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                {copiedSql ? "Copied SQL" : "Copy Setup SQL"}
              </Button>
            </div>
            {showSqlHelp && (
              <pre className="sea-admin-sql-pre">
                <code>{ADMIN_SCHEMA_SQL}</code>
              </pre>
            )}
          </section>
        )}

        {error && (
          <p className="sea-admin-alert sea-admin-alert--error" role="alert">
            {error}
          </p>
        )}

        <section className="sea-admin-stats" aria-label="Summary metrics">
          <article className="sea-admin-stat-card">
            <div className="sea-admin-stat-icon">
              <MessageSquare size={20} aria-hidden="true" />
            </div>
            <div>
              <span>Contact Enquiries</span>
              <strong>{contacts.length}</strong>
            </div>
          </article>
          <article className="sea-admin-stat-card">
            <div className="sea-admin-stat-icon sea-admin-stat-icon--accent">
              <Mail size={20} aria-hidden="true" />
            </div>
            <div>
              <span>New Enquiries</span>
              <strong>{newContactsCount}</strong>
            </div>
          </article>
          <article className="sea-admin-stat-card">
            <div className="sea-admin-stat-icon">
              <Briefcase size={20} aria-hidden="true" />
            </div>
            <div>
              <span>Career Applications</span>
              <strong>{careers.length}</strong>
            </div>
          </article>
          <article className="sea-admin-stat-card">
            <div className="sea-admin-stat-icon sea-admin-stat-icon--accent">
              <FileText size={20} aria-hidden="true" />
            </div>
            <div>
              <span>New Applications</span>
              <strong>{newCareersCount}</strong>
            </div>
          </article>
        </section>

        <div className="sea-admin-tabs" role="tablist" aria-label="Submission categories">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "contact"}
            className={`sea-admin-tab${activeTab === "contact" ? " is-active" : ""}`}
            onClick={() => setActiveTab("contact")}
          >
            <MessageSquare size={16} aria-hidden="true" />
            Contact Form Results ({contacts.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "careers"}
            className={`sea-admin-tab${activeTab === "careers" ? " is-active" : ""}`}
            onClick={() => setActiveTab("careers")}
          >
            <Briefcase size={16} aria-hidden="true" />
            Career Form Results ({careers.length})
          </button>
        </div>

        {activeTab === "contact" ? (
          <section className="sea-admin-panel" role="tabpanel" aria-label="Contact Form Results">
            <div className="sea-admin-toolbar">
              <div className="sea-admin-search">
                <Search size={16} aria-hidden="true" />
                <Input
                  type="search"
                  placeholder="Search enquiries by name, email, location, or type…"
                  value={contactSearch}
                  onChange={(e) => setContactSearch(e.target.value)}
                  aria-label="Search contact enquiries"
                />
              </div>
              <div className="sea-admin-filters">
                <select
                  aria-label="Filter contact enquiries by status"
                  value={contactStatusFilter}
                  onChange={(e) => setContactStatusFilter(e.target.value as "all" | ContactStatus)}
                >
                  <option value="all">All Statuses</option>
                  {CONTACT_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {CONTACT_STATUS_LABELS[st]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredContacts.length === 0 ? (
              <div className="sea-admin-empty">
                {loadingData
                  ? "Loading contact enquiries…"
                  : contacts.length === 0
                    ? "No contact enquiries recorded yet."
                    : "No contact enquiries match your current search or filter."}
              </div>
            ) : (
              <div className="sea-admin-table-wrap">
                <table className="sea-admin-table">
                  <thead>
                    <tr>
                      <th>Submitted</th>
                      <th>Client</th>
                      <th>Project Type &amp; Budget</th>
                      <th>Location</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredContacts.map((item) => (
                      <tr key={item.id}>
                        <td className="sea-admin-nowrap">{formatDateTime(item.created_at)}</td>
                        <td>
                          <strong>{item.name}</strong>
                          <div className="sea-admin-sub">{item.email}</div>
                          <div className="sea-admin-sub">{item.phone}</div>
                        </td>
                        <td>
                          <strong>{item.project_type}</strong>
                          <div className="sea-admin-sub">{item.budget}</div>
                        </td>
                        <td>{item.location}</td>
                        <td>
                          <select
                            aria-label={`Status for ${item.name}`}
                            className={`sea-admin-status sea-admin-status--${item.status}`}
                            value={item.status}
                            disabled={savingId === item.id}
                            onChange={(e) => void handleContactStatusChange(item.id, e.target.value as ContactStatus)}
                          >
                            {CONTACT_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {CONTACT_STATUS_LABELS[st]}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="sea-admin-row-actions">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedContact(item);
                              setContactNotesDraft(item.notes ?? "");
                            }}
                          >
                            <Eye size={14} aria-hidden="true" />
                            View
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Delete enquiry from ${item.name}`}
                            disabled={savingId === item.id}
                            onClick={() => void handleDeleteContact(item.id)}
                          >
                            <Trash2 size={15} />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ) : (
          <section className="sea-admin-panel" role="tabpanel" aria-label="Career Form Results">
            <div className="sea-admin-toolbar">
              <div className="sea-admin-search">
                <Search size={16} aria-hidden="true" />
                <Input
                  type="search"
                  placeholder="Search applicants by name, email, role, or city…"
                  value={careerSearch}
                  onChange={(e) => setCareerSearch(e.target.value)}
                  aria-label="Search career applications"
                />
              </div>
              <div className="sea-admin-filters">
                <select
                  aria-label="Filter career applications by role"
                  value={careerRoleFilter}
                  onChange={(e) => setCareerRoleFilter(e.target.value)}
                >
                  <option value="all">All Roles</option>
                  {careerRoles.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Filter career applications by status"
                  value={careerStatusFilter}
                  onChange={(e) => setCareerStatusFilter(e.target.value as "all" | CareerStatus)}
                >
                  <option value="all">All Statuses</option>
                  {CAREER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {CAREER_STATUS_LABELS[st]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredCareers.length === 0 ? (
              <div className="sea-admin-empty">
                {loadingData
                  ? "Loading career applications…"
                  : careers.length === 0
                    ? "No career applications recorded yet."
                    : "No career applications match your current search or filters."}
              </div>
            ) : (
              <div className="sea-admin-table-wrap">
                <table className="sea-admin-table">
                  <thead>
                    <tr>
                      <th>Applied</th>
                      <th>Candidate</th>
                      <th>Role &amp; Experience</th>
                      <th>City</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCareers.map((item) => {
                      const safePortfolio = sanitizeExternalHttpUrl(item.portfolio_url);
                      return (
                        <tr key={item.id}>
                          <td className="sea-admin-nowrap">{formatDateTime(item.created_at)}</td>
                          <td>
                            <strong>{item.full_name}</strong>
                            <div className="sea-admin-sub">{item.email}</div>
                            <div className="sea-admin-sub">{item.phone}</div>
                          </td>
                          <td>
                            <strong>{item.role_title}</strong>
                            <div className="sea-admin-sub">{item.experience}</div>
                            {safePortfolio && (
                              <div className="sea-admin-sub">
                                <a href={safePortfolio} target="_blank" rel="noopener noreferrer">
                                  Portfolio
                                </a>
                              </div>
                            )}
                          </td>
                          <td>{item.current_location}</td>
                          <td>
                            <select
                              aria-label={`Status for ${item.full_name}`}
                              className={`sea-admin-status sea-admin-status--${item.status}`}
                              value={item.status}
                              disabled={savingId === item.id}
                              onChange={(e) => void handleCareerStatusChange(item.id, e.target.value as CareerStatus)}
                            >
                              {CAREER_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {CAREER_STATUS_LABELS[st]}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="sea-admin-row-actions">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedCareer(item);
                                setCareerNotesDraft(item.notes ?? "");
                              }}
                            >
                              <Eye size={14} aria-hidden="true" />
                              View
                            </Button>
                            {item.resume_path && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                aria-label={`Download resume for ${item.full_name}`}
                                disabled={downloadingResumeId === item.id}
                                onClick={() => void handleDownloadResume(item)}
                              >
                                <Download size={14} aria-hidden="true" />
                                CV
                              </Button>
                            )}
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              aria-label={`Delete application from ${item.full_name}`}
                              disabled={savingId === item.id}
                              onClick={() => void handleDeleteCareer(item.id)}
                            >
                              <Trash2 size={15} />
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </main>

      {selectedContact && (
        <div
          className="sea-admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-detail-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedContact(null);
          }}
        >
          <div className="sea-admin-modal">
            <header className="sea-admin-modal-head">
              <div>
                <span className="sea-admin-modal-kicker">Contact Enquiry</span>
                <h2 id="contact-detail-title">{selectedContact.name}</h2>
              </div>
              <button
                type="button"
                className="sea-admin-modal-close"
                aria-label="Close enquiry details"
                onClick={() => setSelectedContact(null)}
              >
                <X size={18} />
              </button>
            </header>

            <div className="sea-admin-modal-body">
              <dl className="sea-admin-detail-grid">
                <div>
                  <dt>Email</dt>
                  <dd>
                    <a href={`mailto:${selectedContact.email}`}>
                      <Mail size={14} aria-hidden="true" />
                      {selectedContact.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt>Phone</dt>
                  <dd>
                    <a href={`tel:${selectedContact.phone.replace(/\s/g, "")}`}>
                      <Phone size={14} aria-hidden="true" />
                      {selectedContact.phone}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt>Project Location</dt>
                  <dd>
                    <MapPin size={14} aria-hidden="true" />
                    {selectedContact.location}
                  </dd>
                </div>
                <div>
                  <dt>Project Type &amp; Budget</dt>
                  <dd>
                    {selectedContact.project_type} · {selectedContact.budget}
                  </dd>
                </div>
              </dl>

              <div className="sea-admin-detail-block">
                <h3>Project Details</h3>
                <p>{selectedContact.message}</p>
              </div>

              <div className="sea-admin-detail-block">
                <label htmlFor="contact-detail-status">Status</label>
                <select
                  id="contact-detail-status"
                  value={selectedContact.status}
                  disabled={savingId === selectedContact.id}
                  onChange={(e) =>
                    void handleContactStatusChange(selectedContact.id, e.target.value as ContactStatus)
                  }
                >
                  {CONTACT_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {CONTACT_STATUS_LABELS[st]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sea-admin-detail-block">
                <label htmlFor="contact-detail-notes">Internal Notes</label>
                <Textarea
                  id="contact-detail-notes"
                  rows={3}
                  placeholder="Add follow-up notes…"
                  value={contactNotesDraft}
                  onChange={(e) => setContactNotesDraft(e.target.value)}
                />
                <div className="sea-admin-modal-footer">
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    disabled={savingId === selectedContact.id}
                    onClick={() => void handleDeleteContact(selectedContact.id)}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    Delete
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    disabled={savingId === selectedContact.id}
                    onClick={() => void handleSaveContactNotes()}
                  >
                    {savingId === selectedContact.id ? "Saving…" : "Save Notes"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedCareer && (
        <div
          className="sea-admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="career-detail-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedCareer(null);
          }}
        >
          <div className="sea-admin-modal">
            <header className="sea-admin-modal-head">
              <div>
                <span className="sea-admin-modal-kicker">Career Application</span>
                <h2 id="career-detail-title">{selectedCareer.full_name}</h2>
              </div>
              <button
                type="button"
                className="sea-admin-modal-close"
                aria-label="Close application details"
                onClick={() => setSelectedCareer(null)}
              >
                <X size={18} />
              </button>
            </header>

            <div className="sea-admin-modal-body">
              <dl className="sea-admin-detail-grid">
                <div>
                  <dt>Email</dt>
                  <dd>
                    <a href={`mailto:${selectedCareer.email}`}>
                      <Mail size={14} aria-hidden="true" />
                      {selectedCareer.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt>Phone</dt>
                  <dd>
                    <a href={`tel:${selectedCareer.phone.replace(/\s/g, "")}`}>
                      <Phone size={14} aria-hidden="true" />
                      {selectedCareer.phone}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt>Role &amp; Experience</dt>
                  <dd>
                    {selectedCareer.role_title} · {selectedCareer.experience}
                  </dd>
                </div>
                <div>
                  <dt>Location</dt>
                  <dd>
                    <MapPin size={14} aria-hidden="true" />
                    {selectedCareer.current_location}
                  </dd>
                </div>
                <div>
                  <dt>Portfolio</dt>
                  <dd>
                    {sanitizeExternalHttpUrl(selectedCareer.portfolio_url) ? (
                      <a
                        href={sanitizeExternalHttpUrl(selectedCareer.portfolio_url) ?? "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink size={14} aria-hidden="true" />
                        Open Portfolio
                      </a>
                    ) : (
                      selectedCareer.portfolio_url || "Not provided"
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Resume</dt>
                  <dd>
                    {selectedCareer.resume_file_name} ({formatResumeFileSize(selectedCareer.resume_file_size)})
                    {selectedCareer.resume_path && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="ml-2"
                        disabled={downloadingResumeId === selectedCareer.id}
                        onClick={() => void handleDownloadResume(selectedCareer)}
                      >
                        <Download size={14} aria-hidden="true" />
                        Download
                      </Button>
                    )}
                  </dd>
                </div>
              </dl>

              {selectedCareer.role_thought && (
                <div className="sea-admin-detail-block">
                  <h3>Role-Specific Response</h3>
                  <p>{selectedCareer.role_thought}</p>
                </div>
              )}

              {selectedCareer.philosophy_note && (
                <div className="sea-admin-detail-block">
                  <h3>Design Philosophy Note</h3>
                  <p>{selectedCareer.philosophy_note}</p>
                </div>
              )}

              <div className="sea-admin-detail-block">
                <label htmlFor="career-detail-status">Status</label>
                <select
                  id="career-detail-status"
                  value={selectedCareer.status}
                  disabled={savingId === selectedCareer.id}
                  onChange={(e) =>
                    void handleCareerStatusChange(selectedCareer.id, e.target.value as CareerStatus)
                  }
                >
                  {CAREER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {CAREER_STATUS_LABELS[st]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sea-admin-detail-block">
                <label htmlFor="career-detail-notes">Internal Notes</label>
                <Textarea
                  id="career-detail-notes"
                  rows={3}
                  placeholder="Add interview or review notes…"
                  value={careerNotesDraft}
                  onChange={(e) => setCareerNotesDraft(e.target.value)}
                />
                <div className="sea-admin-modal-footer">
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    disabled={savingId === selectedCareer.id}
                    onClick={() => void handleDeleteCareer(selectedCareer.id)}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    Delete
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    disabled={savingId === selectedCareer.id}
                    onClick={() => void handleSaveCareerNotes()}
                  >
                    {savingId === selectedCareer.id ? "Saving…" : "Save Notes"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
