import { RaceRegistrationData, RaceRegistrationsData } from './race-registrations.interface';
import { Member, RaceRegistration } from './race-registrations.model';

export class RaceRegistrationsMapper {
  static mapCollection(response: RaceRegistrationsData): RaceRegistration[] {
    return RaceRegistrationsMapper.fromRaceRegistrationCollection(response.data);
  }

  static fromRaceRegistrationCollection(registration: RaceRegistration[]): RaceRegistration[] {
    return registration.map(registration => ({
      ...registration,
      members: RaceRegistrationsMapper.mapMembers(registration.members || []),
    }));
  }

  static mapMembers(members: Member[]): Member[] {
    return members.map(member => ({
      firstName: member.firstName !== 'null' && member.firstName !== 'unknown' ? member.firstName : '',
      lastName: member.lastName !== 'null' && member.lastName !== 'unknown' ? member.lastName : '',
      gender: member.gender !== 'null' && member.gender !== 'unknown' ? member.gender : '',
      age: member.age !== 'null' && member.age !== 'unknown' ? member.age : '',
    }));
  }

  static fromRaceRegistrationData(registrationData: RaceRegistrationData): RaceRegistration {
    return registrationData.data;
  }
}
