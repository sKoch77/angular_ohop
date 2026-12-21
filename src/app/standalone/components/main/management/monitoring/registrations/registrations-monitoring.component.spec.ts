import { TestBed } from '@angular/core/testing';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { provideTranslateService } from '@ngx-translate/core';
import { jsPDF } from 'jspdf';

import { RaceRegistration } from '../../../../../../models/race-registrations/race-registrations.model';
import { RegistrationsMonitoringComponent } from './registrations-monitoring.component';

describe('RegistrationsMonitoringComponent', () => {
  describe('UC-001: Theme wählen', () => {
    const initialTheme = document.documentElement.getAttribute('data-theme');
    const pluginApi = jsPDF.API as unknown as Record<string, unknown>;
    const originalSave = pluginApi['save'];
    let component: RegistrationsMonitoringComponent;
    let savedDocuments: string[];

    const registration: RaceRegistration = {
      teamName: 'Drachenjäger',
      teamLeader: 'Max Mustermann',
      contact: 'max@example.org',
      status: 'APPROVED',
      members: [
        { firstName: 'Anna', lastName: 'Schmidt', gender: 'FEMALE', age: '34' },
        { firstName: 'Ben', lastName: 'Weber', gender: 'MALE', age: '41' },
      ],
    };

    beforeEach(async () => {
      jasmine.clock().install();
      jasmine.clock().mockDate(new Date('2026-12-11T10:00:00Z'));
      savedDocuments = [];
      // Plugins of jsPDF.API are copied onto every new document, so this replaces the download.
      pluginApi['save'] = function (this: jsPDF) {
        savedDocuments.push(this.output());
        return this;
      };

      await TestBed.configureTestingModule({
        imports: [RegistrationsMonitoringComponent],
        providers: [
          provideTranslateService(),
          { provide: NgbModal, useValue: jasmine.createSpyObj<NgbModal>('NgbModal', ['open', 'dismissAll']) },
        ],
      }).compileComponents();
      component = TestBed.createComponent(RegistrationsMonitoringComponent).componentInstance;
    });

    afterEach(() => {
      jasmine.clock().uninstall();
      if (originalSave === undefined) {
        delete pluginApi['save'];
      } else {
        pluginApi['save'] = originalSave;
      }
      if (initialTheme) {
        document.documentElement.setAttribute('data-theme', initialTheme);
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
    });

    /** The PDF without the random file id, which differs for every document. */
    function withoutFileId(pdf: string): string {
      return pdf.replace(/\/ID \[[^\]]*\]/g, '');
    }

    it('BR-003: should export the member list as the same PDF in Theme Light and in Theme Dark', () => {
      document.documentElement.setAttribute('data-theme', 'dark');
      component.printMembersList(registration);
      document.documentElement.setAttribute('data-theme', 'light');
      component.printMembersList(registration);

      expect(savedDocuments.length).toBe(2);
      expect(withoutFileId(savedDocuments[1])).toEqual(withoutFileId(savedDocuments[0]));
    });
  });
});
