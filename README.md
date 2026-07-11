# FamilyRoots Namibia

A family tree builder with a **configurable cultural-inheritance validation engine**
(seeded with Ovaherero eanda/oruzo rules) and a **targeted family messaging** feature.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. That's it — no environment variables or accounts needed
for this version; everything is stored in your browser's localStorage.

## Data model

Follows the Fact/Relationship pattern from
`FamilyRoots_Africa_Master_Architecture.md` (Section 4) instead of flat
fields on Person:

- **`Person`** holds identity, a primary photo, a media gallery, and a
  `facts: Fact[]` array — birth, death, occupation, biography, and every
  cultural trait (eanda, oruzo, ...) are all facts, not separate columns.
- **`Fact`** has an open-ended `type` string (not a fixed enum), so new
  kinds of facts — praise names, chieftaincy installations, initiation
  ceremonies — are addable as data, never a schema change. Traits use the
  convention `trait:<key>` (e.g. `trait:eanda`), so the same mechanism
  that lets you add a new fact type also lets you add a new cultural
  trait, with no special-casing anywhere in the code.
- **`Relationship`** is a first-class record between two people
  (`parent-child` or `partnership`), with its own `facts[]` for things
  like marriage date/type. This correctly models multiple marriages —
  each is its own record, not a slot on a person — and replaces the old
  `parents[]`/`spouses[]`/`children[]` arrays.

`lib/facts.ts` and `lib/relationships.ts` are the only places that know how
to read/derive from this shape (get a person's children, resolve a
union's mother/father, etc.) — components never touch `facts[]` or
`personIds` directly.

Note: localStorage keys were bumped to `:v2` for this migration, so
existing browser data from the previous flat-field version isn't read
back — you'll see the seed data fresh rather than a crash on load.

## What's actually implemented

- **Tree builder** — add father/mother/spouse/child/sibling from any person's profile
  panel; the tree redraws itself automatically (pure-CSS org-chart connectors, no
  charting library).
- **Photos tab** — a family-wide gallery. Upload a photo, attach it to any person
  with a caption/year, browse everyone's photos together or per person. Separate
  from the single profile-avatar photo you set when adding someone.
- **Stories tab** — short life-story entries attached to a person, shown as a
  chronological timeline across the whole family.
- **Configurable cultural rules** (`lib/cultureProfiles.ts`) — traits and their
  inheritance parent are data, not hardcoded logic. Ovaherero (eanda ← mother,
  oruzo ← father) ships as the default profile; a "no cultural rules" profile turns
  validation off entirely. Add a new profile by adding an entry to that file —
  nothing else in the codebase needs to change.
- **Validation engine** (`lib/validation.ts`) — when you add a child or sibling, it
  compares what you typed against what the active profile expects from the linked
  parent. Conflicts are a soft warning with **"Use suggested"** or **"Save anyway"** —
  never a hard block.
- **Targeted messaging** (`components/MessagesView.tsx`) — compose a message tagged
  by context (wedding, funeral, reunion, birth, general) and send it to the whole
  family, one person's descendants, everyone sharing a trait value (e.g. the same
  eanda), or a hand-picked list.
- **Seed data** — the Mariine family, as supplied, used as the reference dataset.

## What's simulated, not real (yet)

Be clear-eyed about this before treating it as "done":

- **No accounts, no auth, no multi-user.** Data lives in one browser's localStorage.
  Two people on two devices do not see the same tree.
- **Messages aren't delivered anywhere.** "Send" just logs the message and who it
  would have reached. No email/SMS/push happens.
- **No photo storage backend.** Photos are embedded as base64 data URLs in
  localStorage, which is fine for a couple of small images and will hit browser
  storage limits fast with a real family album.
- **No tests, no CI, no deployment config.**

## The real next step: Supabase

Every data operation in this app goes through **one file**,
`lib/useFamilyStore.ts` — components never touch localStorage directly. That's
deliberate: swapping this hook's internals for Supabase-backed reads/writes
(Postgres tables for `people`, `messages`, `culture_profiles`, `culture_traits`,
plus Supabase Auth and Storage for photos) means the components above it don't
change. That's the natural Phase 2, in this order:

1. `families`, `people`, `culture_profiles` + `culture_traits`, `messages` tables
   in Postgres, mirroring the shapes in `lib/types.ts`.
2. Supabase Auth (email + Google) gating access per family.
3. Supabase Storage for photos instead of base64-in-localStorage.
4. Real message delivery — Resend/SendGrid for email, or a push provider —
   triggered from a Postgres function or edge function when a message is sent.

## Project structure

```
src/
  app/            Next.js App Router pages, layout, global styles
  components/     Header, FamilyTree, PersonCard, ProfilePanel, MessagesView,
                  PhotosView, StoriesView, TraitBadges
  lib/            types (Fact/Relationship model), facts (read/write helpers),
                  relationships (derive parents/children/descendants/roots),
                  cultureProfiles (config), validation engine,
                  useFamilyStore (the data-access boundary), seed data
public/           static assets (empty for now)
```
