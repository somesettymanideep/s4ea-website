# SEA Admin Panel

## Goal
Build the staff-only admin panel described in the uploaded SRS, using SEA's restrained editorial identity and keeping the public website experience intact.

## Scope
- Add staff login and password recovery with public sign-up disabled; protect every admin page and every data-changing server action.
- Enforce Super Admin, Admin/Manager, and read-only Viewer permissions on both the screen and server.
- Add dashboard summaries, recent activity, enquiry/application queues, record details, status history, internal notes, assignment, filtering, and permitted exports.
- Add Super Admin user management, activity history, and first-account setup for `manideep723@gmail.com` without hardcoded passwords or public account creation.
- Save the existing Contact form submissions for staff review. Reuse the current Careers application fields and validation until the separate Careers Form Guidelines PDF is supplied; keep applicant files private.
- Test role boundaries, persistence, protected file access, and desktop/mobile admin screens.

## Delivery order
1. Establish profiles and role-based access, secure admin routes/actions, and the staff login shell.
2. Connect public Contact and current Careers forms to server-validated storage; add private CV/portfolio uploads.
3. Build the dashboard, enquiry and career queues/detail screens, user management, audit history, and role-aware actions.
4. Verify persistence and authorization end to end; retain existing public form rules where the SRS has open questions.

## Open requirements and limits
- The profile-data question is open. The PDF requires staff names and optional phone numbers; the proposed profile stores those fields, while roles remain in a separate protected table.
- The Careers Form Guidelines PDF is still missing, so do not replace the current public form's fields, required values, or 5 MB PDF/DOC/DOCX resume rules until supplied.
- Email delivery, malware scanning, retention duration, and two-factor authentication are not configured or confirmed. Do not claim these features work; use existing safe email-draft behavior where outbound email is unavailable.

## Technical details
- Use Lovable Cloud tables with explicit grants, RLS, and role checks; use authenticated server functions for private operations and the generated admin client only inside verified server handlers.
- Keep profile fields separate from roles. Seed no privileged account through a public signup flow; provision the first Super Admin through a controlled server-side setup path.
- Store applicant documents in a private bucket with role-checked downloads. Public submissions must be validated on the server and never expose private applicant data.