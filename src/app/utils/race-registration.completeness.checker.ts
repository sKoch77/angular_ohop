import { Member, RaceRegistration } from '../models/race-registrations/race-registrations.model';

export interface RaceRegistrationCompleteness {
  registrationStatus: number;
  memberListStatus: number;
  localizedRegistrationStatus: string;
  localizedMemberListStatus: string;
}

export class RaceRegistrationCompletenessChecker {
  static compute(raceRegistration: RaceRegistration): RaceRegistrationCompleteness {
    const listIncomplete = this.isIncomplete(raceRegistration.members);
    console.log('incomplete?: ', listIncomplete);
    return {
      registrationStatus: raceRegistration.status === 'NEW' ? 1 : 2,
      memberListStatus: listIncomplete ? 1 : 2,
      localizedRegistrationStatus:
        raceRegistration.status === 'NEW' ? 'race.registration.status.new' : 'race.registration.status.approved',
      localizedMemberListStatus: listIncomplete
        ? 'race.registration.status.incomplete'
        : 'race.registration.status.complete',
    };
  }

  private static isIncomplete(members: Member[] = []): boolean {
    if (members.length > 14 && members.filter(member => member.gender?.toLocaleLowerCase() !== 'male').length > 5) {
      return false;
    }
    return true;
  }
}
