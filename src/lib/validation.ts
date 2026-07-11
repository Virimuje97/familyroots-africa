import { CultureProfile, Person, Relationship, RelationKey, TraitConflict } from "./types";
import { getFactValue, traitFactType } from "./facts";
import { resolveUnionParents } from "./relationships";

/**
 * What each trait SHOULD be for a new person, according to the active
 * culture profile's rules — used both to pre-fill the add-relative form
 * and to validate whatever the user actually typed.
 */
export function computeExpectedTraits(
  mode: RelationKey,
  sourcePersonId: string,
  relationships: Relationship[],
  byId: Record<string, Person>,
  profile: CultureProfile
): Record<string, string> {
  const expected: Record<string, string> = {};

  if (mode === "sibling") {
    const p = byId[sourcePersonId];
    profile.traits.forEach((t) => {
      expected[t.key] = p ? getFactValue(p, traitFactType(t.key)) : "";
    });
    return expected;
  }

  if (mode === "child") {
    const { mother, father } = resolveUnionParents(sourcePersonId, relationships, byId);
    profile.traits.forEach((t) => {
      const parent = t.inheritFrom === "mother" ? mother : t.inheritFrom === "father" ? father : null;
      expected[t.key] = parent ? getFactValue(parent, traitFactType(t.key)) : "";
    });
    return expected;
  }

  // father / mother / spouse — nothing to infer, blank is correct
  profile.traits.forEach((t) => {
    expected[t.key] = "";
  });
  return expected;
}

/**
 * Compares entered trait values against what the active profile expects.
 * Only flags a conflict when BOTH sides have a value and they disagree —
 * an empty entry is never treated as wrong, just unconfirmed.
 */
export function findTraitConflicts(
  mode: RelationKey,
  sourcePersonId: string,
  entered: Record<string, string>,
  relationships: Relationship[],
  byId: Record<string, Person>,
  profile: CultureProfile
): TraitConflict[] {
  if (mode !== "child" && mode !== "sibling") return [];
  const expected = computeExpectedTraits(mode, sourcePersonId, relationships, byId, profile);
  return profile.traits
    .map((t) => ({
      key: t.key,
      label: t.label,
      inheritFrom: t.inheritFrom,
      expected: expected[t.key] ?? "",
      entered: entered[t.key] ?? "",
    }))
    .filter((c) => c.expected && c.entered && c.expected !== c.entered);
}
