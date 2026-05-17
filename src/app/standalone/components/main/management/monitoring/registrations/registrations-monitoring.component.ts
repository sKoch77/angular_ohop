import { Component, Input, OnInit } from '@angular/core';
import { Member, RaceRegistration } from '../../../../../../models/race-registrations/race-registrations.model';
import { CommonModule } from '@angular/common';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { BehaviorSubject, combineLatest, map, Observable, startWith, switchMap } from 'rxjs';
import { RegistrationUpdateComponent } from './registration-update/registration-update.component';
import { Race } from '../../../../../../models/races/races.model';
import { NgbHighlight, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-registrations-monitoring',
  standalone: true,
  templateUrl: './registrations-monitoring.component.html',
  styleUrls: ['./registrations-monitoring.component.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    NgbHighlight,
    NgbPaginationModule,
    TranslateModule,
    RegistrationUpdateComponent,
  ],
})
export class RegistrationsMonitoringComponent implements OnInit {
  @Input() raceRegistrations$!: Observable<RaceRegistration[] | undefined>;
  @Input() currentRace$!: Observable<Race | undefined>;

  currentRaceRegistration!: RaceRegistration;
  openUpdateSlot = false;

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

  constructor(private translateService: TranslateService) {}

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
        return this.raceRegistrations$.pipe(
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
    const title = this.translateService.instant('race.registration.form.member.label') + ` - ${raceRegistration.teamName}`;
    doc.text(title, 14, 20);

    if(raceRegistration.members) {
    // Table data
          const tableData = raceRegistration.members.map(members => [
            members.firstName + ' ' + members.lastName,
            members.gender || '',
            members.age?.toString() || ''
          ]);

          // Create table
          autoTable(doc, {
            startY: 35,
            head: [[
              this.translateService.instant('general.name'),
              this.translateService.instant('tender.param.gender'),
              this.translateService.instant('race.registration.form.age.label')
            ]],
            body: tableData,
            theme: 'striped',
            headStyles: { fillColor: [66, 139, 202] }
          });
        }
          // Download PDF
      const fileName = `memberlist_${raceRegistration.teamName}.pdf`;
      doc.save(fileName);
  }

  triggerUpdateSlot(raceRegistration: RaceRegistration) {
    this.openUpdateSlot = !this.openUpdateSlot;
    this.currentRaceRegistration = raceRegistration;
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
    if (members.length > 14 && members.filter(member => member.gender !== 'MALE').length > 5) {
      return this.translateService.instant('race.registration.status.complete');
    }
    return this.translateService.instant('race.registration.status.incomplete');
  }

  getMemberListStatusCssClass(members: Member[]): string {
    if (members.length > 14 && members.filter(member => member.gender !== 'MALE').length > 5) {
      return 'color-corporate-green';
    }
    return 'color-corporate-orange';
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
}
