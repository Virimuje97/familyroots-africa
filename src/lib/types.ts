export type Gender = "M" | "F" | "U";

// ---------------------------------------------------------------------------
// Fact — the atomic unit of genealogical information. `type` is an
// open-ended string (not a fixed enum) on purpose: new kinds of facts
// ("praise-name", "chieftaincy-installation", "initiation-ceremony",
// "trait:eanda") are just new data, never a schema change. This is the
// same pattern GEDCOM X and Gramps use to avoid ever needing a redesign.
// See FamilyRoots_Africa_Master_Architecture.md, Section 4.
// ---------------------------------------------------------------------------
export interface Fact {
  id: string;
  type: string;
  value?: string;
  date?: string;
  place?: string;
  sources?: SourceRef[];
}

export interface SourceRef {
  id: string;
  type: "oral" | "document" | "photograph" | "official-record";
  label: string;
  narratorName?: string;
  narratorRole?: string;
  recordedDate?: string;
  reliabilityNote?: string;
}

export interface PersonPhoto {
  id: string;
  url: string;
  caption: string;
  year: number | null;
}

export interface Person {
  id: string;
  name: string;
  gender: Gender;
  /** Primary profile picture shown on cards/avatars — presentation, not a genealogical fact. */
  photo: string | null;
  /** Full photo gallery for this person, shown in the family-wide Photos tab. */
  media: PersonPhoto[];
  /** Birth, death, occupation, biography, and every trait (eanda, oruzo, praise-name, ...) live here. */
  facts: Fact[];
}

// ---------------------------------------------------------------------------
// Relationship — a first-class record between two people, with its own
// facts (marriage date, marriage type, order for polygamous unions,
// dissolution). Replaces the old flat parents[]/spouses[]/children[]
// arrays on Person. This is what correctly models multiple marriages —
// each is its own Relationship record, not a slot on a person.
// ---------------------------------------------------------------------------
export type RelationshipType = "parent-child" | "partnership";

export interface Relationship {
  id: string;
  type: RelationshipType;
  /** For parent-child: [parentId, childId]. For partnership: [personA, personB] (unordered). */
  personIds: [string, string];
  facts: Fact[];
}

export type InheritFrom = "mother" | "father" | "none";

export interface CultureTrait {
  key: string;
  label: string;
  symbol: string;
  inheritFrom: InheritFrom;
}

export interface CultureProfile {
  id: string;
  name: string;
  traits: CultureTrait[];
}

/** UI-level relation choices when adding someone from a person's profile panel. */
export type RelationKey = "father" | "mother" | "spouse" | "child" | "sibling";

export type MessageContext = "general" | "wedding" | "funeral" | "reunion" | "birth";

export interface FamilyMessage {
  id: string;
  context: MessageContext;
  subject: string;
  body: string;
  recipientIds: string[];
  createdAt: string;
}

export interface TraitConflict {
  key: string;
  label: string;
  inheritFrom: InheritFrom;
  expected: string;
  entered: string;
}

export type ViewKey = "tree" | "messages" | "photos" | "stories";

export interface Story {
  id: string;
  personId: string;
  title: string;
  year: number | null;
  body: string;
  createdAt: string;
}
