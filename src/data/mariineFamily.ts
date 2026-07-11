import { Person } from "@/types/family";

export const mariineFamily: Person[] = [
  {
    id: "virimuje-doctor-mariine",
    firstName: "Virimuje",
    middleName: "Doctor",
    surname: "Mariine",
    gender: "male",

    parents: ["elia-mariine"],
    spouses: [],
    children: [],

    occupation: "",

    biography: "Initial seed member of the FamilyRoots Africa platform.",

    culturalIdentity: {
      culture: "Ovaherero",
      ijaanda: "Omukueva uo Muzi",
      inheritedFrom: {
        attribute: "Ijaanda",
        source: "mother",
      },
    },
  },

  {
    id: "elia-mariine",
    firstName: "Elia",
    surname: "Mariine",
    gender: "male",

    parents: ["phelipus-mariine", "koturumbu"],
    spouses: [],
    children: ["virimuje-doctor-mariine"],

    culturalIdentity: {
      culture: "Ovaherero",
      ijaanda: "Omukueva uo Hauari",
      inheritedFrom: {
        attribute: "Ijaanda",
        source: "mother",
      },
    },
  },

  {
    id: "phelipus-mariine",
    firstName: "Phelipus",
    surname: "Mariine",
    gender: "male",

    parents: [],
    spouses: ["koturumbu"],
    children: ["elia-mariine"],

    culturalIdentity: {
      culture: "Ovaherero",
    },
  },

  {
    id: "koturumbu",
    firstName: "Koturumbu",
    surname: "",
    gender: "female",

    parents: [],
    spouses: ["phelipus-mariine"],
    children: ["elia-mariine"],

    culturalIdentity: {
      culture: "Ovaherero",
      ijaanda: "Omukueva uo Hauari",
      inheritedFrom: {
        attribute: "Ijaanda",
        source: "mother",
      },
    },
  },
];