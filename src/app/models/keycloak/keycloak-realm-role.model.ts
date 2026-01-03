export interface KeycloakRealmRoleData {
  // id of the realm role
  id: string;
  // realm role name
  name: string;
  // description of the realm role
  description?: string;
  // composite roles
  composite?: boolean;
  // client roles associated with the realm role
  clientRole?: boolean;
  // container ID for the realm role
  containerId?: string;
}
