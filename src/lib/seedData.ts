import { Person, Relationship } from "./types";

/**
 * Reference family used to build and test the platform.
 *
 * Elia's eanda (Omukueva uo Hauari) is correctly inherited from his mother,
 * Koturumbu. Virimuje's eanda (Omukueva uo Muzi) is inherited from his
 * mother — her real name wasn't supplied, so she's seeded as a named
 * placeholder to keep the inheritance chain valid to test against. Edit her
 * record once this is wired to real accounts.
 */
export const seedPeople: Person[] = [
  {
    id: "p1",
    name: "Phelipus Mariine",
    gender: "M",
    photo: null,
    media: [],
    facts: [],
  },
  {
    id: "p2",
    name: "Koturumbu",
    gender: "F",
    photo: null,
    media: [],
    facts: [{ id: "f1", type: "trait:eanda", value: "Omukueva uo Hauari" }],
  },
  {
    id: "p3",
    name: "Elia Mariine",
    gender: "M",
    photo: null,
    media: [],
    facts: [{ id: "f2", type: "trait:eanda", value: "Omukueva uo Hauari" }],
  },
  {
    id: "p4",
    name: "Mother of Virimuje (name pending)",
    gender: "F",
    photo: null,
    media: [],
    facts: [
      { id: "f3", type: "trait:eanda", value: "Omukueva uo Muzi" },
      { id: "f4", type: "biography", value: "Placeholder — edit with her real name." },
    ],
  },
  {
    id: "p5",
    name: "Virimuje Doctor Mariine",
    gender: "M",
    photo: null,
    media: [],
    facts: [{ id: "f5", type: "trait:eanda", value: "Omukueva uo Muzi" }],
  },
];

export const seedRelationships: Relationship[] = [
  { id: "r1", type: "partnership", personIds: ["p1", "p2"], facts: [] },
  { id: "r2", type: "parent-child", personIds: ["p1", "p3"], facts: [] },
  { id: "r3", type: "parent-child", personIds: ["p2", "p3"], facts: [] },
  { id: "r4", type: "partnership", personIds: ["p3", "p4"], facts: [] },
  { id: "r5", type: "parent-child", personIds: ["p3", "p5"], facts: [] },
  { id: "r6", type: "parent-child", personIds: ["p4", "p5"], facts: [] },
];
