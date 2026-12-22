import {
  Component,
  DestroyRef,
  OnInit,
  TemplateRef,
  ChangeDetectionStrategy,
  output,
  input,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslatePipe } from '@ngx-translate/core';
import { RacesFacade } from '../../../../../../../core/facades/races.facade';
import { TeamsFacade } from '../../../../../../../core/facades/teams.facade';
import { RaceRegistration } from '../../../../../../../models/race-registrations/race-registrations.model';
import { Team } from '../../../../../../../models/teams/teams.model';
import { ConfirmDialogComponent } from '../../../../../general/confirm-dialog/confirm-dialog.component';
import { PageSectionTitleComponent } from '../../../../../general/page-section/page-section-title/page-section-title.component';
import { AddTeamSelectBoxComponent } from './add-team-select-box/add-team-select-box.component';
import { TranslateHtmlPipe } from '../../../../../general/translate-html/translate-html.pipe';

@Component({
  selector: 'app-registration-team-switch',
  templateUrl: './registration-team-switch.component.html',
  styleUrls: ['./registration-team-switch.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    TranslatePipe,
    TranslateHtmlPipe,
    AddTeamSelectBoxComponent,
    PageSectionTitleComponent,
    ConfirmDialogComponent,
  ],
})
export class RegistrationTeamSwitchComponent implements OnInit {
  private racesFacade = inject(RacesFacade);
  private teamsFacade = inject(TeamsFacade);
  private modalService = inject(NgbModal);
  private destroyRef = inject(DestroyRef);

  readonly registration = input.required<RaceRegistration>();
  readonly closeSlot = output<void>();

  teams!: Team[];
  selectedTeam!: Team;

  ngOnInit(): void {
    this.teamsFacade.teams$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(teams => {
      // sort a copy to keep the store data untouched and to match the order of the select box
      this.teams = [...teams].sort((a, b) => a.name.localeCompare(b.name));
      if (this.teams.length > 0) {
        this.selectedTeam = this.teams[0];
      }
    });
  }

  selectTeam(teamId: string): void {
    this.selectedTeam = this.teams.find(team => team.id === teamId) as Team;
  }

  assignTeam(): void {
    this.racesFacade.updateRaceRegistration(this.registration(), this.selectedTeam);
    this.close();
  }

  open(content: TemplateRef<unknown>): void {
    this.modalService.open(content, { centered: true });
  }

  close(): void {
    // TODO: The 'emit' function requires a mandatory boolean argument
    this.closeSlot.emit();
  }

  closeModal(confirmed?: boolean): void {
    if (confirmed) {
      this.assignTeam();
    }
    this.modalService.dismissAll();
  }
}
