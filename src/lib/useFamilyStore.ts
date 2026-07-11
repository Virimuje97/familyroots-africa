"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { v4 as uuid } from "uuid";
import { FamilyMessage, MessageContext, Person, RelationKey, Relationship, Story } from "./types";
import { seedPeople, seedRelationships } from "./seedData";
import { CULTURE_PROFILES, DEFAULT_PROFILE_ID, getProfile } from "./cultureProfiles";
import {
  byIdMap,
  getDescendants,
  getParents,
  getPartners,
  getRoots,
  resolveUnionParents,
} from "./relationships";
import { FACT_TYPES, traitFactType } from "./facts";

const STORAGE_KEYS = {
  people: "familyroots:people:v2",
  relationships: "familyroots:relationships:v2",
  messages: "familyroots:messages",
  stories: "familyroots:stories",
  profile: "familyroots:profile",
};

/**
 * This hook is the single data-access boundary for the whole app.
 * Every component reads/writes family data through here, never through
 * localStorage directly. That means swapping this implementation for one
 * backed by Supabase (auth-scoped Postgres tables instead of a browser key)
 * is a one-file change — components don't need to know the difference.
 *
 * Storage keys are versioned (":v2") because this hook now persists the
 * Fact/Relationship model instead of the old flat Person fields — old
 * saved data from before this migration is intentionally not read back,
 * so everyone starts fresh from the reference seed data rather than
 * crashing on an incompatible shape.
 */
export function useFamilyStore() {
  const [people, setPeople] = useState<Person[]>(seedPeople);
  const [relationships, setRelationships] = useState<Relationship[]>(seedRelationships);
  const [messages, setMessages] = useState<FamilyMessage[]>([]);
  const [stories, setStories] = useState<Story[]>([]);
  const [profileId, setProfileId] = useState<string>(DEFAULT_PROFILE_ID);
  const [loaded, setLoaded] = useState(false);

  // ---- load once on mount ----
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.people);
      if (raw) setPeople(JSON.parse(raw));
    } catch {
      /* keep seed data */
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.relationships);
      if (raw) setRelationships(JSON.parse(raw));
    } catch {
      /* keep seed data */
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.messages);
      if (raw) setMessages(JSON.parse(raw));
    } catch {
      /* start empty */
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.stories);
      if (raw) setStories(JSON.parse(raw));
    } catch {
      /* start empty */
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.profile);
      if (raw) setProfileId(raw);
    } catch {
      /* default stands */
    }
    setLoaded(true);
  }, []);

  // ---- persist on change ----
  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(STORAGE_KEYS.people, JSON.stringify(people));
  }, [people, loaded]);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(STORAGE_KEYS.relationships, JSON.stringify(relationships));
  }, [relationships, loaded]);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(STORAGE_KEYS.stories, JSON.stringify(stories));
  }, [stories, loaded]);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(STORAGE_KEYS.messages, JSON.stringify(messages));
  }, [messages, loaded]);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(STORAGE_KEYS.profile, profileId);
  }, [profileId, loaded]);

  const byId = useMemo(() => byIdMap(people), [people]);
  const profile = useMemo(() => getProfile(profileId), [profileId]);
  const roots = useMemo(() => getRoots(people, relationships), [people, relationships]);

  const traitOptions = useCallback(
    (key: string) => {
      const type = traitFactType(key);
      const values = people
        .flatMap((p) => p.facts)
        .filter((f) => f.type === type && f.value)
        .map((f) => f.value as string);
      return Array.from(new Set(values)).sort();
    },
    [people]
  );

  /**
   * Creates a new person linked to `sourceId` by relation `mode`, creating
   * the appropriate Relationship record(s) (parent-child or partnership)
   * rather than mutating arrays on Person — each relationship is its own
   * record with room for its own facts (marriage date/type, etc.) later.
   */
  const addRelative = useCallback(
    (
      mode: RelationKey,
      sourceId: string,
      data: {
        name: string;
        birthYear: string;
        occupation: string;
        photo: string | null;
        traits: Record<string, string>;
      }
    ): string => {
      const id = uuid();
      const genderByMode: Record<RelationKey, Person["gender"]> = {
        father: "M",
        mother: "F",
        spouse: "U",
        child: "U",
        sibling: "U",
      };

      const facts: Person["facts"] = [];
      if (data.birthYear) facts.push({ id: uuid(), type: FACT_TYPES.BIRTH, value: data.birthYear });
      if (data.occupation.trim())
        facts.push({ id: uuid(), type: FACT_TYPES.OCCUPATION, value: data.occupation.trim() });
      Object.entries(data.traits).forEach(([key, value]) => {
        if (value.trim()) facts.push({ id: uuid(), type: traitFactType(key), value: value.trim() });
      });

      const newPerson: Person = {
        id,
        name: data.name.trim(),
        gender: genderByMode[mode],
        photo: data.photo,
        media: [],
        facts,
      };

      const newRelationships: Relationship[] = [];
      if (mode === "father" || mode === "mother") {
        newRelationships.push({ id: uuid(), type: "parent-child", personIds: [id, sourceId], facts: [] });
      } else if (mode === "spouse") {
        newRelationships.push({ id: uuid(), type: "partnership", personIds: [sourceId, id], facts: [] });
      } else if (mode === "child") {
        const partnerId = getPartners(sourceId, relationships)[0];
        const parentIds = partnerId ? [sourceId, partnerId] : [sourceId];
        parentIds.forEach((pid) =>
          newRelationships.push({ id: uuid(), type: "parent-child", personIds: [pid, id], facts: [] })
        );
      } else if (mode === "sibling") {
        const parentIds = getParents(sourceId, relationships);
        parentIds.forEach((pid) =>
          newRelationships.push({ id: uuid(), type: "parent-child", personIds: [pid, id], facts: [] })
        );
      }

      setPeople((prev) => [...prev, newPerson]);
      setRelationships((prev) => [...prev, ...newRelationships]);

      return id;
    },
    [relationships]
  );

  const updatePerson = useCallback((id: string, patch: Partial<Person>) => {
    setPeople((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }, []);

  const deletePerson = useCallback((id: string) => {
    setPeople((prev) => prev.filter((p) => p.id !== id));
    setRelationships((prev) => prev.filter((r) => !r.personIds.includes(id)));
  }, []);

  const resolveRecipients = useCallback(
    (mode: string, anchorId: string, traitKey: string, traitValue: string, customIds: string[]) => {
      if (mode === "all") return people.map((p) => p.id);
      if (mode === "descendants" && anchorId) return [anchorId, ...getDescendants(anchorId, relationships)];
      if (mode.startsWith("trait:") && traitKey && traitValue) {
        const type = traitFactType(traitKey);
        return people
          .filter((p) => p.facts.some((f) => f.type === type && f.value === traitValue))
          .map((p) => p.id);
      }
      if (mode === "custom") return customIds;
      return [];
    },
    [people, relationships]
  );

  const sendMessage = useCallback(
    (context: MessageContext, subject: string, body: string, recipientIds: string[]) => {
      const msg: FamilyMessage = {
        id: uuid(),
        context,
        subject: subject.trim(),
        body: body.trim(),
        recipientIds,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [msg, ...prev]);
    },
    []
  );

  const addPhoto = useCallback((personId: string, url: string, caption: string, year: string) => {
    const photo = { id: uuid(), url, caption: caption.trim(), year: year ? Number(year) : null };
    setPeople((prev) => prev.map((p) => (p.id === personId ? { ...p, media: [photo, ...p.media] } : p)));
  }, []);

  const deletePhoto = useCallback((personId: string, photoId: string) => {
    setPeople((prev) =>
      prev.map((p) => (p.id === personId ? { ...p, media: p.media.filter((ph) => ph.id !== photoId) } : p))
    );
  }, []);

  const addStory = useCallback((personId: string, title: string, year: string, body: string) => {
    const story: Story = {
      id: uuid(),
      personId,
      title: title.trim(),
      year: year ? Number(year) : null,
      body: body.trim(),
      createdAt: new Date().toISOString(),
    };
    setStories((prev) => [story, ...prev]);
  }, []);

  const deleteStory = useCallback((id: string) => {
    setStories((prev) => prev.filter((s) => s.id !== id));
  }, []);

  return {
    people,
    relationships,
    byId,
    roots,
    messages,
    stories,
    profile,
    profileId,
    setProfileId,
    profiles: CULTURE_PROFILES,
    traitOptions,
    addRelative,
    updatePerson,
    deletePerson,
    resolveRecipients,
    sendMessage,
    addPhoto,
    deletePhoto,
    addStory,
    deleteStory,
    resolveUnionParents: (id: string) => resolveUnionParents(id, relationships, byId),
    loaded,
  };
}
