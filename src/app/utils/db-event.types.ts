const CUSTOMER_TYPE = {
  admin: 'R_admin',
  user: 'R_user',
  member: 'R_member',
} as const;

export type CustomerType = (typeof CUSTOMER_TYPE)[keyof typeof CUSTOMER_TYPE];

export const LANGUAGE_TYPE = {
  de_DE: 'de_DE',
  en_US: 'en_US',
} as const;

export type LanguageType = (typeof LANGUAGE_TYPE)[keyof typeof LANGUAGE_TYPE];
