import { Heart } from "lucide-react";
import { CultureProfile, Person, Relationship } from "@/lib/types";
import { getChildren, getPartners } from "@/lib/relationships";
import { PersonCard } from "./PersonCard";

interface Props {
  rootIds: string[];
  byId: Record<string, Person>;
  relationships: Relationship[];
  profile: CultureProfile;
  selectedId: string | null;
  matchIds: Set<string> | null;
  onSelect: (id: string) => void;
}

export function FamilyTree({ rootIds, byId, relationships, profile, selectedId, matchIds, onSelect }: Props) {
  return (
    <div className="overflow-x-auto px-5 pb-12 pt-5">
      <ul className="tree">
        {rootIds.map((id) => (
          <CoupleUnit
            key={id}
            id={id}
            byId={byId}
            relationships={relationships}
            profile={profile}
            selectedId={selectedId}
            matchIds={matchIds}
            onSelect={onSelect}
          />
        ))}
      </ul>
    </div>
  );
}

function CoupleUnit({
  id,
  byId,
  relationships,
  profile,
  selectedId,
  matchIds,
  onSelect,
}: {
  id: string;
  byId: Record<string, Person>;
  relationships: Relationship[];
  profile: CultureProfile;
  selectedId: string | null;
  matchIds: Set<string> | null;
  onSelect: (id: string) => void;
}) {
  const p = byId[id];
  if (!p) return null;
  const partnerId = getPartners(id, relationships)[0];
  const partner = partnerId ? byId[partnerId] : null;
  const childIds = Array.from(
    new Set([...getChildren(id, relationships), ...(partner ? getChildren(partner.id, relationships) : [])])
  );

  return (
    <li>
      <div className="flex items-center justify-center gap-1.5">
        <PersonCard
          person={p}
          profile={profile}
          isSelected={selectedId === id}
          isMatch={!!matchIds?.has(id)}
          onClick={() => onSelect(id)}
        />
        {partner && (
          <>
            <Heart size={12} className="text-gold" />
            <PersonCard
              person={partner}
              profile={profile}
              isSelected={selectedId === partner.id}
              isMatch={!!matchIds?.has(partner.id)}
              onClick={() => onSelect(partner.id)}
            />
          </>
        )}
      </div>
      {childIds.length > 0 && (
        <ul>
          {childIds.map((cid) => (
            <CoupleUnit
              key={cid}
              id={cid}
              byId={byId}
              relationships={relationships}
              profile={profile}
              selectedId={selectedId}
              matchIds={matchIds}
              onSelect={onSelect}
            />
          ))}
        </ul>
      )}
    </li>
  );
}
