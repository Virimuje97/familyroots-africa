import { Person, Relationship } from "./types";

export function byIdMap(people: Person[]): Record<string, Person> {
  return Object.fromEntries(people.map((p) => [p.id, p]));
}

export function getParents(personId: string, relationships: Relationship[]): string[] {
  return relationships
    .filter((r) => r.type === "parent-child" && r.personIds[1] === personId)
    .map((r) => r.personIds[0]);
}

export function getChildren(personId: string, relationships: Relationship[]): string[] {
  return relationships
    .filter((r) => r.type === "parent-child" && r.personIds[0] === personId)
    .map((r) => r.personIds[1]);
}

export function getPartners(personId: string, relationships: Relationship[]): string[] {
  return relationships
    .filter((r) => r.type === "partnership" && r.personIds.includes(personId))
    .map((r) => r.personIds.find((id) => id !== personId))
    .filter((id): id is string => Boolean(id));
}

export function getSiblings(personId: string, relationships: Relationship[]): string[] {
  const parents = getParents(personId, relationships);
  const siblings = new Set<string>();
  parents.forEach((pid) =>
    getChildren(pid, relationships).forEach((cid) => {
      if (cid !== personId) siblings.add(cid);
    })
  );
  return Array.from(siblings);
}

/** People with no recorded parent-child relationship as a child — the top of each branch. */
export function getRoots(people: Person[], relationships: Relationship[]): string[] {
  const hasParent = new Set(
    relationships.filter((r) => r.type === "parent-child").map((r) => r.personIds[1])
  );
  const seen = new Set<string>();
  const roots: string[] = [];
  people
    .filter((p) => !hasParent.has(p.id))
    .forEach((p) => {
      if (seen.has(p.id)) return;
      roots.push(p.id);
      seen.add(p.id);
      getPartners(p.id, relationships).forEach((id) => seen.add(id));
    });
  return roots;
}

export function getDescendants(personId: string, relationships: Relationship[]): string[] {
  const seen = new Set<string>();
  const stack = [personId];
  while (stack.length) {
    const cur = stack.pop()!;
    getChildren(cur, relationships).forEach((cid) => {
      if (!seen.has(cid)) {
        seen.add(cid);
        stack.push(cid);
      }
    });
    getPartners(cur, relationships).forEach((pid) => {
      if (!seen.has(pid) && pid !== personId) seen.add(pid);
    });
  }
  return Array.from(seen);
}

/** The mother/father of a union: `sourceId` plus their first partner, resolved by gender. */
export function resolveUnionParents(
  sourceId: string,
  relationships: Relationship[],
  byId: Record<string, Person>
) {
  const source = byId[sourceId];
  const partners = getPartners(sourceId, relationships)
    .map((id) => byId[id])
    .filter((p): p is Person => Boolean(p));
  const pool = source ? [source, ...partners] : partners;
  return {
    mother: pool.find((p) => p.gender === "F") ?? null,
    father: pool.find((p) => p.gender === "M") ?? null,
  };
}

export function generationCount(people: Person[], relationships: Relationship[]): number {
  const rootIds = people.filter((p) => getParents(p.id, relationships).length === 0).map((p) => p.id);
  let maxDepth = 0;
  const visit = (id: string, depth: number, seen: Set<string>) => {
    if (seen.has(id)) return;
    seen.add(id);
    maxDepth = Math.max(maxDepth, depth);
    getChildren(id, relationships).forEach((c) => visit(c, depth + 1, seen));
  };
  rootIds.forEach((r) => visit(r, 0, new Set()));
  return maxDepth + 1;
}
