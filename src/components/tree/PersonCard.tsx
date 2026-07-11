import { Person } from "@/types/family";

interface Props {
  person: Person;
  onClick?: () => void;
}

export default function PersonCard({ person, onClick }: Props) {
  const fullName = [
    person.firstName,
    person.middleName,
    person.surname,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition duration-300 cursor-pointer w-60 p-5 border border-gray-200 hover:border-[#C79A2B]"
    >
      <div className="flex flex-col items-center">

        <div className="w-24 h-24 rounded-full bg-[#114B3A] text-white flex items-center justify-center text-4xl">
          👤
        </div>

        <h2 className="mt-5 text-xl font-bold text-center">
          {fullName}
        </h2>

        <p className="text-gray-500 capitalize">
          {person.gender}
        </p>

        <div className="mt-4 flex flex-wrap gap-2 justify-center">

          {person.culturalIdentity?.ijaanda && (
            <span className="bg-[#114B3A] text-white px-3 py-1 rounded-full text-xs">
              {person.culturalIdentity.ijaanda}
            </span>
          )}

        </div>

      </div>
    </div>
  );
}