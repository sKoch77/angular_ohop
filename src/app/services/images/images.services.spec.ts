import { provideHttpClient, withXhr } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of } from 'rxjs';
import { Email } from '../../models/emails/emails.model';
import { ApiService } from '../api.service';
import { ImagesService } from './images.services';

describe('ImagesService', () => {
  let service: ImagesService;
  let apiService: jasmine.SpyObj<ApiService>;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    apiService = jasmine.createSpyObj<ApiService>('ApiService', ['get', 'post']);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
        { provide: ApiService, useValue: apiService },
      ],
    });

    service = TestBed.inject(ImagesService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTestingController.verify());

  it('should load the image file names from the backend', async () => {
    apiService.get.and.returnValue(of({ data: ['logo.png', 'teaser.jpg'] }));

    expect(await firstValueFrom(service.getImageNameList())).toEqual(['logo.png', 'teaser.jpg']);
    expect(apiService.get).toHaveBeenCalledOnceWith('/files');
  });

  describe('getRacePictures', () => {
    it('should map the original pictures of the year to source and preview urls', async () => {
      const pictures = firstValueFrom(service.getRacePictures('2025'));

      httpTestingController
        .expectOne('assets/img/2025/index.json')
        .flush(['start.jpg', 'start_small.jpg', 'start_medium.jpg', 'finish.jpg']);

      expect(await pictures).toEqual([
        { srcUrl: 'assets/img/2025/start.jpg', previewUrl: 'assets/img/2025/start_small.jpg' },
        { srcUrl: 'assets/img/2025/finish.jpg', previewUrl: 'assets/img/2025/finish_small.jpg' },
      ]);
    });

    it('should return an empty list when no picture index exists for the year', async () => {
      const pictures = firstValueFrom(service.getRacePictures('2010'));

      httpTestingController
        .expectOne('assets/img/2010/index.json')
        .flush(null, { status: 404, statusText: 'Not Found' });

      expect(await pictures).toEqual([]);
    });
  });

  it('should load the accommodation pictures from the asset index', async () => {
    const pictures = firstValueFrom(service.getAccommodationsPictures());

    httpTestingController.expectOne('assets/img/accommodations/index.json').flush(['pension.jpg']);

    expect(await pictures).toEqual(['pension.jpg']);
  });

  it('should load the content pictures from the asset index', async () => {
    const pictures = firstValueFrom(service.getContentPictures());

    httpTestingController.expectOne('assets/img/content/index.json').flush(['Background.png']);

    expect(await pictures).toEqual(['Background.png']);
  });

  it('should post the email to the backend', () => {
    const email: Email = {
      subject: 'Ausschreibung',
      recipients: ['team@example.com'],
      sender: 'info@example.com',
      content: 'Hallo',
    };
    apiService.post.and.returnValue(of('ok'));

    service.sendEmail(email);

    expect(apiService.post).toHaveBeenCalledOnceWith('/emails', email);
  });
});
