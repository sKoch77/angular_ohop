import { TranslateService } from '@ngx-translate/core';
import { Articles } from '../../articles/articles.model';

export class ArticlesModel {
  headline_en!: string;
  headline_de!: string;
  description_en!: string;
  description_de!: string;
  image_url?: string;
  image_url_options: { label: string; value: string }[] = [];
  image_position?: 'RIGHT' | 'LEFT' | 'BOTTOM';
  headline_font_family?: string;
  headline_font_size?: string;
  headline_font_color?: string;
  description_font_family?: string;
  description_font_size?: string;
  description_font_color?: string;

  font_family_props = {
    label: this.getTranslation('articles.create.font-family.label'),
    placeholder: this.getTranslation('articles.create.font-family.placeholder'),
    options: [
      { label: 'Style Roboto', value: 'font_roboto' },
      { label: 'Style Sigmar', value: 'font_sigmar' },
      { label: 'Style Righteous', value: 'font_righteous' },
      { label: 'Style Gothic', value: 'font_gothic' },
      { label: 'Style Cinzel', value: 'font_cinzel' },
      { label: 'Style Tuffy', value: 'font_tuffy' },
      { label: 'Style Saira', value: 'font_saira' },
      { label: 'Style Bebas', value: 'font_bebas' },
      { label: 'Style Oi', value: 'font_oi' },
      { label: 'Style Tulpen', value: 'font_tulpen' },
      { label: 'Style Bruno', value: 'font_bruno' },
    ],
    selectConfig: {
      optionsClass: 'option.class', // This tells Formly to use the class property for each option
    },
  };

  font_size_props = {
    label: this.getTranslation('articles.create.font-size.label'),
    placeholder: this.getTranslation('articles.create.font-size.placeholder'),
    options: [
      { label: '12px', value: '12px' },
      { label: '14px', value: '14px' },
      { label: '16px', value: '16px' },
      { label: '18px', value: '18px' },
      { label: '20px', value: '20px' },
      { label: '24px', value: '24px' },
      { label: '35px', value: '35px' },
      { label: '48px', value: '48px' },
      { label: '72px', value: '72px' },
    ],
  };

  font_color_props = {
    label: this.getTranslation('articles.create.font-color.label'),
    placeholder: this.getTranslation('articles.create.font-color.placeholder'),
    options: [
      { label: 'Corporate primary', value: 'color-corporate' },
      { label: 'Corporate primary light', value: 'color-corporate-light' },
      { label: 'Corporate primary dark', value: 'color-corporate-dark' },
      { label: 'Corporate secondary', value: 'color-corporate-secondary' },
      { label: 'Corporate grey', value: 'color-corporate-grey' },
      { label: 'Corporate black', value: 'color-corporate-black' },
      { label: 'Corporate light brown', value: 'color-corporate-light-brown' },
      { label: 'Corporate brown', value: 'color-corporate-brown' },
      { label: 'Corporate red', value: 'color-corporate-red' },
      {
        label: 'Corporate light dark red',
        value: 'color-corporate-dark-red',
      },
      { label: 'Corporate orange', value: 'color-corporate-orange' },
      { label: 'Corporate yellow', value: 'color-corporate-yellow' },
      { label: 'Corporate green', value: 'color-corporate-green' },
      { label: 'Corporate blue', value: 'color-corporate-blue' },
      { label: 'Corporate gold', value: 'color-corporate-gold' },
    ],
  };

  constructor(private translateService: TranslateService) {}

  fullFillModel(imageNameList: Array<string>, article?: Articles): void {
    this.headline_de = article?.headline_de ? article.headline_de : '';
    this.headline_en = article?.headline_en ? article.headline_en : '';
    this.description_de = article?.description_de ? article.description_de : '';
    this.description_en = article?.description_en ? article.description_en : '';
    this.image_url = article?.image_url ? article.image_url : '';
    this.image_position = article?.image_position ? article.image_position : undefined;
    this.image_url_options = imageNameList.map(imageName => ({
      label: imageName,
      value: imageName,
    }));
    this.headline_font_color = article?.headline_styling_font_color
      ? article.headline_styling_font_color
      : 'color-corporate-black';
    this.headline_font_size = article?.headline_styling_font_size ? article.headline_styling_font_size : '35px';
    this.headline_font_family = article?.headline_styling_font_family
      ? article.headline_styling_font_family
      : 'font_righteous';
    this.description_font_color = article?.description_styling_font_color
      ? article.description_styling_font_color
      : 'color-corporate-black';
    this.description_font_size = article?.description_styling_font_size
      ? article.description_styling_font_size
      : '20px';
    this.description_font_family = article?.description_styling_font_family
      ? article.description_styling_font_family
      : 'font_saira';
  }

  getFormFields() {
    return [
      {
        className: 'section-label',
        template: '<div><strong>' + this.getTranslation('general.headline') + ':</strong></div>',
      },
      {
        key: 'headline_de',
        type: 'input',
        props: {
          placeholder: this.getTranslation('articles.create.headline-de.placeholder'),
          required: true,
          type: 'text',
          label: this.getTranslation('articles.create.headline-de.label'),
        },
      },
      {
        key: 'headline_en',
        type: 'input',
        props: {
          placeholder: this.getTranslation('articles.create.headline-en.placeholder'),
          required: true,
          type: 'text',
          label: this.getTranslation('articles.create.headline-en.label'),
        },
      },
      {
        className: 'section-label',
        template: '<div><strong>' + this.getTranslation('general.styling') + ':</strong></div>',
      },
      {
        fieldGroupClassName: 'row',
        fieldGroup: [
          {
            key: 'headline_font_family',
            type: 'select',
            className: 'col-md-4',
            props: this.font_family_props,
          },
          {
            key: 'headline_font_size',
            type: 'select',
            className: 'col-md-4',
            props: this.font_size_props,
          },
          {
            key: 'headline_font_color',
            type: 'select',
            className: 'col-md-4',
            props: this.font_color_props,
          },
        ],
      },
      {
        className: 'section-label',
        template: '<hr /><div><strong>' + this.getTranslation('general.text') + ':</strong></div>',
      },
      {
        key: 'description_de',
        type: 'textarea',
        className: 'col-12',
        props: {
          label: this.getTranslation('articles.create.description-de.label'),
          placeholder: this.getTranslation('articles.create.description-de.placeholder'),
          required: true,
          rows: 5,
        },
      },
      {
        key: 'description_en',
        type: 'textarea',
        className: 'col-12',
        props: {
          label: this.getTranslation('articles.create.description-en.label'),
          placeholder: this.getTranslation('articles.create.description-en.placeholder'),
          required: true,
          rows: 5,
        },
      },
      {
        className: 'section-label',
        template: '<div><strong>' + this.getTranslation('general.styling') + ':</strong></div>',
      },
      {
        fieldGroupClassName: 'row',
        fieldGroup: [
          {
            key: 'description_font_family',
            type: 'select',
            className: 'col-md-4',
            props: this.font_family_props,
          },
          {
            key: 'description_font_size',
            type: 'select',
            className: 'col-md-4',
            props: this.font_size_props,
          },
          {
            key: 'description_font_color',
            type: 'select',
            className: 'col-md-4',
            props: this.font_color_props,
          },
        ],
      },
      {
        className: 'section-label',
        template: '<hr /><div><strong>' + this.getTranslation('general.image') + ':</strong></div>',
      },
      {
        key: 'image_url',
        type: 'select',
        props: {
          label: this.getTranslation('articles.create.image-url.label'),
          placeholder: this.getTranslation('articles.create.image-url.placeholder'),
          options: this.image_url_options,
        },
      },
      {
        key: 'image_position',
        type: 'select',
        className: 'col-6',
        props: {
          label: this.getTranslation('articles.create.image-position.label'),
          placeholder: this.getTranslation('articles.create.image-position.placeholder'),
          options: [
            {
              label: this.getTranslation('articles.create.image-position.left'),
              value: 'LEFT',
            },
            {
              label: this.getTranslation('articles.create.image-position.right'),
              value: 'RIGHT',
            },
            {
              label: this.getTranslation('articles.create.image-position.bottom'),
              value: 'BOTTOM',
            },
          ],
        },
      },
    ];
  }

  getTranslation(key: string): string {
    return this.translateService.instant(key);
  }

  toArticle(): Partial<Articles> {
    return {
      headline_de: this.headline_de,
      headline_en: this.headline_en,
      description_de: this.description_de,
      description_en: this.description_en,
      image_url: this.image_url,
      image_position: this.image_position,
      headline_styling_font_family: this.headline_font_family,
      headline_styling_font_size: this.headline_font_size,
      headline_styling_font_color: this.headline_font_color,
      description_styling_font_family: this.description_font_family,
      description_styling_font_size: this.description_font_size,
      description_styling_font_color: this.description_font_color,
    };
  }
}
