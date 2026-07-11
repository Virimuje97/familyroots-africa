import { Person } from "./types";

export function byIdMap(people: Person[]): Record<string, Person> {
  return Object.fromEntries(people.map((p) => [p.id, p]));
}

/** People with no recorded parents — the top of each branch of the forest. */
export function getRoots(people: Person[]): string[] {
  const seen = new Set<string>();
  const roots: string[] = [];
  people
    .filter((p) => p.parents.length === 0)
    .forEach((p) => {
      if (seen.has(p.id)) return;
      roots.push(p.id);
      seen.add(p.id);
      p.spouses.forEach((s) => seen.add(s));
    });
  return roots;
}

export function getDescendants(id: string, byId: Record<string, Person>): string[] {
  const seen = new Set<string>();
  const stack = [id];
  while (stack.length) {
    const cur = stack.pop()!;
    const p = byId[cur];
    if (!p) continue;
    p.children.forEach((c) => {
      if (!seen.has(c)) {
        seen.add(c);
        stack.push(c);
      }
    });
    p.spouses.forEach((s) => {
      if (!seen.has(s) && s !== id) seen.add(s);
    });
  }
  return Array.from(seen);
}

/** Resolve the mother/father of a union: the person themself plus their first spouse. */
export function resolveParents(personId: string, byId: Record<string, Person>) {
  const p = byId[personId];
  if (!p) return { mother: null as Person | null, father: null as Person | null };
  const spouse = p.spouses[0] ? byId[p.spouses[0]] : null;
  const mother = p.gender === "F" ? p : spouse && spouse.gender === "F" ? spouse : null;
  const father = p.gender === "M" ? p : spouse && spouse.gender === "M" ? spouse : null;
  return { mother, father };
}

export function generationCount(people: Person[], byId: Record<string, Person>): number {
  const roots = people.filter((p) => p.parents.length === 0);
  let maxDepth = 0;
  const visit = (id: string, depth: number, seen: Set<string>) => {
    if (seen.has(id)) return;
    seen.add(id);
    maxDepth = Math.max(maxDepth, depth);
    (byId[id]?.children ?? []).forEach((c) => visit(c, depth + 1, seen));
  };
  roots.forEach((r) => visit(r.id, 0, new Set()));
  return maxDepth + 1;
}
