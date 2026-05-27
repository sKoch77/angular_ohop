import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, TemplateRef } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateModule } from '@ngx-translate/core';
import { RacesFacade } from '../../../../../../../core/facades/races.facade';
import {
  RaceRegistration,
  RaceRegistrationStatus,
} from '../../../../../../../models/race-registrations/race-registrations.model';
import { ConfirmDialogComponent } from '../../../../../general/confirm-dialog/confirm-dialog.component';
import { PageSectionTitleComponent } from '../../../../../general/page-section/page-section-title/page-section-title.component';
import { StatusSelectBoxComponent } from './status-select-box/status-select-box.component';

@Component({
  selector: 'app-registration-status-update',
  standalone: true,
  templateUrl: './registration-status-update.component.html',
  styleUrls: ['./registration-status-update.component.scss'],
  imports: [CommonModule, TranslateModule, StatusSelectBoxComponent, PageSectionTitleComponent, ConfirmDialogComponent],
})
export class RegistrationStatusUpdateComponent {
  @Input() currentRaceRegistration!: RaceRegistration;
  @Input() currentRaceId!: string;
  @Output() closeSlot = new EventEmitter<void>();

  selectedStatus!: RaceRegistrationStatus;

  constructor(
    private racesFacade: RacesFacade,
    private modalService: NgbModal
  ) {}

  updateRegistration(): void {
    this.racesFacade.updateRaceRegistration(
      {
        ...this.currentRaceRegistration,
        status: this.selectedStatus,
        raceId: this.currentRaceId,
      },
      undefined,
      this.currentRaceRegistration.status
    );
  }

  selectStatus(status: RaceRegistrationStatus): void {
    this.selectedStatus = status;
  }

  open(content: TemplateRef<unknown>): void {
    this.modalService.open(content, { centered: true });
  }

  close(): void {
    this.closeSlot.emit();
  }

  closeModal(confirmed?: boolean): void {
    if (confirmed) {
      this.updateRegistration();
      this.close();
    }
    this.modalService.dismissAll();
  }
}
