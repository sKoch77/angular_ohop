export interface Accommodations {
  // unique identifier
  id: string;
  // name of the accommodation
  name: string;
  // phone number
  phone: string;
  // homepage URL
  homepage: string;
  // distance to location
  distanceToLocation: number;
  // number of guests
  guestsNumber: number;
  // description in English
  description_en: string;
  // description in German
  description_de: string;
  // image URL
  image_url: string;
  // address details
  address: Address;
}

export interface Address {
  // street address
  addressLine: string;
  // postal code
  postalCode: string;
  // city
  city: string;
  // first name of the contact person
  firstName: string;
  // last name of the contact person
  lastName: string;
}
