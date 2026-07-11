export type Gender = "male" | "female" | "unknown";


export interface CulturalIdentity {

  culture: string;

  clan?: string;

  ijaanda?: string;

  oruzo?: string; // Future implementation

  inheritedFrom?: {
    attribute: string;
    source: "father" | "mother" | "custom";
  };

}



export interface Person {

  id: string;

  firstName: string;

  middleName?: string;

  surname: string;

  gender: Gender;

  birthDate?: string;

  deathDate?: string;


  parents: string[];

  spouses: string[];

  children: string[];


  photo?: string;


  occupation?: string;


  biography?: string;


  culturalIdentity: CulturalIdentity;

}