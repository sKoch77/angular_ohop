export interface CookieConsentOptions {
  options: {
    [id: string]: {
      name: string;
      description: string;
      required?: boolean;
    };
  };
  allowedCookies?: string[];
  cookieConsentVersion?: number;
}

export interface CookieConsentSettings {
  enabledOptions: string[];
  version: number;
}
