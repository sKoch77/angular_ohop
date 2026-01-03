export interface Articles {
  // unique identifier
  id: string;
  // headline in English
  headline_en: string;
  // headline in German
  headline_de: string;

  // description in English
  description_en: string;
  // description in German
  description_de: string;

  // image URL
  image_url?: string;
  // image position: left, right
  image_position?: 'LEFT' | 'RIGHT' | 'BOTTOM';
  // date of creation
  creationDate: Date;
  // headline styling
  headline_styling_font_family?: string;
  headline_styling_font_size?: string;
  headline_styling_font_color?: string;
  // description styling
  description_styling_font_family?: string;
  description_styling_font_size?: string;
  description_styling_font_color?: string;
}
