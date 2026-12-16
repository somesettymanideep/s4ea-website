# Secure SEA admin panel

## Goal
Deliver the staff-only admin experience, starting with `/admin/login`, without changing the public website’s existing pages.

## User-facing work
1. Add email/password login, recovery, and a password-reset page; keep public staff sign-up disabled.
2. Provide an admin dashboard with protected contact enquiries and career applications, search/filter, full submission details, and private resume access.
3. Add staff-user management for profile updates, role changes, invitations, and removal of access; enforce permissions for each action.
4. Connect the public Contact and Careers forms to save their existing validated fields. Keep the current resume rules and private 5 MB document bucket until the missing Careers Form Guidelines are provided.

## Secure data and access
- Store staff names and phone numbers in profiles; keep `super_admin`, `admin`, `manager`, and `viewer` roles in a separate protected role table.
- Enforce authorization in both the admin pages and every server action. Apply row-level security and explicit table grants; keep resumes private and issue access only after a server-side role check.
- Record sensitive staff and submission actions in an activity history, consistent with the supplied admin requirements.
- Never place the supplied password in app code or files.

## Technical approach
- Use TanStack Start routes for `/admin/login`, `/reset-password`, and protected `/admin` pages.
- Use authenticated server functions for staff operations; validate public Contact/Careers intake on the server and keep applicant documents in the existing private bucket.
- Apply database changes through Lovable Cloud migrations, with explicit grants and RLS policies for every new public table.
- Verify access denial for signed-out and underprivileged users, submission persistence, private resume access, staff role changes/removal, and desktop/mobile layouts.

## Waiting on one detail
- Confirm which supplied email receives the first Super Admin account. First-account activation will wait; the login and data-management work does not depend on that choice.