# InviteCraft Growth & Product Implementation

## Purpose

This document records the agreed product-growth work so the team can quickly understand what is being built, why it matters, and how each release will be verified.

## Implementation status

### Completed in the first slice

- Added consent-gated GA4 page and funnel events using the securely stored frontend Measurement ID
- Added privacy-safe built-in event dispatch from the frontend
- Added `/api/growth-events` with allow-listed event names and parameters
- Added idempotent event storage keyed by event ID plus database indexes
- Instrumented landing views, template starts, editor starts, saves, downloads, shares, public invite views, and RSVP submissions
- Kept the preview root `/` and GitHub Pages `/InviteGenerator/` routes working
- Added seven audience landing routes for Indian wedding, Telugu, Tamil, Hindi, Nikah, broad celebrations, and wedding professionals
- Added a no-signup Quick Start flow with names, date, venue, language, function, live preview, and direct draft-editor navigation
- Added case-insensitive Nikah style filtering for SEO landing-page links
- Added Wedding Weekend defaults for Save the Date, Haldi, Mehendi, Sangeet, Wedding, and Reception
- Added public event-specific links using `?event=` and filtered public wedding timelines
- Added professional client workspaces with invitation attachment, soft archive, and client review links
- Added a client review page and Dashboard entry point for professional workflows

### Pending environment setup

- Google Ads conversion tracking is **NOT CONFIGURED**: the required Google Ads conversion tools are not available in this environment, so no conversion ID, label, tag, or mock event was invented
- Built-in event delivery, real workspace creation, real public event links, sign-in, saves, and RSVPs cannot be verified live until the platform restores the protected frontend backend URL and backend runtime values
- The backend requires protected `MONGO_URL` and `DB_NAME` values; `JWT_SECRET` has been securely added, but do not hardcode any runtime value
- The frontend test used a **MOCKED public invitation fixture** for event filtering because the backend runtime was unavailable; the app itself does not mock this flow


## Current product baseline

InviteCraft already has:

- A strong premium visual identity
- 95 invitation templates with occasion, language, and style filters
- South Indian, North Indian, devotional, Nikah, wedding-function, birthday, baby shower, anniversary, housewarming, and corporate templates
- No-signup draft creation before account creation
- PNG, JPG, and PDF export
- WhatsApp/share links and RSVP collection
- Premium wedding websites with events, countdown, venue, gallery, music, sealed-envelope, and reveal experiences
- AI wording support
- Guest management and RSVP analytics

## Agreed first release scope

The first release combines two goals:

1. **Audience growth foundation**
2. **Faster invitation creation**

The first release will support three acquisition audiences through separate entry points while keeping one shared editor and invitation data model:

- Indian wedding families
- All celebration types
- Wedding professionals such as planners, photographers, and invitation designers

The strongest positioning remains Indian wedding families first. The other audiences should receive focused landing pages and messaging without diluting the wedding experience.

## Release 1: Growth and activation foundation

### A. Segmented acquisition pages

Create focused landing pages for:

- Indian wedding invitations
- Telugu wedding invitations
- Tamil wedding invitations
- Hindi wedding invitations
- South Indian wedding invitations
- Nikah invitations
- Haldi, Mehendi, Sangeet, engagement, wedding, and reception invitations
- Birthday, baby shower, anniversary, housewarming, and corporate invitations
- Wedding planner and professional invitation workflows

Each page should include:

- A clear audience-specific headline
- Relevant templates only
- Native language and cultural context where applicable
- A live sample invitation
- A direct customize button
- SEO title, description, canonical URL, Open Graph image, and structured data

### B. Faster creation flow

Make the first successful invitation possible in a few minutes:

1. Visitor chooses a relevant template
2. Visitor enters names, date, venue, and language
3. Visitor sees a live preview immediately
4. Visitor signs up only when saving, sharing, or downloading
5. Visitor receives a public share link and RSVP page

The existing no-signup draft behavior should remain intact.

### C. Template detail and viral loop

Every template should have a shareable detail view with:

- Large preview
- Occasion and language labels
- Example wording
- `Use this design` CTA
- `Create an invitation like this` CTA on public invitations
- Optional InviteCraft attribution on free public pages
- Open Graph preview image for WhatsApp and social sharing

### D. Built-in funnel tracking

The product should record privacy-safe, allow-listed events in the application database. No invitation text, guest names, emails, phone numbers, raw invitation IDs, or full share URLs should be sent to analytics.

Initial events:

| Event | When it fires | Safe parameters |
| --- | --- | --- |
| `landing_page_view` | A marketing page is viewed | `source`, `audience` |
| `template_view` | A template detail or card is opened | `template_category`, `language` |
| `editor_start` | The editor is opened for the first time | `source` |
| `invitation_save` | An invitation save succeeds | `status` |
| `invitation_download` | PNG, JPG, or PDF export succeeds | `file_type` |
| `invitation_share` | A share action succeeds | `share_method` |
| `public_invite_view` | A public invitation is opened | `source` |
| `rsvp_submit` | An RSVP is accepted by the API | `status` |

Events must be idempotent and allow-listed. Repeated requests with the same event ID must not create duplicate records.

### E. Google measurement

The user selected Google Analytics and Google Ads in addition to built-in tracking.

Required values before implementation:

- GA4 Measurement ID
- GA4 Measurement Protocol API secret, if server-side GA4 events are enabled
- Google Ads conversion ID
- Google Ads RSVP conversion label

These must be supplied through the secure secrets flow, never committed to the repository or pasted into source files. The API secret must remain server-side.

Use either a direct Google Ads RSVP conversion or an imported GA4 conversion as the primary Ads conversion, not both for the same RSVP.

## Release 2: Wedding differentiation

- Wedding Weekend Website with Save the Date, Haldi, Mehendi, Sangeet, Wedding, and Reception sections
- Event-specific RSVP and guest counts
- Meal preferences, travel, accommodation, and reminder messages
- Family collaboration for parents, siblings, and planners
- Regional-language AI wording with formal, modern, devotional, and family-specific tones
- Better mobile editor and one-tap WhatsApp sharing

## Release 3: Revenue and professional workflows

Potential models to validate:

### Free plus paid upgrades

Free invitations can include a limited template set and InviteCraft attribution. Paid upgrades can include premium templates, no branding, advanced RSVP, wedding websites, music, gallery, video, and custom domains.

### One-time event packages

Prefer testing event-based pricing before subscriptions:

- Premium invitation package
- Wedding website package
- Full wedding-weekend package

### Professional plan

For planners, photographers, and invitation designers:

- Multiple client events
- Client collaboration
- Reusable designs
- Bulk guest management
- Professional branding
- Optional white-label output

### Print and video add-ons

Later, connect digital designs to print fulfillment or vertical video invitations for WhatsApp Status, Instagram Stories, and Reels.

## Funnel to measure

1. Marketing page view
2. Template view
3. Editor start
4. Draft completion
5. Account creation
6. Invitation save
7. Download or share
8. Public invitation view
9. RSVP submission
10. `Create an invitation like this` referral click

The most important growth metric is the number of new visitors arriving through a shared public invitation.

## Acceptance criteria for Release 1

- Each segment has a relevant entry page or route
- A visitor can reach a relevant template in one click
- A visitor can start editing without signing up
- The first preview is visible before account creation
- Save, download, share, and RSVP success events are recorded once each
- Analytics payloads contain no personal invitation or guest data
- Both preview root routing and the GitHub Pages `/InviteGenerator/` path continue to work
- Mobile layouts are usable for templates, editor, sharing, and RSVP submission
- Google measurement is disabled until the required identifiers are securely configured

## Verification plan

### UI

- Test each acquisition page on desktop and mobile
- Test template filtering and direct template CTAs
- Test the no-signup draft path
- Test save, download, share, and RSVP success states
- Test public invitation referral CTA

### Backend

- Test allow-listed event validation
- Test duplicate event IDs are idempotent
- Test unauthenticated/public events are rate-limited as appropriate
- Test Google server-side events never expose API secrets

### Reporting

- Compare conversion by audience page, language, occasion, and source
- Review the first funnel drop-off before adding more features
- Use public invitation referrals to measure organic growth

## Deferred until credentials are available

- Google Analytics 4 tag and events
- Google Ads RSVP conversion
- Server-side GA4 Measurement Protocol events

Until those values are securely configured, built-in funnel tracking is the source of truth.

## Phase: Designs, free images and Instagram (Dec 2026)

### Templates — new "Collections" tab (`/templates?type=collections&collection=…&look=…`)
- 23 new templates in `frontend/src/lib/templates.js` (`colTemplate`, `COLLECTIONS`, `LOOKS`).
- Regional weddings (7): Bengali Alpona, Marathi Paithani, Punjabi Phulkari, Gujarati Bandhani, Kerala Kasavu, Mysore Silk, Olive Editorial. These also show as style chips on the Wedding tab.
- Celebrations (10): Diwali Lantern Night, Diya Glow Lakshmi Pooja, Cap Toss Graduation, Laurel Graduation, Riso Party Pop, Sprinkle Confetti, Candlelit Supper, Rose Wall Vow Renewal, Blush Watercolour Shower, Marigold Griha Pravesh.
- Professional (6): Launch Night, Keynote Summit, Client Appreciation Dinner, Planner Bridal Showcase, Photographer Album Reveal, Wedding Vendor Expo.
- New event types: Festivals, Graduation.
- Looks: Editorial, Illustrated, Photo, Playful, Motion. Motion templates use animated effects and envelopes.
- New illustrated artwork is in `frontend/public/backgrounds/collections/` (9 JPGs, about 1.7 MB in total).

### Free images
- Stock picker now has a **Free library | Live search** switch.
- The curated library has 10 themed groups: deity art, regional art, illustrated, temples, florals, diyas and lights, textures, party, venues and stages, and graduation. It uses Unsplash photos plus app artwork, needs no key and shows a credit line.
- Live search uses the existing backend and works with PIXABAY_API_KEY or PEXELS_API_KEY. **No key is configured yet**: Pexels has paused new keys. Until a key is added, the picker shows the free library with a notice.

### Instagram
- Editor Export menu and Share dialog can now create:
  - **Story / Status image (9:16)**: a 1080×1920 PNG.
  - **Story / Status video**: a 6-second animated MP4 or WebM recorded in the browser. See `frontend/src/lib/storyExport.js`.
- `/instagram-kit`, linked as "Instagram kit" in the signed-in nav:
  - 2 Stories and 2 feed posts (1080×1350), downloadable as PNG.
  - 6 captions, 4 hashtag sets and a 14-day launch plan.
  - A UTM-tracked bio link.

### Still blocked
- Google Ads RSVP conversion: needs the Google Ads capability plus a real conversion ID and label.
- Backend runtime: MONGO_URL, DB_NAME and REACT_APP_BACKEND_URL are still not injected by the platform.

## Phase: Instagram Reel export + premium designer collection (Dec 2026)

### Reel export (`frontend/src/lib/reelExport.js`)
- A 30-second 1080×1920 video, recorded in the browser with MediaRecorder and saved as MP4 or WebM.
- Scenes, in order:
  1. Intro: names and invocation.
  2. Envelope opens: seal fades, flap swings, card rises.
  3. Card reveal with a slow zoom.
  4. One screen each for date, venue and events (or message).
  5. Call to action: "Link in bio · RSVP".
- Music: the invitation's own `music_url` is mixed in with fades. If it can't be loaded (for example a preset hosted without cross-origin access), a soft generated melody is used instead.
- Works for classic cards (uses a card snapshot) and premium sites (uses the hero image and website text).
- Where to find it:
  - Classic cards: Editor → Export → "Instagram Reel · 30s with music".
  - Premium sites: a "Reel" button in the preview toolbar.
  - Both: the Share dialog.
- A progress bar is shown while recording.

### Premium designs (`components/premium/designs/collection.jsx`)
| Design | Theme | Opener | Highlights |
|---|---|---|---|
| Watercolour Garden | Lilac & Peach | Envelope | Arched hero art that sways, pastel arch event cards, arch photos |
| Palace Night | Midnight Navy & Gold | Curtain | Dark site, twinkling stars, jharokha arch frame, flickering lantern events |
| Editorial | Newsprint & Vermilion | Scroll | Magazine masthead, giant Bodoni names, black-and-white photos, numbered programme, two-column story |
| Temple Jasmine & Brass | Brass, Leaf & Kumkum | Temple doors | Jasmine garland band, brass frame, flickering lamp, lamp timeline |
| Boho Terracotta | Terracotta & Sand | Envelope | Arch hero with drift, overlapping card, tall arch event cards, staggered arch gallery |

- The five designs can be picked in the premium editor's design list and each has its own starter template.
- New artwork is in `public/backgrounds/premium/`.
