"use client";

import { createContext, useContext, useState } from "react";
import { Person } from "@/types/family";

interface FamilyContextType {
  selectedPerson: Person | null;
  setSelectedPerson: (person: Person | null) => void;
}

const FamilyContext = createContext<FamilyContextType>({
  selectedPerson: null,
  setSelectedPerson: () => {},
});

export function FamilyProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);

  return (
    <FamilyContext.Provider
      value={{ selectedPerson, setSelectedPerson }}
    >
      {children}
    </FamilyContext.Provider>
  );
}

export function useFamily() {
  return useContext(FamilyContext);
}