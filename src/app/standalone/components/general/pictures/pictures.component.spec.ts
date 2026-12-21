import { ApplicationRef, NgZone } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { NgbConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { provideTranslateService } from '@ngx-translate/core';
import { ImageItem } from 'ng-gallery';
import { PicturesComponent } from './pictures.component';

describe('PicturesComponent', () => {
  const imageData = [
    { srcUrl: 'assets/img/2025/start.jpg', previewUrl: 'assets/img/2025/start_small.jpg' },
    { srcUrl: 'assets/img/2025/finish.jpg', previewUrl: 'assets/img/2025/finish_small.jpg' },
  ];

  let fixture: ComponentFixture<PicturesComponent>;
  let modalService: NgbModal;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PicturesComponent],
      providers: [provideTranslateService(), provideNoopAnimations()],
    }).compileComponents();

    TestBed.inject(NgbConfig).animation = false;
    modalService = TestBed.inject(NgbModal);
    fixture = TestBed.createComponent(PicturesComponent);
  });

  afterEach(() => modalService.dismissAll());

  function render(data: typeof imageData | null): void {
    fixture.componentRef.setInput('imageData', data);
    fixture.detectChanges();
  }

  function galleryItems(): ImageItem[] {
    return fixture.debugElement.query(By.css('gallery')).componentInstance.items;
  }

  function clickImage(index: number): void {
    fixture.debugElement.query(By.css('gallery')).triggerEventHandler('itemClick', index);
    TestBed.inject(NgZone).run(() => TestBed.inject(ApplicationRef).tick());
  }

  function largeImage(): HTMLImageElement | null {
    return document.querySelector('.picture-modal img');
  }

  it('should show the pictures with their previews in the gallery', () => {
    render(imageData);

    expect(galleryItems().map(item => item.data)).toEqual([
      jasmine.objectContaining({ src: 'assets/img/2025/start.jpg', thumb: 'assets/img/2025/start_small.jpg' }),
      jasmine.objectContaining({ src: 'assets/img/2025/finish.jpg', thumb: 'assets/img/2025/finish_small.jpg' }),
    ]);
  });

  it('should show an empty gallery without pictures', () => {
    render(null);

    expect(galleryItems()).toEqual([]);
  });

  it('should open the clicked picture in large size in a modal', () => {
    render(imageData);
    const open = spyOn(modalService, 'open').and.callThrough();

    clickImage(1);

    expect(open).toHaveBeenCalledOnceWith(jasmine.anything(), {
      ariaLabelledBy: 'modal-picture-title',
      modalDialogClass: 'picture-modal',
    });
    expect(largeImage()?.getAttribute('src')).toBe('assets/img/2025/finish.jpg');
  });

  it('should close the modal when clicking the large picture', async () => {
    render(imageData);
    clickImage(0);

    (largeImage()?.parentElement as HTMLElement).click();
    await fixture.whenStable();

    expect(modalService.hasOpenModals()).toBeFalse();
  });

  it('should show no large picture for an unknown index', () => {
    render(imageData);

    clickImage(5);

    expect(largeImage()?.getAttribute('src')).toBe('');
  });
});
