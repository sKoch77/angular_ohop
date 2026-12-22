import { Component, OnInit, TemplateRef, ChangeDetectionStrategy, output, input, inject } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslatePipe } from '@ngx-translate/core';
import { RacesFacade } from '../../../../../../../core/facades/races.facade';
import {
  RaceRegistration,
  RaceRegistrationStatus,
} from '../../../../../../../models/race-registrations/race-registrations.model';
import { ConfirmDialogComponent } from '../../../../../general/confirm-dialog/confirm-dialog.component';
import { PageSectionTitleComponent } from '../../../../../general/page-section/page-section-title/page-section-title.component';
import { StatusSelectBoxComponent } from './status-select-box/status-select-box.component';
import { TranslateHtmlPipe } from '../../../../../general/translate-html/translate-html.pipe';

@Component({
  selector: 'app-registration-status-update',
  templateUrl: './registration-status-update.component.html',
  styleUrls: ['./registration-status-update.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    TranslatePipe,
    TranslateHtmlPipe,
    StatusSelectBoxComponent,
    PageSectionTitleComponent,
    ConfirmDialogComponent,
  ],
})
export class RegistrationStatusUpdateComponent implements OnInit {
  private racesFacade = inject(RacesFacade);
  private modalService = inject(NgbModal);

  readonly currentRaceRegistration = input.required<RaceRegistration>();
  readonly currentRaceId = input.required<string>();
  readonly closeSlot = output<void>();

  selectedStatus!: RaceRegistrationStatus;

  readonly statusLabelKeys: Record<RaceRegistrationStatus, string> = {
    NEW: 'race.registration.status.new',
    APPROVED: 'race.registration.status.approved',
    OBSOLETE: 'race.registration.status.obsolete',
  };

  ngOnInit(): void {
    this.selectedStatus = this.currentRaceRegistration().status;
  }

  updateRegistration(): void {
    this.racesFacade.updateRaceRegistration(
      {
        ...this.currentRaceRegistration(),
        status: this.selectedStatus,
        raceId: this.currentRaceId(),
      },
      undefined,
      this.currentRaceRegistration().status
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
