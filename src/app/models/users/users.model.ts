import { CustomerType } from '../../utils/db-event.types';

export interface User {
  // access_token
  token?: string;
  // type of user (admin, user, member)
  type?: CustomerType;
  // user's username
  username: string;
  // user's email
  email?: string;
  // id of the user in the identity provider system (keycloak => sub)
  id?: string;
}
