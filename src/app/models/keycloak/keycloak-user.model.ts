export interface KeycloakUserData {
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
  // is enabled
  enabled?: boolean;
  // is email verified
  emailVerified?: boolean;
}
