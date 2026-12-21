import {
  Component,
  ElementRef,
  HostListener,
  OnInit,
  ChangeDetectionStrategy,
  output,
  input,
  inject,
} from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { RaceRegistrationStatus } from '../../../../../../../../models/race-registrations/race-registrations.model';

@Component({
  selector: 'app-status-select-box',
  styleUrls: ['./status-select-box.component.scss'],
  templateUrl: './status-select-box.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class StatusSelectBoxComponent implements OnInit {
  private elementRef = inject(ElementRef);
  private translateService = inject(TranslateService);

  readonly currentStatus = input.required<RaceRegistrationStatus>();
  readonly selectStatus = output<RaceRegistrationStatus>();

  selectableStatuses: { value: RaceRegistrationStatus; label: RaceRegistrationStatus }[];
  selectedStatus!: RaceRegistrationStatus;

  isDropdownOpen = false;

  constructor() {
    this.selectableStatuses = [
      { value: 'NEW', label: this.translateService.instant('race.registration.status.new') },
      { value: 'APPROVED', label: this.translateService.instant('race.registration.status.approved') },
      { value: 'OBSOLETE', label: this.translateService.instant('race.registration.status.obsolete') },
    ];
  }

  ngOnInit(): void {
    this.selectedStatus = this.currentStatus();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isDropdownOpen = false;
    }
  }

  toggleDropdown(): void {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  selectStatusOption(status: { value: RaceRegistrationStatus; label: RaceRegistrationStatus }, event: Event): void {
    event.stopPropagation();
    this.selectedStatus = status.value;
    this.selectStatus.emit(this.selectedStatus);
    this.isDropdownOpen = false;
  }

  getLocalizedStatus(status: RaceRegistrationStatus): string {
    const statusObj = this.selectableStatuses.find(s => s.value === status);
    return statusObj ? statusObj.label : status;
  }
}
