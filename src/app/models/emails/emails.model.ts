export interface Email {
  // the subject of the email
  subject: string;
  // the recipients of the email
  recipients: string[];
  // the sender of the email
  sender: string;
  // the content of the email
  content: string;
  // optional attachment
  attachment?: string[];
}
