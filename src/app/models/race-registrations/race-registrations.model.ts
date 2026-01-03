export type RaceRegistrationStatus = 'NEW' | 'APPROVED' | 'OBSOLETE';

export interface RaceRegistration {
  // team name
  teamName: string;
  // team leader
  teamLeader: string;
  // contact
  contact: string;
  // id of the registration
  id?: string;
  // members of the team
  members?: Member[];
  // status of the registration
  status: RaceRegistrationStatus;
  // user id of the team leader
  userId?: string;
  // use contact for team
  allowContact?: boolean;
  // current race id
  raceId?: string;
}

export interface Member {
  // last name of the member
  lastName: string;
  // first name of the member
  firstName: string;
  // gender of the member
  gender?: string;
  // age group of the member
  age?: string;
}
