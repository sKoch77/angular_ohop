import { Component, Input, OnInit, TemplateRef, ChangeDetectionStrategy } from '@angular/core';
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
  @Input() imageData!: { srcUrl: string; previewUrl: string }[] | null;
  items: GalleryItem[] = [];
  selectedImagePath!: string;

  constructor(
    public gallery: Gallery,
    private modalService: NgbModal
  ) {}

  ngOnInit(): void {
    if (this.imageData) {
      this.items = this.imageData.map(item => new ImageItem({ src: item.srcUrl, thumb: item.previewUrl }));
    }
  }

  openModal(content: TemplateRef<unknown>, event: number): void {
    this.modalService.open(content, {
      ariaLabelledBy: 'modal-picture-title',
      modalDialogClass: 'picture-modal',
    });
    this.selectedImagePath = this.imageData?.[event]?.srcUrl ?? '';
  }
}
