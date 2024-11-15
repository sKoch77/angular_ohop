/**
 * Interface for Keycloak Identity Provider User Profile
 */
export interface KeyCloak_UserProfile {
  info: {
    email?: string;
    name: string;
    preferred_username?: string;
    given_name?: string;
    sub: string;
  };
}
