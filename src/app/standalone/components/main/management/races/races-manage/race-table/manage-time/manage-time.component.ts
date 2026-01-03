import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { Result } from '../../../../../../../../models/results/results.model';
import { ResultFacade } from '../../../../../../../../core/facades/result.facade';

@Component({
  selector: 'app-race-manage-time',
  standalone: true,
  templateUrl: './manage-time.component.html',
  imports: [MatFormFieldModule, MatInputModule, FormsModule, MatButtonModule, MatIconModule, TranslateModule],
})
export class ManageTimeComponent implements OnInit {
  @Input() result!: Result;
  @Output() closeModal = new EventEmitter<void>();
  teamName!: string;
  currentResult!: Result;
  time!: string;

  constructor(private resultFacade: ResultFacade) {}

  ngOnInit(): void {
    this.currentResult = this.result;
    this.time = this.currentResult.time;
    this.teamName = this.currentResult.teamName;
  }

  closeTimeModal(): void {
    this.closeModal.emit();
  }

  changeTime(): void {
    this.resultFacade.setResult({ ...this.currentResult, time: this.time });
    this.closeTimeModal();
  }
}
