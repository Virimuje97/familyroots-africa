import { v4 as uuid } from "uuid";
import { Fact, Person } from "./types";

/** Common, well-known fact types. Not exhaustive — any string is valid. */
export const FACT_TYPES = {
  BIRTH: "birth",
  DEATH: "death",
  OCCUPATION: "occupation",
  BIOGRAPHY: "biography",
} as const;

/** Cultural traits (eanda, oruzo, ...) are stored as facts of type `trait:<key>`. */
export function traitFactType(key: string): string {
  return `trait:${key}`;
}

export function isTraitFactType(type: string): boolean {
  return type.startsWith("trait:");
}

export function traitKeyFromFactType(type: string): string {
  return type.slice("trait:".length);
}

export function getFact(person: Person, type: string): Fact | undefined {
  return person.facts.find((f) => f.type === type);
}

export function getFactValue(person: Person, type: string): string {
  return getFact(person, type)?.value ?? "";
}

/** Immutably add, update, or (if value is empty) remove a fact of the given type. */
export function upsertFact(facts: Fact[], type: string, value: string): Fact[] {
  const trimmed = value.trim();
  if (!trimmed) return facts.filter((f) => f.type !== type);
  const existing = facts.find((f) => f.type === type);
  if (existing) return facts.map((f) => (f.type === type ? { ...f, value: trimmed } : f));
  return [...facts, { id: uuid(), type, value: trimmed }];
}

export function withFact(person: Person, type: string, value: string): Person {
  return { ...person, facts: upsertFact(person.facts, type, value) };
}
