import { TranslateService } from '@ngx-translate/core';
import { Articles } from '../../articles/articles.model';

export class ArticlesModel {
  headline_en!: string;
  headline_de!: string;
  description_en!: string;
  description_de!: string;
  image_url?: string;
  image_url_options: { label: string; value: string }[] = [];

  // A private field keeps ngx-formly from deep-cloning the service together with the model.
  readonly #translateService: TranslateService;

  constructor(translateService: TranslateService) {
    this.#translateService = translateService;
  }

  fullFillModel(imageNameList: Array<string>, article?: Articles): void {
    this.headline_de = article?.headline_de ? article.headline_de : '';
    this.headline_en = article?.headline_en ? article.headline_en : '';
    this.description_de = article?.description_de ? article.description_de : '';
    this.description_en = article?.description_en ? article.description_en : '';
    this.image_url = article?.image_url ? article.image_url : '';

    this.image_url_options = imageNameList.map(imageName => ({
      label: imageName,
      value: imageName,
    }));
  }

  getFormFields() {
    return [
      {
        key: 'headline_de',
        type: 'input',
        props: {
          placeholder: this.getTranslation('articles.create.headline-de.placeholder'),
          required: true,
          type: 'text',
          label: this.getTranslation('articles.create.headline-de.label'),
        },
        validation: {
          messages: {
            required: this.getTranslation('articles.create.form.validation.headline-de'),
          },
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
        validation: {
          messages: {
            required: this.getTranslation('articles.create.form.validation.headline-en'),
          },
        },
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
        validation: {
          messages: {
            required: this.getTranslation('articles.create.form.validation.description-de'),
          },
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
        validation: {
          messages: {
            required: this.getTranslation('articles.create.form.validation.description-en'),
          },
        },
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
    ];
  }

  getTranslation(key: string): string {
    return this.#translateService.instant(key);
  }

  toArticle(): Partial<Articles> {
    return {
      headline_de: this.headline_de,
      headline_en: this.headline_en,
      description_de: this.description_de,
      description_en: this.description_en,
      image_url: this.image_url,
    };
  }
}
