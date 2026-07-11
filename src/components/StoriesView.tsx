"use client";

import { useState } from "react";
import { BookOpen, Trash2 } from "lucide-react";
import { Person, Story } from "@/lib/types";

interface Props {
  people: Person[];
  byId: Record<string, Person>;
  stories: Story[];
  onAddStory: (personId: string, title: string, year: string, body: string) => void;
  onDeleteStory: (id: string) => void;
  presetPersonId?: string | null;
}

export function StoriesView({ people, byId, stories, onAddStory, onDeleteStory, presetPersonId }: Props) {
  const [personId, setPersonId] = useState(presetPersonId ?? people[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [year, setYear] = useState("");
  const [body, setBody] = useState("");

  function handleAdd() {
    if (!personId || !title.trim() || !body.trim()) return;
    onAddStory(personId, title, year, body);
    setTitle("");
    setYear("");
    setBody("");
  }

  const sorted = [...stories].sort((a, b) => (b.year ?? 9999) - (a.year ?? 9999));

  return (
    <div className="flex flex-wrap gap-6 px-7 pb-12 pt-5">
      <div className="w-full max-w-[380px] flex-1 rounded-xl border border-line bg-surface p-[18px]">
        <h3 className="mb-3 font-display text-[17px]">Add a story</h3>

        <select
          className="mb-2 w-full rounded-md border border-line px-2.5 py-2 text-[13px]"
          value={personId}
          onChange={(e) => setPersonId(e.target.value)}
        >
          {people.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <input
          className="mb-2 w-full rounded-md border border-line px-2.5 py-2 text-[13px]"
          placeholder="Title, e.g. 'How Elia met his wife'"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          className="mb-2 w-full rounded-md border border-line px-2.5 py-2 text-[13px]"
          placeholder="Year this happened (optional)"
          value={year}
          onChange={(e) => setYear(e.target.value.replace(/[^0-9]/g, ""))}
        />
        <textarea
          className="mb-3 w-full rounded-md border border-line px-2.5 py-2 text-[13px]"
          rows={6}
          placeholder="Tell the story…"
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />

        <button
          onClick={handleAdd}
          disabled={!personId || !title.trim() || !body.trim()}
          className="w-full rounded-md bg-green px-3.5 py-2 text-[13px] text-white disabled:opacity-40"
        >
          Save story
        </button>
      </div>

      <div className="flex-1 basis-[420px]">
        {sorted.length === 0 ? (
          <div className="py-10 text-center text-[13px] text-muted">
            <BookOpen size={20} className="mx-auto mb-2" />
            No stories yet — the first one you save will show up here.
          </div>
        ) : (
          <div className="relative border-l-2 border-line pl-5">
            {sorted.map((s) => {
              const person = byId[s.personId];
              return (
                <div key={s.id} className="relative mb-5">
                  <div className="absolute -left-[26px] top-1.5 h-2.5 w-2.5 rounded-full bg-gold" />
                  <div className="rounded-xl border border-line bg-surface p-4">
                    <div className="mb-1 flex items-start justify-between gap-2">
                      <div>
                        <div className="font-display text-[15px] font-semibold">{s.title}</div>
                        <div className="text-[11px] text-muted">
                          {person?.name ?? "Unknown"}
                          {s.year ? ` · ${s.year}` : ""}
                        </div>
                      </div>
                      <button onClick={() => onDeleteStory(s.id)} className="shrink-0 text-muted hover:text-warn" title="Delete story">
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="whitespace-pre-wrap text-[13px] leading-relaxed text-ink">{s.body}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
