import { AsyncPipe, NgClass } from '@angular/common';
import { Component, OnInit, TemplateRef, ChangeDetectionStrategy, input, inject } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbHighlight, NgbModal, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { BehaviorSubject, combineLatest, map, Observable, startWith, switchMap } from 'rxjs';
import { Member, RaceRegistration } from '../../../../../../models/race-registrations/race-registrations.model';
import { Race } from '../../../../../../models/races/races.model';
import { ConfirmDialogComponent } from '../../../../general/confirm-dialog/confirm-dialog.component';
import { RegistrationDetailsComponent } from './registration-details/registration-details.component';
import { RegistrationMemberListUpdateComponent } from './registration-member-list-update/registration-member-list-update.component';
import { RegistrationStatusUpdateComponent } from './registration-status-update/registration-status-update.component';
import { RegistrationTeamSwitchComponent } from './registration-team-switch/registration-team-switch.component';

@Component({
  selector: 'app-registrations-monitoring',
  templateUrl: './registrations-monitoring.component.html',
  styleUrls: ['./registrations-monitoring.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    AsyncPipe,
    NgClass,
    ReactiveFormsModule,
    FormsModule,
    NgbHighlight,
    NgbPaginationModule,
    TranslatePipe,
    RegistrationMemberListUpdateComponent,
    RegistrationStatusUpdateComponent,
    RegistrationTeamSwitchComponent,
    ConfirmDialogComponent,
    RegistrationDetailsComponent,
  ],
})
export class RegistrationsMonitoringComponent implements OnInit {
  private translateService = inject(TranslateService);
  private modalService = inject(NgbModal);

  readonly raceRegistrations$ = input.required<Observable<RaceRegistration[] | undefined>>();
  readonly currentRace$ = input.required<Observable<Race | undefined>>();

  currentRaceRegistration!: RaceRegistration;

  filteredRaceRegistrations$!: Observable<RaceRegistration[]>;
  raceRegistrationsOnPage$!: Observable<RaceRegistration[]>;
  page = 1;
  pageSize = 10;
  collectionSize = 0;
  faSort = 'bi-arrow-down-up';
  faSortUp = 'bi-arrow-up';
  faSortDown = 'bi-arrow-down';
  filter = new FormControl('', { nonNullable: true });
  private pageSubject = new BehaviorSubject<number>(1);
  private sortSubject = new BehaviorSubject<{ field: string; direction: 'asc' | 'desc' | null }>({
    field: '',
    direction: null,
  });

  // Sorting state
  sortField = '';
  sortDirection: 'asc' | 'desc' | null = null;

  openRegistrationStatusUpdateSlot = false;
  openMemberListUpdateSlot = false;
  openTeamSwitchSlot = false;

  ngOnInit() {
    this.filteredRaceRegistrations$ = combineLatest([
      this.filter.valueChanges.pipe(startWith('')),
      this.sortSubject.asObservable(),
    ]).pipe(
      switchMap(([text, sortConfig]) => {
        // Reset to first page when filter or sort changes
        this.page = 1;
        this.pageSubject.next(1);
        const term = text.toLowerCase();
        return this.raceRegistrations$().pipe(
          map(list => list || []),
          map(list => {
            // First filter
            let filteredList = list.filter(
              raceRegistration =>
                raceRegistration.teamName.toLowerCase().includes(term) ||
                raceRegistration.teamLeader.toLowerCase().includes(term) ||
                raceRegistration.contact.toLowerCase().includes(term) ||
                this.getTranslatedStatus(raceRegistration.status).toLowerCase().includes(term) ||
                this.getTranslatedMemberListStatus(raceRegistration.members || [])
                  .toLowerCase()
                  .includes(term)
            );

            // Then sort
            if (sortConfig.field && sortConfig.direction) {
              filteredList = this.sortRaceRegistrations(filteredList, sortConfig.field, sortConfig.direction);
            }

            this.collectionSize = filteredList.length;
            return filteredList;
          })
        );
      })
    );

    this.raceRegistrationsOnPage$ = combineLatest([
      this.filteredRaceRegistrations$,
      this.pageSubject.asObservable(),
    ]).pipe(
      map(([registrations, currentPage]) => {
        const startIndex = (currentPage - 1) * this.pageSize;
        const endIndex = currentPage * this.pageSize;
        return registrations.slice(startIndex, endIndex);
      })
    );
  }

  printMembersList(raceRegistration: RaceRegistration): void {
    const doc = new jsPDF();

    // Title
    doc.setFontSize(18);
    const title =
      this.translateService.instant('race.registration.form.member.label') + ` - ${raceRegistration.teamName}`;
    doc.text(title, 14, 20);

    if (raceRegistration.members) {
      // Table data
      const tableData = raceRegistration.members.map(members => [
        members.firstName + ' ' + members.lastName,
        this.getTranslatedGender(members.gender),
        members.age?.toString() || '',
      ]);

      // Create table
      autoTable(doc, {
        startY: 35,
        head: [
          [
            this.translateService.instant('general.name'),
            this.translateService.instant('tender.param.gender'),
            this.translateService.instant('race.registration.form.age.label'),
          ],
        ],
        body: tableData,
        theme: 'striped',
        headStyles: { fillColor: [66, 139, 202] },
      });
    }
    // Download PDF
    const fileName = `memberlist_${raceRegistration.teamName}.pdf`;
    doc.save(fileName);
  }

  getStatusCssClass(status: string): string {
    switch (status) {
      case 'APPROVED':
        return 'color-corporate-dark';
      case 'OBSOLETE':
        return 'color-corporate-red';
      default:
        return 'color-corporate';
    }
  }

  getTranslatedStatus(status: string): string {
    switch (status) {
      case 'APPROVED':
        return this.translateService.instant('race.registration.status.approved');
      case 'OBSOLETE':
        return this.translateService.instant('race.registration.status.obsolete');
      default:
        return this.translateService.instant('race.registration.status.new');
    }
  }

  getTranslatedMemberListStatus(members: Member[]): string {
    if (this.isMemberListComplete(members)) {
      return this.translateService.instant('race.registration.status.complete');
    }
    return this.translateService.instant('race.registration.status.incomplete');
  }

  getMemberListStatusCssClass(members: Member[]): string {
    if (this.isMemberListComplete(members)) {
      return 'color-corporate-green';
    }
    return 'color-corporate-orange';
  }

  // The member form stores the gender as 'Male'/'Female'
  private isMale(gender?: string): boolean {
    return gender?.toLowerCase() === 'male';
  }

  private isMemberListComplete(members: Member[]): boolean {
    return members.length > 14 && members.filter(member => !this.isMale(member.gender)).length > 5;
  }

  private getTranslatedGender(gender?: string): string {
    switch (gender?.toLowerCase()) {
      case 'male':
        return this.translateService.instant('race.registration.gender.male');
      case 'female':
        return this.translateService.instant('race.registration.gender.female');
      default:
        return gender || '';
    }
  }

  onPageChange(page: number) {
    this.pageSubject.next(page);
  }

  onPageSizeChange() {
    this.page = 1;
    this.pageSubject.next(1);
  }

  sortBy(field: string) {
    if (this.sortField === field) {
      // Toggle sort direction
      if (this.sortDirection === 'asc') {
        this.sortDirection = 'desc';
      } else if (this.sortDirection === 'desc') {
        this.sortDirection = null;
        this.sortField = '';
      } else {
        this.sortDirection = 'asc';
      }
    } else {
      // New field
      this.sortField = field;
      this.sortDirection = 'asc';
    }

    this.sortSubject.next({ field: this.sortField, direction: this.sortDirection });
  }

  getSortIcon(field: string) {
    if (this.sortField !== field || this.sortDirection === null) {
      return this.faSort;
    }
    return this.sortDirection === 'asc' ? this.faSortUp : this.faSortDown;
  }

  private sortRaceRegistrations(
    articles: RaceRegistration[],
    field: string,
    direction: 'asc' | 'desc'
  ): RaceRegistration[] {
    return [...articles].sort((a, b) => {
      let valueA: string;
      let valueB: string;

      if (field === 'teamName') {
        valueA = a.teamName.toLowerCase();
        valueB = b.teamName.toLowerCase();
      } else if (field === 'teamLeader') {
        valueA = a.teamLeader.toLowerCase();
        valueB = b.teamLeader.toLowerCase();
      } else if (field === 'contact') {
        valueA = a.contact.toLowerCase();
        valueB = b.contact.toLowerCase();
      } else if (field === 'status') {
        valueA = this.getTranslatedStatus(a.status).toLowerCase();
        valueB = this.getTranslatedStatus(b.status).toLowerCase();
      } else if (field === 'memberStatus') {
        valueA = this.getTranslatedMemberListStatus(a.members || []).toLowerCase();
        valueB = this.getTranslatedMemberListStatus(b.members || []).toLowerCase();
      } else {
        return 0;
      }

      if (valueA < valueB) {
        return direction === 'asc' ? -1 : 1;
      }
      if (valueA > valueB) {
        return direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }

  triggerRegistrationStatusUpdateSlot(registration?: RaceRegistration): void {
    this.openRegistrationStatusUpdateSlot = !this.openRegistrationStatusUpdateSlot;
    if (registration) {
      this.currentRaceRegistration = registration;
    }
  }

  triggerMemberListUpdateSlot(registration?: RaceRegistration): void {
    this.openMemberListUpdateSlot = !this.openMemberListUpdateSlot;
    if (registration) {
      this.currentRaceRegistration = registration;
    }
  }

  triggerTeamSwitchSlot(registration?: RaceRegistration): void {
    this.openTeamSwitchSlot = !this.openTeamSwitchSlot;
    if (registration) {
      this.currentRaceRegistration = registration;
    }
  }

  /** Opens a modal dialog with the given template and sets the selected registration. */
  open(content: TemplateRef<unknown>, registration?: RaceRegistration): void {
    this.modalService.open(content, { centered: true });
    if (registration) {
      this.currentRaceRegistration = registration;
    }
  }

  closeModal(): void {
    this.modalService.dismissAll();
  }
}
