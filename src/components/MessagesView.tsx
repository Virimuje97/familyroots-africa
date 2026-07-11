"use client";

import { useState } from "react";
import { Info, Mail, MessageCircle, Send } from "lucide-react";
import { CultureProfile, FamilyMessage, MessageContext, Person } from "@/lib/types";

const CONTEXTS: { key: MessageContext; label: string; icon: string }[] = [
  { key: "general", label: "General update", icon: "📢" },
  { key: "wedding", label: "Wedding", icon: "💍" },
  { key: "funeral", label: "Funeral", icon: "🕊️" },
  { key: "reunion", label: "Reunion", icon: "🎉" },
  { key: "birth", label: "New birth", icon: "👶" },
];

interface Props {
  people: Person[];
  byId: Record<string, Person>;
  profile: CultureProfile;
  messages: FamilyMessage[];
  traitOptions: (key: string) => string[];
  resolveRecipients: (mode: string, anchorId: string, traitKey: string, traitValue: string, customIds: string[]) => string[];
  onSend: (context: MessageContext, subject: string, body: string, recipientIds: string[]) => void;
  presetAnchorId?: string | null;
}

export function MessagesView({ people, byId, profile, messages, traitOptions, resolveRecipients, onSend, presetAnchorId }: Props) {
  const [context, setContext] = useState<MessageContext>("general");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [mode, setMode] = useState<string>(presetAnchorId ? "descendants" : "all");
  const [anchorId, setAnchorId] = useState(presetAnchorId ?? "");
  const [traitValue, setTraitValue] = useState("");
  const [customIds, setCustomIds] = useState<string[]>([]);
  const [justSent, setJustSent] = useState(false);

  const activeTraitKey = mode.startsWith("trait:") ? mode.slice("trait:".length) : "";
  const recipients = resolveRecipients(mode, anchorId, activeTraitKey, traitValue, customIds);

  function handleSend() {
    if (!subject.trim() || recipients.length === 0) return;
    onSend(context, subject, body, recipients);
    setSubject("");
    setBody("");
    setJustSent(true);
    setTimeout(() => setJustSent(false), 2200);
  }

  return (
    <div className="flex flex-wrap gap-6 px-7 pb-12 pt-5">
      <div className="w-full max-w-[420px] flex-1 rounded-xl border border-line bg-surface p-[18px]">
        <h3 className="mb-1 font-display text-[17px]">Send a family message</h3>
        <div className="mb-3.5 flex items-start gap-1.5 text-[11.5px] text-muted">
          <Info size={13} className="mt-0.5 shrink-0" /> This targets who a message would reach. Real delivery
          (email/SMS/push) needs the backend — see the README.
        </div>

        <div className="mb-2.5 flex flex-wrap gap-1.5">
          {CONTEXTS.map((c) => (
            <button
              key={c.key}
              onClick={() => setContext(c.key)}
              className={`rounded-full border px-2.5 py-1 text-xs ${
                context === c.key ? "border-green bg-green text-white" : "border-line bg-surface"
              }`}
            >
              {c.icon} {c.label}
            </button>
          ))}
        </div>

        <input
          className="mb-2 w-full rounded-md border border-line px-2.5 py-2 text-[13px]"
          placeholder="Subject, e.g. 'Family reunion — 14 Sept'"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        />
        <textarea
          className="mb-2 w-full rounded-md border border-line px-2.5 py-2 text-[13px]"
          rows={4}
          placeholder="Message"
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />

        <div className="mb-2 mt-3 text-[11px] uppercase tracking-wider text-muted">Send to</div>
        <select
          className="mb-2 w-full rounded-md border border-line px-2.5 py-2 text-[13px]"
          value={mode}
          onChange={(e) => {
            setMode(e.target.value);
            setTraitValue("");
          }}
        >
          <option value="all">Whole family</option>
          <option value="descendants">A branch (someone and their descendants)</option>
          {profile.traits.map((t) => (
            <option key={t.key} value={`trait:${t.key}`}>
              Everyone sharing a {t.label} ({t.inheritFrom}&apos;s clan)
            </option>
          ))}
          <option value="custom">Choose people individually</option>
        </select>

        {mode === "descendants" && (
          <select
            className="mb-2 w-full rounded-md border border-line px-2.5 py-2 text-[13px]"
            value={anchorId}
            onChange={(e) => setAnchorId(e.target.value)}
          >
            <option value="">Choose a person…</option>
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        )}

        {activeTraitKey && (
          <select
            className="mb-2 w-full rounded-md border border-line px-2.5 py-2 text-[13px]"
            value={traitValue}
            onChange={(e) => setTraitValue(e.target.value)}
          >
            <option value="">Choose a value…</option>
            {traitOptions(activeTraitKey).map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        )}

        {mode === "custom" && (
          <div className="mb-2 max-h-[140px] overflow-y-auto rounded-md border border-line px-2.5 py-1.5">
            {people.map((p) => (
              <label key={p.id} className="flex cursor-pointer items-center gap-1.5 py-0.5 text-[12.5px]">
                <input
                  type="checkbox"
                  checked={customIds.includes(p.id)}
                  onChange={(e) =>
                    setCustomIds((ids) => (e.target.checked ? [...ids, p.id] : ids.filter((id) => id !== p.id)))
                  }
                />
                {p.name}
              </label>
            ))}
          </div>
        )}

        <div className="my-2.5 max-h-[90px] overflow-y-auto rounded-md bg-[#EFE8D2] px-2.5 py-2 text-[11.5px] text-green">
          Reaches <b>{recipients.length}</b> {recipients.length === 1 ? "person" : "people"}
          {recipients.length > 0 && ": " + recipients.map((id) => byId[id]?.name).filter(Boolean).join(", ")}
        </div>

        <button
          onClick={handleSend}
          disabled={!subject.trim() || recipients.length === 0}
          className="flex w-full items-center justify-center gap-1.5 rounded-md bg-green px-3.5 py-2 text-[13px] text-white disabled:opacity-40"
        >
          <Send size={14} /> Send
        </button>
        {justSent && <div className="mt-1.5 text-[12.5px] font-semibold text-green">Sent ✓</div>}
      </div>

      <div className="flex-1 basis-[340px]">
        {messages.length === 0 && (
          <div className="py-10 text-center text-[13px] text-muted">
            <MessageCircle size={20} className="mx-auto mb-2" />
            No messages yet — the first one you send will show up here.
          </div>
        )}
        {messages.map((m) => {
          const ctx = CONTEXTS.find((c) => c.key === m.context) ?? CONTEXTS[0];
          return (
            <div key={m.id} className="mb-3 rounded-xl border border-line bg-surface p-4">
              <div className="mb-1 flex items-center gap-2">
                <span className="rounded-full bg-gold-soft px-2.5 py-0.5 text-[11px] font-semibold text-green">
                  {ctx.icon} {ctx.label}
                </span>
                <span className="font-display text-[15px] font-semibold">{m.subject}</span>
              </div>
              {m.body && <div className="my-1.5 text-[13px] leading-relaxed">{m.body}</div>}
              <div className="text-[11px] text-muted">
                <Mail size={11} className="mr-1 inline" />
                Sent to {m.recipientIds.length} {m.recipientIds.length === 1 ? "person" : "people"}:{" "}
                {m.recipientIds.map((id) => byId[id]?.name).filter(Boolean).join(", ")}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
