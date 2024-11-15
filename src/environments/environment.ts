export const environment = {
  production: false,

  restClientBaseURL: 'http://localhost:9090',
  identityProviderURL: 'https://identity.intershop.com',
  instagramURL: 'https://www.instagram.com/onehourofpower/',
  youtubeURL: 'https://www.youtube.com/@DracoJenensis',
  locales: ['en_US', 'de_DE'],
  defaultLocale: 'de_DE',
  sender_mail_address: 'draco.jenensis@googlemail.com',

  // KeyCloak settings
  issuer: 'http://localhost:8090/realms/OHOP',
  clientId: 'ohop_angular',
  showDebugInformation: true,
};
