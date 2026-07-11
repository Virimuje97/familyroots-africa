# FamilyRoots Africa — Master Architecture & Research Specification

*Prepared as a north-star reference document. Last updated July 2026.*

---

## 0. How to read this document

You asked for the complete vision defined up front so nothing needs a major
redesign later. That's the right instinct, and it's achievable — but not the
way the original spec framed it. Section 3 explains why, with research to
back it up. Everything else in your spec (the culture-aware philosophy, the
research areas, the world-genealogy ambitions) is sound and is preserved
here. Read Section 3 before anything else; it's the one place I'm pushing
back rather than just formalizing what you wrote.

---

## 1. Competitive Research

### 1.1 The major commercial platforms

| Platform | Genuine strength | Real weakness |
|---|---|---|
| **Ancestry** | Largest US/UK/Canada/Australia record set; DNA tightly integrated with tree-building | Weak outside English-speaking migration countries; won't import DNA from other companies; African record coverage is described by reviewers as essentially absent |
| **MyHeritage** | Best non-English record coverage (Scandinavia, Central/Eastern Europe); 42 languages; strong photo tools (colorization, Deep Nostalgia) | Pricey; "nothing really unique" beyond the photo features per independent reviews; Africa and Asia explicitly called out as underserved by every comparison source found |
| **FamilySearch** | Free, forever; single global shared tree; the largest and most geographically diverse record collection (~200 countries); actively runs a program recording African oral genealogies on-site with village storytellers | One shared tree means one person's "correction" changes what everyone sees — a real data-integrity problem with no per-user authority model |
| **Findmypast** | Deepest UK/Irish parish-record history | Narrow geographic focus; trees aren't searchable by other users |
| **Gramps** (open source) | The most genealogically rigorous *data model* of any tool researched — event-based, citation-first, handles multi-person events and complex sources properly | Steep learning curve, dated UI, reviewers report crashes on large files; not aimed at non-technical users |
| **WikiTree / Geni** | Collaborative single global tree with duplicate-merging; good for connecting distant relatives | Same shared-tree authority problem as FamilySearch; profile-merge conflicts are a known pain point |
| **RootsMagic / Legacy Family Tree** | Desktop-first, one-time purchase, full local data ownership, strong GEDCOM fidelity | Web/mobile experience is an afterthought; not built for family collaboration |

**The pattern that matters most for you:** every single comparison source,
independently, calls out Africa as the weakest-covered region across *all*
of them. That's not a gap you're imagining — it's the actual market
opening. Nobody has solved this.

### 1.2 A direct competitor already exists

Worth knowing before going further: a platform called **Ancestral Lineage**
is already positioned almost exactly where you're aiming — "a free platform
built for African families," clan websites, memorial pages, oral
histories, and praise stories, explicitly pitched at elders and younger
relatives together. I haven't evaluated its execution, but the positioning
overlap is close enough that it's worth looking at directly before you go
much further, so you know what "already solved" looks like versus what's
still open.

---

## 2. African & World Genealogy Research

Concrete findings that should shape the data model (not just the marketing):

- **Dual/parallel descent is real and common, not a Herero-only quirk.**
  Herero and Himba trace *eanda* (matriclan) from the mother and *oruzo*
  (patriclan) from the father simultaneously — already built into the
  prototype. This pattern of "more than one named lineage per person,
  inherited from different sides" recurs elsewhere in different forms.
- **Praise names and clan praises (oríkì in Yorùbá culture, izibongo in
  Zulu/Nguni culture) function as oral genealogical records in their own
  right** — reciting them documents ancestry, migration, and settlement
  history where no written record ever existed. These need to be
  first-class content, not a text field buried in a bio.
- **Patronymic chain-naming (Somali and other East African traditions):**
  a person's full name literally encodes father, grandfather,
  great-grandfather in sequence, and the chain is the genealogy. A rigid
  "given name / family name" field pair breaks this.
- **Fixed, inherited surnames are often a colonial-era imposition.** Before
  colonial administration, many societies used clan/praise names that
  changed by context or generation rather than one fixed surname per
  family. The schema shouldn't assume a Western surname model is the
  default everyone else is a variant of.
- **Designated oral historians** ("storytellers") are a recognized formal
  role in many African communities, responsible for memorizing 6–30
  generations of ancestry. A "who told us this and how reliable are they"
  field belongs in the data model, not just "who uploaded this."
- **Polygamous families are common and already well-understood in
  genealogy software generally** — the correct pattern (confirmed across
  Family Tree Maker, GenoPro, and Geni's own Polygamists project) is
  treating each marriage as its own dated relationship record attached to
  a person, not a single "spouse" field. Your existing prototype already
  does this correctly (`spouses: string[]`) — keep that pattern, don't
  regress it later.
- **Colonial record disruption is itself a genealogy problem worth
  designing for**, not just a historical footnote: pre-colonial name
  changes, missionary baptismal renaming, and tribal-tax-roll records are
  all cited as real research pathways specific to African genealogy that
  Western-designed tools have no concept of.

---

## 3. The Architecture Decision — and Why the "13 Engines" Framing Needs Correcting

### 3.1 What the research says builds the "never redesign" property

I looked specifically at how the tools with the *best* reputations for data
model longevity — Gramps and FamilySearch's own GEDCOM X standard — actually
solve this problem, because "define everything up front" is what GEDCOM
itself tried in 1996, and it's exactly why the *original* GEDCOM standard
now needs workarounds for things it didn't anticipate (multi-person events,
non-Western relationship structures, blended families).

GEDCOM X's answer, which is also Gramps' answer, is **not** "list every
fact type you'll ever need." It's:

> Model **Persons**, **Relationships**, and **Events/Facts** as separate,
> loosely-coupled records. Give every Fact and Event an open-ended `type`
> field (a URI, not a hardcoded enum) so new fact types — "praise name
> conferred," "chieftaincy installation," "initiation ceremony," "clan
> reassignment" — can be added as *data*, forever, without touching the
> schema or the code that renders them.

This is the actual mechanism that prevents future redesigns. It's not a
bigger list of modules — it's making the *shape* of a fact generic enough
that new kinds of facts are just new rows, not new tables or new code paths.

**What this means concretely: your culture engine is already doing the
right thing.** The `CultureProfile` / `CultureTrait` config
(`lib/cultureProfiles.ts`) — traits as data, each with an inheritance rule,
looked up generically rather than hardcoded per tribe — is the same pattern
GEDCOM X uses for fact types. Extend that same pattern to **all**
genealogically significant information (praise names, titles, ceremonies,
oral-source citations), not just clan inheritance. That's one unifying
idea, not thirteen separate ones.

### 3.2 Why 13 sequential "engines" is the wrong shape for this stage

The stated architecture — Auth → Family Engine → Relationship Engine →
Culture Engine → Validation Engine → Media Engine → Story Engine →
Document Engine → Timeline Engine → Search Engine → AI Engine →
Administration → Analytics → API, each "functioning independently" — reads
like a microservices diagram for a company with existing users, a
dedicated infra team, and traffic patterns that justify splitting things
apart. Concretely, that shape costs you:

- **Thirteen separate deployable services, thirteen sets of inter-service
  contracts, thirteen places integration bugs can hide** — for a product
  that currently has one user (you) and zero rows in a real database.
- **A sequenced sequence ("↓") implies Auth must be finished before Family
  Engine, which must be finished before Relationship Engine, etc.** In
  practice you'll be iterating on all of these simultaneously as you learn
  what real families actually need — the sequencing will be violated on
  day one anyway.
- **Independent modules need stable contracts between them to stay
  independent.** You don't yet know what those contracts should be,
  because you haven't built the thing real families will use yet. Defining
  them now means guessing, and guesses get revisited — which is the exact
  outcome you're trying to avoid.

**What actually prevents redesign at this stage is not more upfront
modules — it's a stable core *data model*, built as one well-organized
codebase with clear internal domain boundaries.** Services can be split
out later, if and when a specific one needs to scale independently (Media
storage and the AI Engine are the two most plausible candidates for that,
eventually). Splitting prematurely doesn't buy stability; it buys
overhead.

### 3.3 Recommended shape

Same domains you listed, kept as **modules within one application** with
clean boundaries (this is exactly what `lib/useFamilyStore.ts` already
started doing — one data-access boundary, swappable backend):

```
familyroots/
  domains/
    identity/        # accounts, auth, org/family membership — was "Authentication"
    genealogy/        # Person, Relationship, Event/Fact records — merges
                      #   "Family Engine" + "Relationship Engine"
    culture/          # CultureProfile, CultureTrait, validation rules — merges
                      #   "Culture Engine" + "Validation Engine"
    media/            # photos, audio, video — was "Media Engine"
    narrative/        # stories, oral histories, timeline derivation — merges
                      #   "Story Engine" + "Timeline Engine"
    documents/        # scanned certificates, records — was "Document Engine"
    messaging/        # family-wide + targeted communication (already built)
    search/           # cross-domain search — was "Search Engine"
  platform/
    admin/            # org/family administration
    analytics/        # usage + growth metrics
    api/              # public API surface, once there are external consumers
  ai/                 # kept genuinely separate — the one domain most likely
                      # to need its own infra (inference cost, latency, vendor
                      # choice) sooner than the others
```

Eight cohesive domains instead of thirteen sequential ones, each still
independently testable and reasonable to eventually extract into a real
service *if* it ever needs to scale on its own — which "AI" and "Media"
are the only two remotely likely to need in the foreseeable future.

---

## 4. The Stable Core Data Model

This is the part designed to genuinely not need a redesign. New cultural
concepts, new record types, and new relationship structures should be
addable as **data**, not new tables.

```
Person
  id, displayName
  names: NamePart[]            # supports patronymic chains, praise names,
                                #   colonial-era renaming, multiple names
                                #   in different languages — not one fixed
                                #   "first/last name" pair
  facts: Fact[]                 # birth, death, occupation, praise name
                                #   conferral, initiation, chieftaincy —
                                #   open-ended `type`, exactly like GEDCOM X
  media: MediaRef[]
  traits: TraitValue[]          # eanda, oruzo, izibongo, totem — driven by
                                #   whichever CultureProfile applies

Relationship
  id, type (parent-child | partnership | sibling | guardianship | ...)
  personIds: [string, string]
  facts: Fact[]                 # marriage date, marriage type (customary /
                                #   civil / religious), order (for
                                #   polygamous unions), dissolution — a
                                #   relationship carries its own facts,
                                #   exactly like GEDCOM X couple relationships

Fact
  id, type (URI-style, open-ended — not a fixed enum)
  date, place
  sources: SourceRef[]          # including oral sources — see below

Source
  id, type (document | oral-testimony | photograph | official-record | ...)
  # oral sources get first-class fields:
  narratorName, narratorRole (e.g. "designated family storyteller"),
  recordedDate, reliabilityNote

CultureProfile / CultureTrait   # already built — extend the same pattern
  to define which Fact types and NamePart types a given community
  recognizes, not just clan inheritance

Media, Story, Document, Event(Timeline), Message, Account/Family
  # as already scoped — these stay as-is, they don't conflict with anything
  # above
```

The single sentence version: **facts and relationships are their own
records with their own sources, not fixed fields on Person** — that's the
one structural decision that actually buys you "no redesign later," and
it's a well-proven pattern (it's what GEDCOM X exists to formalize, and
what Gramps is praised for in every review that mentions its data model).

---

## 5. Realistic Roadmap

Not a rewrite of what's built — an extension path:

1. **Now → next:** Migrate the current flat `Person.traits` /
   `Person.birthYear` fields to the `Fact[]`/`Relationship.facts[]` shape
   above. This is the one schema change worth making *before* adding much
   more, because everything else builds on it.
2. **Near-term:** Praise names and oral-source citations as first-class
   `Fact`/`Source` types, using the pattern above — no new architecture
   needed, just new data.
3. **Mid-term:** Real backend (Supabase, as already scoped in the
   project's README) — accounts, multi-user sync, real photo/document
   storage.
4. **Later:** Search, GEDCOM/GEDCOM X import-export (this gets you
   interoperability with every tool in Section 1 for free), Document
   Engine for scanned records.
5. **Only once there are real users generating real load:** consider
   extracting Media or AI into their own services, if and only if a
   specific bottleneck justifies it.

---

## 6. Open Questions Worth Deciding Before Building Further

- **Same-sex parent structures**, as your spec flags: the `Relationship`
  model above already supports this by not hardcoding gender into the
  relationship type — worth confirming that's the intended handling rather
  than a per-community toggle.
- **Shared-tree vs. private-tree authority model**: FamilySearch's single
  shared tree causes real user complaints (one correction overwrites
  everyone's view). Decide early whether FamilyRoots families own their
  own tree (like Ancestry) or contribute to a shared community tree (like
  FamilySearch/WikiTree) — this materially changes the permissions model
  and is much harder to change after the fact than most other decisions
  here.
