import { KeyCloak_UserProfile } from './identity_provider.interface';
import { User } from './users.model';

export class UsersMapper {
  static fromKeyCloak(data: KeyCloak_UserProfile, token: string): User {
    return {
      token: token,
      username: data.info.preferred_username
        ? data.info.preferred_username
        : data.info.given_name
          ? data.info.given_name
          : data.info.name,
      //type: 'R_admin',
      email: data.info.email ? data.info.email : '',
      id: data.info.sub,
    };
  }

  static fromOHOP_MS(user: User, token: string): User {
    return {
      token: token,
      username: user.username,
      type: user.type,
      email: user.email,
      id: user.id,
    };
  }

  static filterUserData(data: User[]): User[] {
    return data.map(
      user =>
        ({
          username: user.username,
          type: user.type ? user.type : '',
          id: user.id ? user.id : '',
        }) as User
    );
  }
}
