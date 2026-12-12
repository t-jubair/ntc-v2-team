# Admin panel: what was added, changed and removed

Plain list of every visible change to the admin panel, phase by phase, so nothing disappears without a record.
Newest phase first. "Removed" is always listed, even when empty.

---

## Phase 4B: inside-page redesign, v2.11.0 (12 Dec 2026)

Checked by recording every button, field and dropdown choice on all 27 pages before, and comparing after.

### Removed
- Nothing. No button, field or choice was lost on any page.

### Added
- **Audit log:** "Change" column now lists each changed field as before → after (old in red, new in green), plus a "Show full data" toggle with the complete raw record. Action shows Added / Changed / Deleted tags.
- **Notifications:** a live line under the filters saying who will receive the message (one participant, everyone matching the filters, or everyone).
- **Marks & results:** guidance box before a segment is chosen ("Pick a segment to start" / "No segments yet").
- **Teams & bans:** match count next to the search box; "Banned" tag on banned people.
- **Security:** an explanation list (who is signed out, nothing is deleted, hold to confirm).
- **Certificates:** a count in the "Issued certificates" heading; short hints under Record type and Segment.

### Changed (layout only, same actions)
- **Admin accounts:** form in a labelled card (Username, Password, Role, Account active); role choices show plain names, e.g. "Finance Admin (payments)", with the same saved values; table shows Active/Off tags and plain role names.
- **Security:** the full-width red bar is now a "Sign out every admin" danger card with a normal-size button.
- **Judging locks:** labelled Segment dropdown, a status chip (green when open, amber when frozen) and a normal-size hold button, all in one card.
- **Certificates:** issue form in a two-column labelled card.
- **Notifications:** two cards side by side, "Who gets it" and "Message".
- **Bulk tools:** "CSV import preview" and "Bulk registration review" are labelled cards; the loose checkbox is now a "Select all pending in segment" switch.
- **Cyber Pass:** settings in a "Pass settings" card.
- **Duplicates:** the institution name fixer is a labelled two-column card.
- **Check-in desk:** search and scan buttons inside a "Find a participant" card.
- **Volunteers:** "Find applications" and "Check a volunteer pass" as two side-by-side cards.
- **Participant directory:** full-width search box; Export CSV moved to the top right.
- **Teams & bans:** full-width search, person cards with ID chip, name and contact line.
- On phones, all two-column layouts stack into one column.

---

## Version label, v2.10.0 (12 Dec 2026)

### Removed
- Nothing. (The version history list moved from `data.js` to a new shared file `changelog.js`; same content plus two new entries.)

### Added
- Admin sidebar (above your account): "Version 2.10.0 · Updated 12 Dec 2026, 3:05 PM". Click it to see What's new.
- Admin sign-in page: the same version line under "Back to the public site".
- What's new window in the admin with the full update history (same list as the public site footer).
- "New version 2.x is live: Reload now / Later" bar when a newer version goes live while the admin is open.
- Two new entries in the history: 2.9.0 (teaser reels, new admin menu, sign-in page, dashboard) and 2.10.0 (Phase 4 + this label).

### Changed
- Public footer now shows v2.10.0 (it reads the same list).

---

## Phase 4: page design system (12 Dec 2026)

**Checked:** before starting, every button, switch and field on all 27 admin pages was recorded. After the changes the same check was run again:
nothing is missing on any page. The only extra control is the new "Discard changes" button on Site controls.

### Removed
- Nothing.
- The top-bar label "Live data" was **replaced** (not removed) by "Updated just now / Updated x min ago" (see Changed).

### Added
- **Site controls:** short explanation under every switch (for example "Visitors only see the 'We'll be back soon' page").
- **Site controls:** shortcut chips at the top to jump to each section.
- **Site controls:** a save bar that stays at the bottom of the screen. It says "All changes saved" or "Unsaved changes".
- **Site controls:** a new **Discard changes** button (appears only when something has been changed).
- **Site controls:** an orange warning at the top when Maintenance mode is switched on.
- **Page content:** a page heading ("Public website content") with a short line that changes per type (Schedule, Sponsors, FAQs, Notices & downloads, Segment details, Team/contact/venue).
- **Page content:** opening Add item or Edit now scrolls the form into view.
- **Short description lines** under the headings of five pages that had none: Judging, Walk-in roster, Support inbox, Trash, Bulk tools.
- **Top bar:** the freshness label turns orange after 10 minutes, as a hint to press Refresh. Hovering shows the exact load time.

### Changed
- **Site controls** are grouped into five sections. All 13 switches and 12 fields are still there, with the same names, so saving works exactly as before:
  - *Registration & dates:* Master registrations open, Volunteer applications open, Campus Ambassador applications open, "Notify me" sign-ups open, Registration opens, Registration deadline, Event start, Event end.
  - *What the public sees:* Public results visible, Show schedule page, Show sponsors section, Show FAQs, Show gallery, Show notices, Show certificate verification, Homepage teaser link.
  - *Announcement:* Announcement banner enabled, Announcement text, Announcement link URL.
  - *Maintenance:* Maintenance mode, Maintenance message.
  - *Payment details:* bKash number, Nagad number, Rocket number, Payment instructions.
- **One heading style on every page:** title and short line on the left, the page's buttons on the right (they stack on phones). Before, some pages put the line next to the title and some buttons sat below.
- **Page content:** "Add item" / "Edit team/footer details" moved from its own row to the right of the heading.
- **Payment queue:** the heading now comes first and the revenue cards sit under it (they were above the heading).
- **Top bar:** "Live data" → "Updated just now", then "Updated 3 min ago", and so on. Refresh is unchanged.
- **Form buttons** no longer stretch the full width on laptops (for example "Save validated rows" on Bulk tools). On phones they are still full width.
- **Page titles** in the top bar now match the menu names:
  - Segments and results → Marks and results
  - Event setup → Segment setup
  - Global site controls → Site switches and dates
  - Public website content → Page content
  - Fast Typing Rankings → Fast typing rankings
  - Certificate manager → Certificates
  - Cyber Pass management → Cyber Pass
  - Participant controls and teams → Teams, suspensions and bans

### Fixed (bug that existed before Phase 4)
- **Page content: Add item, Edit and the Team/contact/venue form did not open at all** (a script error). Now all six content types open their form with every field. Saving logic was not touched.

---

## Phase 3: dashboard (12 Dec 2026)

### Removed
- The decorative "6 DIGIT PARTICIPANT ID" chip on the welcome card (it was not a button and did nothing). Its place is taken by the event countdown.

### Added
- Greeting in Dhaka time ("Good afternoon").
- Status chips: registration, volunteer applications, CA applications, results, and a warning when maintenance is on. They open Site switches.
- Countdown to the event ("54 days to go"; "Live" during, "Done" after).
- "Needs attention": payments to verify, volunteer applications, CA applications, open support tickets.
- "Quick actions": check-in desk, add segment, site switches, send notification, walk-in roster.
- Friendly "No registrations yet" box instead of an empty table.

### Changed
- "Open Gate Pass QR Scanner" button moved from the welcome card into Quick actions ("Open gate pass scanner").
- The six number cards: same numbers, now 3 per row and clickable.
- "View participants" lined up on the right of its heading.

---

## Phase 2B: sign-in page (12 Dec 2026)

### Removed
- Nothing. Both sign-in methods (NTC account and organizer username/password) kept.

### Added
- Brand panel (logo, dates, venue, club logos), Show/Hide password, Caps Lock warning, "Back to the public site" link.

---

## Phase 2: menu (12 Dec 2026)

### Removed
- Nothing. All 24 old menu pages still exist.

### Changed
- 24 menu items grouped into 9 sections with tabs along the top of each page.
- Payments split into tabs: Payment queue, Promo codes, Refunds, Cyber Pass.
- Install app and Lock panel moved into the account menu at the bottom of the sidebar.

### Added
- Waiting-count badges, page search, remembers the last tab per section.

---

## Phase 1: bug fixes (12 Dec 2026)

### Removed
- Nothing.

### Fixed
- Duplicates page error, Overview participant count, Cyber Pass heading price, empty-state boxes, phone tables.
