# Admin panel roadmap (started 12 Dec 2026)

Read this file first. Follow it phase by phase. After each phase: tick items, fill in "Done notes", update "Current state".

## Current state
- **Phase:** 1 done. Next: Phase 2 (new menu)
- **Live demo:** https://ntc-v2.me-talhajubair.workers.dev/admin.html (sign in: "Continue with my NTC account")
- **Last deployed commit:** beb7598 (Phase 1)

## Rules (from Talha)
- Never remove or silently delete anything. Every current admin page stays; it can only be moved or grouped. Ask first before removing.
- Keep the site's look (dark, green accent, same fonts). Match the vibe; no generic "AI" look.
- Easy for admins, responsive (phone + laptop), error free.
- Every phase: test (desktop 1440 + phone 390), deploy, push, update this file.
- Never touch the team's repo, site or database. Never type passwords.

## Where things live
- `web/admin.html`: loads the scripts below.
- `web/src/js/admin/adminops.js`: shell, sidebar menu (`groups=[...]` in `panel()`), Overview, Participants, Payments, Segments, Volunteers, CAs, Event setup, Site controls, Cyber Pass, Admin access, Audit.
- `web/src/js/admin/admin-extras.js`: CMS hook, Notifications, Support, Gate pass, Check-in, Walk-ins, Bulk, Duplicates, Controls, Judging, Certificates, Trash, Security, Typing rankings.
- `web/src/js/admin/admin-cms.js`: Website CMS tabs.
- `web/src/js/admin/admin-v2.js`: brand, menu search, phone table labels, account sign-in, install button.
- `web/src/styles/admin.css`: all admin styles.
- Database: Supabase `irdffoyzzjhhbbgbyoqn`. Migrations in `supabase/v2-NN-*.sql`.
- Deploy: copy `web/` (minus `web/supabase`) to the scratchpad `cfdeploy/`, then `wrangler deploy` from `cfproj/` (see HOSTING.md).

## Inspection findings (12 Dec)
Bugs: Duplicates page DB error; phone menu cut off on the left; empty tables squeezed on phone; Event setup blank when empty; Overview counts the admin's own account as a participant; Cyber Pass heading fixed at ৳250; teaser link reset to the old Facebook link; almost no "Are you sure?" on risky actions.
Menu: 24 items in 5 groups, needs scrolling, related pages scattered, names inconsistent.

## Phase 1: Bug fixes
- [x] 1.1 Duplicates page: fix `admin_duplicates` "column reference id is ambiguous"
- [x] 1.2 Phone menu drawer: checked, not a bug (the earlier screenshot was taken mid-slide)
- [x] 1.3 Empty tables on phone: "No records to show" squeezed
- [x] 1.4 Event setup: friendly empty state with "Add segment"
- [x] 1.5 Overview: participants = accounts with at least one registration; show sign-ups separately
- [x] 1.6 Cyber Pass heading shows the real price
- [ ] 1.7 Teaser link: waiting for Talha's YouTube link (set it in Site controls)

## Phase 2: New menu (24 items become 9)
Each new item is one page with tabs inside. All current pages kept.
- [ ] 2.1 Dashboard: Overview
- [ ] 2.2 Participants: Directory · Teams & bans · Duplicates & schools
- [ ] 2.3 Payments: Payment queue · Promo codes · Refunds · Cyber Pass
- [ ] 2.4 Competitions: Segments · Marks & results · Judging locks · Typing rankings · Certificates
- [ ] 2.5 Applications: Volunteers · Campus Ambassadors
- [ ] 2.6 Event day: QR scanner · Check-in desk · Walk-ins
- [ ] 2.7 Website: Switches & dates · Page content · Notifications
- [ ] 2.8 Support inbox (own item, unread badge)
- [ ] 2.9 System: Admin access · Security · Audit log · Trash · Bulk tools & backup
- [ ] 2.10 Roles still only see their own items/tabs; badges move to the new items; menu search still finds every tab; last tab remembered
- [ ] 2.11 Sidebar: install button + name/role move into a small account menu; menu fits without scrolling

## Phase 3: Dashboard
- [ ] 3.1 "Needs attention" row: pending payments, volunteers, CAs, open support tickets (click to open)
- [ ] 3.2 Remove the "6 DIGIT PARTICIPANT ID" chip; tidy the welcome card; quick actions (Scan passes, Add segment, Site switches)
- [ ] 3.3 Heading + "View participants" button aligned

## Phase 4: Page design system
- [ ] 4.1 One page header style (title, short line, actions on the right) on every page/tab
- [ ] 4.2 Site controls split into sections: Registration & dates · What the public sees · Announcement · Maintenance · Payment details; sticky Save bar
- [ ] 4.3 Website CMS: proper heading; "Add item" on the right, not wrapping
- [ ] 4.4 Same buttons, spacing, cards and tables everywhere; consistent names ("Typing rankings", no "desk/manager" mix)
- [ ] 4.5 Top bar: "Live data" becomes a real "Updated x min ago" with Refresh

## Phase 5: Safety and empty states
- [ ] 5.1 "Are you sure?" on reject, revoke, delete, ban, bulk actions
- [ ] 5.2 Every empty table/page: short friendly message + main action button

## Phase 6: Phone pass and final check
- [ ] 6.1 Every page at 390 px: no sideways scroll, tabs scroll sideways, buttons reachable
- [ ] 6.2 Full click-through of all pages with zero console errors
- [ ] 6.3 Update ROADMAP.md, What's new entry, memory

## Open decisions (ask Talha, do not guess)
- D1 Admin sign-in: keep both (username/password accounts + NTC account), or NTC account only? Until answered: keep both.
- D2 Tools Talha won't use (CSV import, walk-ins…): until answered, keep all, placed inside System/Event day.
- D3 YouTube teaser link.

## Done notes
(newest first)
- 12 Dec, Phase 1: v2-18 migration fixes admin_duplicates (qualified columns). adminops.js: emptyState() helper, Event setup empty state, Overview participants = accounts with a registration, Cyber Pass heading follows price. admin.css: .admin-empty, phone empty-table fix. Tested live in Chrome (desktop + phone), 0 errors. 1.7 still waits for the YouTube link; "Are you sure?" moved to Phase 5.
