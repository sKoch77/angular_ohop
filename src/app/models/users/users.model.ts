export interface User {
  // access_token
  token?: string;
  // type of the user
  // user's username
  username?: string;
  // user's first name
  firstName?: string;
  // user's last name
  lastName?: string;
  // user's email
  email?: string;
  // id of the user in the identity provider system (keycloak => sub)
  id?: string;
  // roles of the user
  isAdmin: boolean;
  isMember: boolean;
}
