export interface Team {
  // team name
  name: string;
  // club name
  club: string;
  // id of the team
  id: string;
  // distance
  arrivalDistance?: number;
  // registered
  registered: string;
  // coefficient of the team
  coefficient?: number;
  // contact => email
  contact?: string;
  // homepage
  homepage?: string;
  // archived status
  archived?: string;
}
