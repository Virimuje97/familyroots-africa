import { CultureProfile } from "./types";

/**
 * Configurable cultural inheritance rules.
 *
 * This is intentionally NOT hardcoded logic — it's data. Each profile
 * declares named traits and which parent they are inherited from. The
 * validation engine (lib/validation.ts) and every component that renders
 * clan badges or trait inputs read from whichever profile is active; none
 * of them know anything about "Ovaherero" specifically.
 *
 * To support another community: add a new entry here. Nothing else in the
 * codebase needs to change. In production this table would live in a
 * `culture_profiles` + `culture_traits` table in Postgres so admins can
 * manage it without a deploy — this file is the seed/reference shape for
 * that schema.
 */
export const CULTURE_PROFILES: Record<string, CultureProfile> = {
  ovaherero: {
    id: "ovaherero",
    name: "Ovaherero",
    traits: [
      { key: "eanda", label: "Eanda", symbol: "◐", inheritFrom: "mother" },
      { key: "oruzo", label: "Oruzo", symbol: "◑", inheritFrom: "father" },
    ],
  },
  none: {
    id: "none",
    name: "No cultural rules",
    traits: [],
  },
};

export const DEFAULT_PROFILE_ID = "ovaherero";

export function getProfile(id: string): CultureProfile {
  return CULTURE_PROFILES[id] ?? CULTURE_PROFILES.none;
}
