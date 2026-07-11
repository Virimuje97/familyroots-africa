import PersonCard from "./PersonCard";
import { Person } from "@/types/family";

interface Props {
  person: Person;
}

export default function TreeNode({ person }: Props) {
  return (
    <div className="flex flex-col items-center">

      <PersonCard person={person} />

    </div>
  );
}