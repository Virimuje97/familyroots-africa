"use client";

import { useRef, useState } from "react";
import { AlertTriangle, BookOpen, Camera, ImageIcon, Mail, Plus, X } from "lucide-react";
import { CultureProfile, Person, Relationship, RelationKey, TraitConflict } from "@/lib/types";
import { findTraitConflicts, computeExpectedTraits } from "@/lib/validation";
import { FACT_TYPES, getFactValue } from "@/lib/facts";
import { TraitBadges } from "./TraitBadges";

const RELATIONS: { key: RelationKey; label: string }[] = [
  { key: "father", label: "Add father" },
  { key: "mother", label: "Add mother" },
  { key: "spouse", label: "Add spouse" },
  { key: "child", label: "Add child" },
  { key: "sibling", label: "Add sibling" },
];

function initials(name: string) {
  return name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}

interface Props {
  selected: Person | null;
  byId: Record<string, Person>;
  relationships: Relationship[];
  profile: CultureProfile;
  onClose: () => void;
  onAddRelative: (
    mode: RelationKey,
    sourceId: string,
    data: { name: string; birthYear: string; occupation: string; photo: string | null; traits: Record<string, string> }
  ) => string;
  onMessageBranch: (personId: string) => void;
  onAddPhotoFor: (personId: string) => void;
  onAddStoryFor: (personId: string) => void;
}

export function ProfilePanel({
  selected,
  byId,
  relationships,
  profile,
  onClose,
  onAddRelative,
  onMessageBranch,
  onAddPhotoFor,
  onAddStoryFor,
}: Props) {
  const [addMode, setAddMode] = useState<RelationKey | null>(null);
  const [form, setForm] = useState({ name: "", birthYear: "", occupation: "", photo: null as string | null });
  const [traits, setTraits] = useState<Record<string, string>>({});
  const [warning, setWarning] = useState<TraitConflict[] | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!selected) {
    return (
      <div className="absolute right-0 top-0 h-full w-[300px] translate-x-full border-l border-line bg-surface p-5 transition-transform" />
    );
  }

  function openAddForm(mode: RelationKey) {
    setAddMode(mode);
    setWarning(null);
    setForm({ name: "", birthYear: "", occupation: "", photo: null });
    if ((mode === "child" || mode === "sibling") && selected) {
      setTraits(computeExpectedTraits(mode, selected.id, relationships, byId, profile));
    } else {
      setTraits(Object.fromEntries(profile.traits.map((t) => [t.key, ""])));
    }
  }

  function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((f) => ({ ...f, photo: reader.result as string }));
    reader.readAsDataURL(file);
  }

  function trySave() {
    if (!form.name.trim() || !addMode || !selected) return;
    const conflicts = findTraitConflicts(addMode, selected.id, traits, relationships, byId, profile);
    if (conflicts.length > 0) {
      setWarning(conflicts);
      return;
    }
    commit();
  }

  function commit() {
    if (!addMode || !selected) return;
    onAddRelative(addMode, selected.id, { ...form, traits });
    setAddMode(null);
    setWarning(null);
  }

  function useSuggested() {
    if (!warning) return;
    setTraits((t) => ({ ...t, ...Object.fromEntries(warning.map((c) => [c.key, c.expected])) }));
    setWarning(null);
  }

  const birthYear = getFactValue(selected, FACT_TYPES.BIRTH);
  const deathYear = getFactValue(selected, FACT_TYPES.DEATH);
  const occupation = getFactValue(selected, FACT_TYPES.OCCUPATION);
  const bio = getFactValue(selected, FACT_TYPES.BIOGRAPHY);

  return (
    <div className="absolute right-0 top-0 h-full w-[300px] overflow-y-auto border-l border-line bg-surface p-5 transition-transform">
      <button onClick={onClose} className="absolute right-4 top-4 text-muted">
        <X size={18} />
      </button>

      <div
        className={`relative mx-auto mb-3 mt-2 flex h-[76px] w-[76px] items-center justify-center overflow-hidden rounded-full font-display text-2xl text-white ${
          selected.gender === "F" ? "bg-gold text-green" : selected.gender === "M" ? "bg-green" : "bg-rust"
        }`}
      >
        {selected.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={selected.photo} alt="" className="h-full w-full object-cover" />
        ) : (
          initials(selected.name)
        )}
      </div>
      <h2 className="text-center font-display text-xl font-semibold">{selected.name}</h2>
      <div className="mb-1 text-center text-xs text-muted">
        {birthYear || "Birth year unknown"}
        {deathYear ? ` – ${deathYear}` : ""}
      </div>
      {occupation && <div className="mb-2 text-center text-[12.5px] italic text-rust">{occupation}</div>}
      <TraitBadges person={selected} profile={profile} size="lg" />
      {bio && <div className="mt-1 text-[12.5px] leading-relaxed text-muted">{bio}</div>}

      {!addMode ? (
        <>
          <div className="mb-2 mt-4 text-[11px] uppercase tracking-wider text-muted">Add relative</div>
          {RELATIONS.map((r) => (
            <button
              key={r.key}
              onClick={() => openAddForm(r.key)}
              className="mb-1.5 flex w-full items-center gap-2 rounded-lg border border-line px-2.5 py-2 text-left text-[13px] hover:border-gold hover:bg-[#FBF6E9]"
            >
              <Plus size={14} className="shrink-0 text-gold" /> {r.label}
            </button>
          ))}
          <button
            onClick={() => onMessageBranch(selected.id)}
            className="mb-1.5 flex w-full items-center gap-2 rounded-lg border border-line px-2.5 py-2 text-left text-[13px] hover:border-gold hover:bg-[#FBF6E9]"
          >
            <Mail size={14} className="shrink-0 text-gold" /> Message {selected.name}&apos;s branch
          </button>
          <button
            onClick={() => onAddPhotoFor(selected.id)}
            className="mb-1.5 flex w-full items-center gap-2 rounded-lg border border-line px-2.5 py-2 text-left text-[13px] hover:border-gold hover:bg-[#FBF6E9]"
          >
            <ImageIcon size={14} className="shrink-0 text-gold" /> Add a photo of {selected.name}
          </button>
          <button
            onClick={() => onAddStoryFor(selected.id)}
            className="mb-1.5 flex w-full items-center gap-2 rounded-lg border border-line px-2.5 py-2 text-left text-[13px] hover:border-gold hover:bg-[#FBF6E9]"
          >
            <BookOpen size={14} className="shrink-0 text-gold" /> Add a story about {selected.name}
          </button>
        </>
      ) : (
        <div className="mt-4">
          <div className="mb-2 text-[11px] uppercase tracking-wider text-muted">
            {RELATIONS.find((r) => r.key === addMode)?.label}
          </div>

          {warning && (
            <div className="mb-2.5 rounded-lg border border-warn bg-[#FBEEE7] p-2.5">
              <div className="mb-1.5 flex items-center gap-1.5 text-[12.5px] font-semibold text-warn">
                <AlertTriangle size={13} /> Doesn&apos;t match {profile.name} rules
              </div>
              <ul className="mb-2 list-disc pl-4 text-[11.5px]">
                {warning.map((c) => (
                  <li key={c.key}>
                    {c.label}: expected &quot;{c.expected}&quot; (from {c.inheritFrom}), you entered &quot;{c.entered}&quot;
                  </li>
                ))}
              </ul>
              <div className="flex gap-1.5">
                <button
                  onClick={useSuggested}
                  className="flex-1 rounded-md bg-gold px-2 py-1.5 text-[11.5px] font-semibold text-green"
                >
                  Use suggested
                </button>
                <button
                  onClick={commit}
                  className="flex-1 rounded-md border border-warn px-2 py-1.5 text-[11.5px] text-warn"
                >
                  Save anyway
                </button>
              </div>
            </div>
          )}

          <label
            htmlFor="photo-input"
            className="mb-3 flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-line bg-[#F1ECDD] p-1.5 text-[11.5px] text-green"
          >
            <Camera size={14} /> {form.photo ? "Photo added" : "Add photo"}
          </label>
          <input ref={fileRef} id="photo-input" type="file" accept="image/*" className="hidden" onChange={handlePhoto} />

          <input
            className="mb-2 w-full rounded-md border border-line px-2.5 py-2 text-[13px]"
            placeholder="Full name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
          <input
            className="mb-2 w-full rounded-md border border-line px-2.5 py-2 text-[13px]"
            placeholder="Birth year (optional)"
            value={form.birthYear}
            onChange={(e) => setForm((f) => ({ ...f, birthYear: e.target.value.replace(/[^0-9]/g, "") }))}
          />
          <input
            className="mb-2 w-full rounded-md border border-line px-2.5 py-2 text-[13px]"
            placeholder="Occupation (optional)"
            value={form.occupation}
            onChange={(e) => setForm((f) => ({ ...f, occupation: e.target.value }))}
          />

          {profile.traits.map((t) => (
            <input
              key={t.key}
              className="mb-2 w-full rounded-md border border-line px-2.5 py-2 text-[13px]"
              placeholder={`${t.label} (from ${t.inheritFrom})`}
              value={traits[t.key] ?? ""}
              onChange={(e) => setTraits((tr) => ({ ...tr, [t.key]: e.target.value }))}
            />
          ))}
          {profile.traits.length > 0 && (
            <div className="mb-2 text-[10.5px] leading-relaxed text-muted">
              Pre-filled from the linked parent where known, per {profile.name} rules. You&apos;ll get a chance to
              confirm before it saves if it doesn&apos;t match.
            </div>
          )}

          <div className="mt-1 flex gap-2">
            <button
              disabled={!form.name.trim()}
              onClick={trySave}
              className="flex-1 rounded-md bg-green px-3.5 py-2 text-[13px] text-white disabled:opacity-40"
            >
              Save
            </button>
            <button
              onClick={() => {
                setAddMode(null);
                setWarning(null);
              }}
              className="rounded-md border border-line px-3.5 py-2 text-[13px]"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
