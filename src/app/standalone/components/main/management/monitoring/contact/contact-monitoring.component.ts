import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Contacts } from '../../../../../../models/emails/contacts.model';
import { Observable } from 'rxjs';
import { faUserPen } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

@Component({
  selector: 'app-contact-monitoring',
  standalone: true,
  templateUrl: './contact-monitoring.component.html',
  imports: [CommonModule, FontAwesomeModule, TranslateModule],
})
export class ContactMonitoringComponent {
  @Input() contacts$!: Observable<Contacts[] | undefined>;
  faUserPen = faUserPen;
  openAnswerSlot = false;
  currentContact!: Contacts;

  constructor() {}

  answerSlot(contact: Contacts) {
    this.openAnswerSlot = !this.openAnswerSlot;
    this.currentContact = contact;
  }
}
