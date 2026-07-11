import { CultureProfile, Person } from "@/lib/types";
import { getFactValue, traitFactType } from "@/lib/facts";

export function TraitBadges({
  person,
  profile,
  size = "sm",
}: {
  person: Person;
  profile: CultureProfile;
  size?: "sm" | "lg";
}) {
  const present = profile.traits
    .map((t) => ({ ...t, value: getFactValue(person, traitFactType(t.key)) }))
    .filter((t) => t.value);
  if (present.length === 0) return null;

  if (size === "sm") {
    return (
      <div className="mt-1 text-[9.5px] text-muted">
        {present.map((t, i) => (
          <span key={t.key} title={`${t.label} (${t.inheritFrom})`}>
            {i > 0 && " · "}
            {t.symbol} {t.value}
          </span>
        ))}
      </div>
    );
  }

  return (
    <div className="mb-3.5 flex flex-wrap justify-center gap-1.5">
      {present.map((t) => (
        <span
          key={t.key}
          className="inline-flex items-center gap-1 rounded-full bg-[#EFE8D2] px-2.5 py-1 text-[10.5px] font-semibold text-green"
        >
          {t.symbol} {t.value} ({t.label.toLowerCase()})
        </span>
      ))}
    </div>
  );
}
