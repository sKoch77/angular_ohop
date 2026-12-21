import { Component, OnInit, TemplateRef, ChangeDetectionStrategy, input, inject } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Gallery, GalleryItem, GalleryModule, ImageItem } from 'ng-gallery';

@Component({
  selector: 'app-pictures',
  templateUrl: './pictures.component.html',
  styleUrls: ['./pictures.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [GalleryModule],
})
export class PicturesComponent implements OnInit {
  gallery = inject(Gallery);
  private modalService = inject(NgbModal);

  readonly imageData = input.required<
    | {
        srcUrl: string;
        previewUrl: string;
      }[]
    | null
  >();
  items: GalleryItem[] = [];
  selectedImagePath!: string;

  ngOnInit(): void {
    const imageData = this.imageData();
    if (imageData) {
      this.items = imageData.map(item => new ImageItem({ src: item.srcUrl, thumb: item.previewUrl }));
    }
  }

  openModal(content: TemplateRef<unknown>, event: number): void {
    this.modalService.open(content, {
      ariaLabelledBy: 'modal-picture-title',
      modalDialogClass: 'picture-modal',
    });
    this.selectedImagePath = this.imageData()?.[event]?.srcUrl ?? '';
  }
}
