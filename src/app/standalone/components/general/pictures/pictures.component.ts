import { Component, OnInit, TemplateRef, ChangeDetectionStrategy, input } from '@angular/core';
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
  readonly imageData = input.required<
    | {
        srcUrl: string;
        previewUrl: string;
      }[]
    | null
  >();
  items: GalleryItem[] = [];
  selectedImagePath!: string;

  constructor(
    public gallery: Gallery,
    private modalService: NgbModal
  ) {}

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
