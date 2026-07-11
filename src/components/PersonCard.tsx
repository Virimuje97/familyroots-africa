import { CultureProfile, Person } from "@/lib/types";
import { FACT_TYPES, getFactValue } from "@/lib/facts";
import { TraitBadges } from "./TraitBadges";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

export function PersonCard({
  person,
  profile,
  isSelected,
  isMatch,
  onClick,
}: {
  person: Person;
  profile: CultureProfile;
  isSelected: boolean;
  isMatch: boolean;
  onClick: () => void;
}) {
  const genderColor =
    person.gender === "M" ? "bg-green" : person.gender === "F" ? "bg-gold text-green" : "bg-rust";
  const birthYear = getFactValue(person, FACT_TYPES.BIRTH);
  const deathYear = getFactValue(person, FACT_TYPES.DEATH);
  const occupation = getFactValue(person, FACT_TYPES.OCCUPATION);

  return (
    <div
      onClick={onClick}
      className={`w-[138px] cursor-pointer rounded-[10px] border bg-surface p-2.5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
        isSelected ? "border-gold ring-2 ring-gold-soft" : isMatch ? "border-line ring-2 ring-rust" : "border-line"
      }`}
    >
      <div
        className={`mx-auto mb-1.5 flex h-11 w-11 items-center justify-center overflow-hidden rounded-full font-display text-sm font-semibold text-white ${genderColor}`}
      >
        {person.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={person.photo} alt={person.name} className="h-full w-full object-cover" />
        ) : (
          <span>{initials(person.name)}</span>
        )}
      </div>
      <div className="font-display text-[13px] font-semibold leading-tight">{person.name}</div>
      <div className="mt-0.5 text-[11px] text-muted">
        {birthYear || "—"}
        {deathYear ? ` – ${deathYear}` : ""}
      </div>
      {occupation && <div className="mt-0.5 text-[10.5px] italic text-rust">{occupation}</div>}
      <TraitBadges person={person} profile={profile} size="sm" />
    </div>
  );
}
