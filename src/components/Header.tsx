import { Search } from "lucide-react";
import { CultureProfile, ViewKey } from "@/lib/types";

interface Props {
  view: ViewKey;
  onViewChange: (v: ViewKey) => void;
  query: string;
  onQueryChange: (q: string) => void;
  memberCount: number;
  generationCount: number;
  profile: CultureProfile;
  profiles: Record<string, CultureProfile>;
  onProfileChange: (id: string) => void;
}

const NAV_ITEMS: { key: ViewKey; label: string }[] = [
  { key: "tree", label: "My Family" },
  { key: "messages", label: "Messages" },
  { key: "photos", label: "Photos" },
  { key: "stories", label: "Stories" },
];

export function Header({
  view,
  onViewChange,
  query,
  onQueryChange,
  memberCount,
  generationCount,
  profile,
  profiles,
  onProfileChange,
}: Props) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 bg-green px-6 py-4">
        <div>
          <div className="font-display text-[22px] font-semibold tracking-wide text-gold">FamilyRoots</div>
          <div className="mt-0.5 text-[13px] uppercase tracking-[3px] text-gold-soft">Namibia</div>
        </div>
        <div className="flex gap-6 text-sm text-gold-soft">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.key}
              className={`pb-1 ${view === item.key ? "border-b-2 border-gold text-white" : "opacity-70"}`}
              onClick={() => onViewChange(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="flex min-w-[200px] items-center gap-2 rounded-full border border-gold/40 bg-white/10 px-3.5 py-1.5">
          <Search size={14} className="text-gold-soft" />
          <input
            className="w-full bg-transparent text-[13px] text-gold-soft placeholder:text-gold-soft/50 focus:outline-none"
            placeholder="Search family members..."
            value={query}
            onChange={(e) => {
              onQueryChange(e.target.value);
              onViewChange("tree");
            }}
          />
        </div>
      </div>

      {view === "tree" && (
        <>
          <div className="flex flex-wrap items-baseline justify-between gap-2 px-7 pt-5 pb-1.5">
            <div>
              <h1 className="font-display text-[26px] font-semibold">Mariine Family</h1>
              <p className="mt-0.5 text-[13px] text-muted">Click a name to view or add relatives.</p>
            </div>
            <div className="flex gap-4 text-xs text-muted">
              <div>
                <b className="font-display text-[15px] text-green">{memberCount}</b> members
              </div>
              <div>
                <b className="font-display text-[15px] text-green">{generationCount}</b> generations
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4 px-7 pb-2.5 text-[11.5px] text-muted">
            {profile.traits.map((t) => (
              <span key={t.key}>
                <b className="text-ink">{t.symbol}</b> {t.label.toLowerCase()} — {t.inheritFrom}&apos;s clan
              </span>
            ))}
            <span>Cultural rules:</span>
            <select
              className="rounded-full border border-line bg-surface px-2 py-0.5 text-[11.5px]"
              value={profile.id}
              onChange={(e) => onProfileChange(e.target.value)}
            >
              {Object.values(profiles).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </>
      )}
    </>
  );
}
